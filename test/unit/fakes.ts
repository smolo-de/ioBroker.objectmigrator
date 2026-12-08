/*
 * In-memory stand-ins for the js-controller and the history adapter - the business scenarios of the
 * MigrationRunner run against them without ioBroker. They behave like the real ones where the
 * migrator relies on it:
 * - setObject keeps custom settings the new object does not name, null removes them (js-controller)
 * - extendObject merges deeply, null removes a field
 * - the history instance redirects an object ID to its DB name (custom.<instance>.aliasId)
 */
import type * as utils from '@iobroker/adapter-core';
import type { HistoryBackend } from '../../src/lib/history/HistoryBackend';
import type { DataRange, HistoryEntry, TimeRange } from '../../src/lib/history/types';
import { deepMerge } from '../../src/lib/settings/settings';

type Obj = ioBroker.Object;

const clone = <T>(v: T): T => (v === undefined ? v : structuredClone(v));

/**
 * Pattern like `alias.*` → RegExp
 *
 * @param pattern - ioBroker pattern with *
 */
function globToRegExp(pattern: string): RegExp {
    return new RegExp(`^${pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`);
}

/**
 * Removes null entries of common.custom (the js-controller does it on every write)
 *
 * @param obj
 */
function cleanCustom(obj: Obj): Obj {
    const custom = (obj.common as { custom?: Record<string, unknown> } | undefined)?.custom;
    if (custom) {
        for (const [key, value] of Object.entries(custom)) {
            if (value === null) {
                delete custom[key];
            }
        }
    }
    return obj;
}

/** Log line of the fake adapter */
export interface LogLine {
    level: 'debug' | 'info' | 'warn' | 'error';
    text: string;
}

/** The parts of the adapter instance the migrator uses */
export class FakeAdapter {
    public readonly namespace = 'objectmigrator.2';
    public objects: Record<string, Obj> = {};
    public states: Record<string, ioBroker.State> = {};
    public files: Record<string, string> = {};
    public logs: LogLine[] = [];
    /** Every write to an object, in order (ID and kind) */
    public writes: { id: string; kind: 'set' | 'extend' | 'del' }[] = [];
    /** Called on every adapter.delay - tests stop or abort a run from here */
    public onDelay?: (ms: number) => void;

    public readonly log = {
        debug: (text: string): void => void this.logs.push({ level: 'debug', text }),
        info: (text: string): void => void this.logs.push({ level: 'info', text }),
        warn: (text: string): void => void this.logs.push({ level: 'warn', text }),
        error: (text: string): void => void this.logs.push({ level: 'error', text }),
    };

    /** The fake as the adapter type of the runner */
    public get instance(): utils.AdapterInstance {
        return this as unknown as utils.AdapterInstance;
    }

    /**
     * Adds objects (test data)
     *
     * @param objects - ID → object without _id
     */
    public add(objects: Record<string, Omit<Obj, '_id'> | Record<string, unknown>>): this {
        for (const [id, obj] of Object.entries(objects)) {
            this.objects[id] = { ...({ native: {} } as object), ...clone(obj), _id: id } as Obj;
        }
        return this;
    }

    /** @param id - object ID */
    public obj(id: string): Obj | undefined {
        return this.objects[id];
    }

    /** @param id - object ID */
    public custom(id: string): Record<string, Record<string, unknown>> {
        return (this.objects[id]?.common as { custom?: Record<string, Record<string, unknown>> })?.custom ?? {};
    }

    /** @param ms - pause */
    public delay(ms: number): Promise<void> {
        this.onDelay?.(ms);
        return Promise.resolve();
    }

    public getForeignObjectAsync(id: string): Promise<Obj | null> {
        return Promise.resolve(clone(this.objects[id]) ?? null);
    }

    public getForeignObjectsAsync(pattern: string, type?: string): Promise<Record<string, Obj>> {
        const re = globToRegExp(pattern);
        const result: Record<string, Obj> = {};
        for (const [id, obj] of Object.entries(this.objects)) {
            if (re.test(id) && (!type || obj.type === type)) {
                result[id] = clone(obj);
            }
        }
        return Promise.resolve(result);
    }

    public setForeignObjectAsync(id: string, obj: Partial<Obj>): Promise<{ id: string }> {
        const next = clone({ ...obj, _id: id }) as Obj;
        // the js-controller keeps custom settings the new object does not name
        const before = (this.objects[id]?.common as { custom?: Record<string, unknown> } | undefined)?.custom;
        if (before && next.common) {
            const now = (next.common as { custom?: Record<string, unknown> }).custom ?? {};
            (next.common as { custom?: Record<string, unknown> }).custom = { ...clone(before), ...now };
        }
        this.objects[id] = cleanCustom(next);
        this.writes.push({ id, kind: 'set' });
        return Promise.resolve({ id });
    }

