/*
 * Rename assistant (EM-16): ioBroker has no rename - the object (with everything below it) is
 * created under the new ID, the value, history, aliases and rooms/functions are carried over,
 * the old object is kept or deleted (optionally with its history).
 */

import type { DraftObject } from '../alias/createMode';
import type { Message } from '../messages';
import type { TransferTask } from '../history/types';
import type { AliasId, MigrationPlan, RenameStep } from './types';

/** Areas where objects belong to the user - adapter objects would be created again by the adapter */
export const RENAMEABLE = /^(alias\.0|0_userdata\.0)\./;

/** Options of the assistant */
export interface RenameOptions {
    /** Old ID (object or node) */
    from: string;
    /** New ID */
    to: string;
    /** Copy the current value (default on) */
    value?: boolean;
    /** Carry the history over to the new ID (default on) */
    history?: boolean;
    /** Aliases that point to the old IDs point to the new ones (default on) */
    aliases?: boolean;
    /** Rooms/functions: the new IDs replace the old ones (default on) */
    enums?: boolean;
    /** Delete the old object(s) at the end (default off) */
    deleteOld?: boolean;
    /** With deleteOld: delete the history of the old IDs too, with a backup (default off) */
    deleteOldHistory?: boolean;
}

/** What the assistant shows before "Prüfen" */
export interface RenamePreview {
    /** Old → new ID, per object */
    objects: { from: string; to: string; type: string; history: boolean; sharedDbName?: string }[];
    /** Aliases pointing to one of the old IDs */
    aliases: string[];
    /** Rooms/functions containing one of the old IDs */
    enums: string[];
    /** Block the rename */
    errors: Message[];
    /** Hints */
    warnings: Message[];
    /** The plan for "Prüfen"/"Schreiben" - undefined on errors */
    plan?: MigrationPlan;
}

/**
 * The new ID of an object below the renamed node, undefined if outside
 *
 * @param id - object ID
 * @param from - old ID of the node
 * @param to - new ID of the node
 */
export function renamedId(id: string, from: string, to: string): string | undefined {
    if (id === from) {
        return to;
    }
    return id.startsWith(`${from}.`) ? `${to}${id.slice(from.length)}` : undefined;
}

/**
 * IDs of `common.alias.id` with the renames applied - undefined if nothing changes
 *
 * @param aliasId - current alias.id
 * @param map - old → new ID
 */
export function renameAliasId(
    aliasId: AliasId | undefined,
    map: (id: string) => string | undefined,
): AliasId | undefined {
    if (!aliasId) {
        return undefined;
    }
    if (typeof aliasId === 'string') {
        return map(aliasId);
    }
    const read = map(aliasId.read);
    const write = map(aliasId.write);
    return read || write ? { read: read ?? aliasId.read, write: write ?? aliasId.write } : undefined;
}

/**
 * Is the history logged by this instance, and under which DB name
 *
 * @param obj - state
 * @param instance - history instance of the migrator
 */
function historyOf(obj: ioBroker.Object, instance: string): { on: boolean; dbName?: string } {
    const cfg = (obj.common as { custom?: Record<string, { enabled?: boolean; aliasId?: string } | null> }).custom?.[
        instance
    ];
    const dbName = typeof cfg?.aliasId === 'string' && cfg.aliasId.trim() && cfg.aliasId.trim() !== obj._id;
    return { on: !!cfg && cfg.enabled !== false, dbName: dbName ? cfg.aliasId!.trim() : undefined };
}

/**
 * Builds the plan of a rename from the old objects (pure - tested without ioBroker)
 *
 * @param opts - options of the assistant
 * @param objects - the old object and everything below it, plus the new ID if it exists
 * @param aliasesAndEnums - all alias states and enums (to find the users of the old IDs)
 * @param instance - history instance of the migrator
 */
export function buildRenamePlan(
    opts: RenameOptions,
    objects: Record<string, ioBroker.Object>,
    aliasesAndEnums: Record<string, ioBroker.Object>,
    instance: string,
): RenamePreview {
    const { from, to } = opts;
    const preview: RenamePreview = { objects: [], aliases: [], enums: [], errors: [], warnings: [] };
    if (!objects[from]) {
        preview.errors.push({ code: 'renameMissing', args: { id: from } });
        return preview;
    }
    if (!RENAMEABLE.test(from) || !RENAMEABLE.test(to)) {
        preview.errors.push({ code: 'renameArea', args: { id: RENAMEABLE.test(from) ? to : from } });
    }
    if (from === to || to.startsWith(`${from}.`)) {
        preview.errors.push({ code: 'renameInside', args: { id: to } });
    }
    const map = (id: string): string | undefined => renamedId(id, from, to);
    const drafts: DraftObject[] = [];
    const tasks: TransferTask[] = [];
    for (const [id, obj] of Object.entries(objects).sort(([a], [b]) => a.localeCompare(b))) {
        const newId = map(id);
        if (!newId) {
            // the new ID exists already
            if (renamedId(id, to, to)) {
                preview.errors.push({ code: 'renameExists', args: { id } });
            }
            continue;
        }
        const type = obj.type as DraftObject['type'];
        if (!['folder', 'device', 'channel', 'state'].includes(type)) {
            preview.errors.push({ code: 'renameType', args: { id, type: obj.type } });
            continue;
        }
        const h = type === 'state' ? historyOf(obj, instance) : { on: false };
        preview.objects.push({ from: id, to: newId, type, history: h.on, sharedDbName: h.dbName });
        const { migrator: _m, ...native } = (obj.native ?? {}) as Record<string, unknown>;
        drafts.push({ id: newId, type, common: structuredClone(obj.common) as Record<string, unknown>, native });
        if (h.dbName) {
            // the values are stored under the DB name - the new object logs to the same name
            preview.warnings.push({ code: 'renameDbName', args: { id, name: h.dbName } });
        } else if (opts.history !== false && h.on) {
            tasks.push({ target: newId, sources: [{ id }], overlap: { type: 'all' } });
        }
    }
    for (const [id, obj] of Object.entries(aliasesAndEnums)) {
        if (obj.type === 'enum') {
            const members = (obj.common as ioBroker.EnumCommon).members ?? [];
            if (members.some(m => map(m))) {
                preview.enums.push(id);
            }
        } else if (renameAliasId((obj.common as { alias?: { id?: AliasId } }).alias?.id, map) && !map(id)) {
            preview.aliases.push(id);
        }
    }
    if (preview.errors.length) {
        return preview;
    }
    const step: RenameStep = {
        from,
        to,
        value: opts.value !== false,
        aliases: opts.aliases !== false,
        enums: opts.enums !== false,
        deleteHistory:
            !!opts.deleteOld && !!opts.deleteOldHistory
                ? preview.objects.filter(o => o.history && !o.sharedDbName).map(o => o.from)
                : [],
    };
    preview.plan = {
        drafts,
        tasks,
        renames: [step],
        ...(opts.deleteOld ? { deletes: [from] } : {}),
    };
    return preview;
}