    public async setForeignObjectNotExistsAsync(id: string, obj: Partial<Obj>): Promise<void> {
        if (!this.objects[id]) {
            await this.setForeignObjectAsync(id, obj);
        }
    }

    public extendForeignObjectAsync(id: string, patch: Partial<Obj>): Promise<{ id: string }> {
        const base = (this.objects[id] ?? { _id: id, common: {}, native: {} }) as unknown as Record<string, unknown>;
        this.objects[id] = cleanCustom(deepMerge(clone(base), clone(patch)) as unknown as Obj);
        this.writes.push({ id, kind: 'extend' });
        return Promise.resolve({ id });
    }

    public delForeignObjectAsync(id: string): Promise<void> {
        delete this.objects[id];
        this.writes.push({ id, kind: 'del' });
        return Promise.resolve();
    }

    public extendObjectAsync(id: string, patch: Partial<Obj>): Promise<{ id: string }> {
        return this.extendForeignObjectAsync(`${this.namespace}.${id}`, patch);
    }

    public setObjectNotExistsAsync(id: string, obj: Partial<Obj>): Promise<void> {
        return this.setForeignObjectNotExistsAsync(`${this.namespace}.${id}`, obj);
    }

    public getForeignStateAsync(id: string): Promise<ioBroker.State | null> {
        return Promise.resolve(clone(this.states[id]) ?? null);
    }

    public setForeignStateAsync(id: string, state: Partial<ioBroker.State> | ioBroker.StateValue): Promise<void> {
        const s = state !== null && typeof state === 'object' ? state : { val: state };
        this.states[id] = {
            val: s.val ?? null,
            ack: s.ack ?? false,
            ts: s.ts ?? Date.now(),
            lc: s.ts ?? Date.now(),
            q: s.q ?? 0,
            from: 'system.adapter.objectmigrator.2',
        };
        return Promise.resolve();
    }

    public getStateAsync(id: string): Promise<ioBroker.State | null> {
        return this.getForeignStateAsync(`${this.namespace}.${id}`);
    }

    public setStateAsync(id: string, val: ioBroker.StateValue, ack?: boolean): Promise<void> {
        return this.setForeignStateAsync(`${this.namespace}.${id}`, { val, ack });
    }

    /** @param id - own state without namespace */
    public own(id: string): ioBroker.StateValue | undefined {
        return this.states[`${this.namespace}.${id}`]?.val;
    }

    public writeFileAsync(ns: string, path: string, data: string): Promise<void> {
        this.files[`${ns}/${path}`] = data;
        return Promise.resolve();
    }

    public readFileAsync(ns: string, path: string): Promise<{ file: Buffer }> {
        const data = this.files[`${ns}/${path}`];
        return data === undefined
            ? Promise.reject(new Error('Not exists'))
            : Promise.resolve({ file: Buffer.from(data) });
    }

    public delFileAsync(ns: string, path: string): Promise<void> {
        delete this.files[`${ns}/${path}`];
        return Promise.resolve();
    }

    public readDirAsync(ns: string, path: string): Promise<{ file: string; isDir: boolean }[]> {
        const prefix = `${ns}/${path}/`;
        const names = new Map<string, boolean>();
        for (const key of Object.keys(this.files)) {
            if (key.startsWith(prefix)) {
                const rest = key.slice(prefix.length);
                const [first, ...more] = rest.split('/');
                names.set(first, more.length > 0 || names.get(first) === true);
            }
        }
        if (!names.size) {
            return Promise.reject(new Error('Not exists'));
        }
        return Promise.resolve([...names].map(([file, isDir]) => ({ file, isDir })));
    }

    /**
     * Parsed JSON file of the instance
     *
     * @param path - path below the namespace
     */
    public json<T = unknown>(path: string): T | undefined {
        const data = this.files[`${this.namespace}/${path}`];
        return data === undefined ? undefined : (JSON.parse(data) as T);
    }

    /** @param prefix - path below the namespace */
    public fileNames(prefix: string): string[] {
        const p = `${this.namespace}/${prefix}`;
        return Object.keys(this.files)
            .filter(k => k.startsWith(p))
            .map(k => k.slice(this.namespace.length + 1));
    }
}

/**
 * The history instance in memory. Values are stored under the DB name of an object
 * (custom.<instance>.aliasId) like the history adapter does - reading, writing and deleting of an object
 * ID is redirected to it.
 */
export class FakeHistory implements HistoryBackend {
    public readonly instance = 'history.0';
    /** DB name → values */
    public data: Record<string, HistoryEntry[]> = {};
    public alive = true;
    /** Makes store fail (error scenarios) */
    public failStore?: string;
    /** Called after every store - tests add live values from here */
    public onStore?: (id: string, entries: HistoryEntry[]) => void;
    public invalidated = 0;

    /** @param adapter - the objects (for the DB names) */
    public constructor(private readonly adapter: FakeAdapter) {}

    /**
     * DB name of an ID - the history adapter uses aliasId of its settings
     *
     * @param id - object ID or DB name
     */
    public dbName(id: string): string {
        const cfg = this.adapter.custom(id)[this.instance] as { aliasId?: unknown } | undefined;
        return typeof cfg?.aliasId === 'string' && cfg.aliasId.trim() ? cfg.aliasId.trim() : id;
    }

    /**
     * Values of an ID (after the redirection), sorted
     *
     * @param id - object ID or DB name
     */
    public values(id: string): HistoryEntry[] {
        return [...(this.data[this.dbName(id)] ?? [])].sort((a, b) => a.ts - b.ts);
    }

    /**
     * Values stored under exactly this name (no redirection)
     *
     * @param name - DB name
     */
    public raw(name: string): HistoryEntry[] {
        return [...(this.data[name] ?? [])].sort((a, b) => a.ts - b.ts);
    }

    /**
     * Test data - stored under the DB name of the ID
     *
     * @param id - object ID or DB name
     * @param entries - values
     */
    public seed(id: string, entries: HistoryEntry[]): this {
        (this.data[this.dbName(id)] ??= []).push(...entries.map(e => ({ ...e })));
        return this;
    }

    /**
     * A live value the history instance logs (the state changed)
     *
     * @param id - object ID
     * @param val - value
     * @param ts - time
     */
    public log(id: string, val: ioBroker.StateValue, ts = Date.now()): void {
        this.seed(id, [{ val, ts, ack: true }]);
    }

    public isAlive(): Promise<boolean> {
        return Promise.resolve(this.alive);
    }

    public getRanges(
        ids: string[],
        _maxAge?: number,
        onEach?: (id: string, range: DataRange | undefined, index: number) => void,
    ): Promise<Record<string, DataRange | undefined>> {
        const result: Record<string, DataRange | undefined> = {};
        ids.forEach((id, i) => {
            const list = this.values(id).map(x => x.ts);
            result[id] = list.length ? { start: list[0], end: list[list.length - 1], count: list.length } : undefined;
            onEach?.(id, result[id], i);
        });
        return Promise.resolve(result);
    }

    public invalidate(): void {
        this.invalidated++;
    }

    public readRange(id: string, range: TimeRange): Promise<HistoryEntry[]> {
        return Promise.resolve(this.values(id).filter(x => x.ts >= range.start && x.ts <= range.end));
    }

    public store(id: string, entries: HistoryEntry[]): Promise<void> {
        if (this.failStore) {
            return Promise.reject(new Error(this.failStore));
        }
        // the history adapter adds - it does not check for existing timestamps
        (this.data[this.dbName(id)] ??= []).push(...entries.map(x => ({ ...x })));
        this.onStore?.(id, entries);
        return Promise.resolve();
    }

    public deleteRange(id: string, range: TimeRange): Promise<void> {
        const name = this.dbName(id);
        this.data[name] = (this.data[name] ?? []).filter(x => x.ts < range.start || x.ts > range.end);
        return Promise.resolve();
    }

    /** The datapoints the instance logs, with their settings (getEnabledDPs) */
    public enabledDPs(): Promise<Record<string, Record<string, unknown>>> {
        const result: Record<string, Record<string, unknown>> = {};
        for (const id of Object.keys(this.adapter.objects)) {
            const cfg = this.adapter.custom(id)[this.instance];
            if (cfg && cfg.enabled !== false) {
                result[id] = { ...cfg };
            }
        }
        return Promise.resolve(result);
    }
}

/** Time helpers: whole hours in the past, far from "now" (no live range) */
export const HOUR = 3600_000;
export const DAY = 24 * HOUR;

/**
 * Hourly values ending `endDaysAgo` days ago
 *
 * @param count - number of values
 * @param endDaysAgo - age of the last value in days
 * @param val - first value, counts up
 */
export function hourly(count: number, endDaysAgo: number, val = 1): HistoryEntry[] {
    const end = Math.floor((Date.now() - endDaysAgo * DAY) / HOUR) * HOUR;
    return Array.from({ length: count }, (_, i) => ({ ts: end - (count - 1 - i) * HOUR, val: val + i, ack: true }));
}

/**
 * Instance objects (system.adapter.*) - active unless named in `disabled`
 *
 * @param keys
 * @param disabled
 */
export function instances(keys: string[], disabled: string[] = []): Record<string, Record<string, unknown>> {
    return Object.fromEntries(
        [...keys, ...disabled].map(key => [
            `system.adapter.${key}`,
            { type: 'instance', common: { name: key.split('.')[0], enabled: !disabled.includes(key) }, native: {} },
        ]),
    );
}

/**
 * A state object
 *
 * @param common - common attributes besides the defaults
 */
export function state(common: Record<string, unknown> = {}): Record<string, unknown> {
    return {
        type: 'state',
        common: { name: 'x', type: 'number', role: 'value', read: true, write: false, ...common },
        native: {},
    };
}
