/*
 * ioBroker.objectmigrator
 * Migrates object settings and history data to alias objects or objects of another adapter.
 * Requirements: doc/requirements/*.md
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import * as utils from '@iobroker/adapter-core';
import { mirrorStructure, sourcesWithSettings, validateBasePath } from './lib/alias/createMode';
import { HistoryAdapterBackend, MAX_RAW_PAGE, type HistoryBackend } from './lib/history/HistoryBackend';
import { isAllowedSender } from './lib/access';
import {
    backupDirOf,
    clampInt,
    HISTORY_BACKUP_DIR,
    idList,
    isBackupName,
    periodOf,
    stamp,
    thinRuleOf,
} from './lib/input';
import { isRunId, isValidId, MigrationRunner } from './lib/migration/MigrationRunner';
import { findReferences, type RefSource } from './lib/refs/references';
import type { MigrationPlan } from './lib/migration/types';
import { buildRenamePlan, type RenameOptions } from './lib/migration/rename';
import { HISTORY_ADAPTERS, instanceStatusMap, planSettings, type SettingsOptions } from './lib/settings/settings';
import {
    deleteHistory,
    restoreHistory,
    thinHistory,
    type BackupStore,
    type Period,
    type ThinRule,
} from './lib/history/maintenance';

type Handler = (message: any) => Promise<unknown>;

/** The preview may use history ranges of the last 5 minutes (getDpStatistics scans all files) */
const PREVIEW_RANGES_MAX_AGE = 300_000;

/** A long command running in the background */
interface Job {
    done: boolean;
    at: number;
    data?: unknown;
    error?: string;
}

class Objectmigrator extends utils.Adapter {
    private backend?: HistoryBackend;
    private runner?: MigrationRunner;

    public constructor(options: Partial<utils.AdapterOptions> = {}) {
        super({
            ...options,
            name: 'objectmigrator',
        });
        this.on('ready', this.onReady.bind(this));
        this.on('message', this.onMessage.bind(this));
        this.on('unload', this.onUnload.bind(this));
    }

    private async onReady(): Promise<void> {
        // start log: info = the essential points, debug = details, warn = something is missing
        const started = Date.now();
        const step = (text: string): void => this.log.debug(`Start: ${text} (${Date.now() - started} ms)`);
        try {
            const historyInstance = this.config.historyInstance || 'history.0';
            // settings checked here, not only in the form: chunks of 1 … 100000 values, pauses of 0 … 60 s
            const chunkSize = clampInt(this.config.chunkSize, 1, 100_000, 5000);
            const chunkPauseMs = clampInt(this.config.chunkPauseMs, 0, 60_000, 0);
            this.log.info(
                `Start: configuration - history instance ${historyInstance}, chunk size ${chunkSize}, pause ${chunkPauseMs} ms, copy settings of not installed adapters: ${
                    this.config.copyUninstalledSettings !== false ? 'yes' : 'no'
                }`,
            );
            this.checkInstallation(step);

            this.backend = new HistoryAdapterBackend(historyInstance, {
                sendTo: (instance, command, message, timeout) =>
                    this.sendToAsync(instance, command, message as ioBroker.MessagePayload, { timeout }),
                getForeignState: id => this.getForeignStateAsync(id),
            });
            step(`history connection to ${historyInstance} created`);
            this.runner = new MigrationRunner(this, this.backend, {
                chunkSize,
                chunkPauseMs,
                copyUninstalledSettings: this.config.copyUninstalledSettings !== false,
            });
            await this.runner.init();
            const status = (await this.getStateAsync('run.status'))?.val;
            step(`run management ready, last run: ${String(status ?? '–')}`);

            const alive = await this.backend.isAlive();
            if (!alive) {
                this.log.warn(
                    `Start: history instance ${historyInstance} is not running - migrating the history is not possible until it runs`,
                );
            } else {
                step(`history instance ${historyInstance} is running`);
            }
            const plans = (await this.readDirSafe('plans')).filter(f => !f.isDir).length;
            const backups = (await this.readDirSafe(HISTORY_BACKUP_DIR)).filter(f => f.isDir).length;
            step(`${plans} saved plans, ${backups} history backups`);
            step(`${Object.keys(this.handlers).length} commands for the tab registered`);
            this.log.info(
                `Ready. History instance: ${historyInstance}${alive ? '' : ' (not running)'} - ${plans} plans, ${backups} backups, started in ${
                    Date.now() - started
                } ms`,
            );
        } catch (e) {
            this.log.error(`Start failed: ${(e as Error).message}`);
            this.log.debug(String((e as Error).stack));
            throw e;
        }
    }

    /**
     * Checks the installed files: a missing tab or build file shows here instead of only as a 404 in
     * the admin or "cannot find start file"
     *
     * @param step - debug log of the start
     */
    private checkInstallation(step: (text: string) => void): void {
        const dir = path.join(__dirname, '..');
        step(`adapter folder ${dir}`);
        for (const file of ['build/main.js', 'admin/tab.html', 'io-package.json']) {
            if (fs.existsSync(path.join(dir, file))) {
                step(`file present: ${file}`);
            } else {
                this.log.warn(`Start: file missing in the adapter folder: ${file} - install the adapter again`);
            }
        }
        const tab = path.join(dir, 'admin/tab.html');
        if (fs.existsSync(tab)) {
            const bundles = fs.readFileSync(tab, 'utf8').match(/build\/tab-[\w-]+\.(js|css)/g) ?? [];
            for (const bundle of bundles) {
                if (!fs.existsSync(path.join(dir, 'admin', bundle))) {
                    this.log.warn(`Start: file of the tab missing: admin/${bundle} - install the adapter again`);
                }
            }
            step(`files of the tab checked (${bundles.length})`);
        }
        void this.fileExistsAsync(`${this.name}.admin`, 'tab.html')
            .then(exists => {
                if (!exists) {
                    this.log.warn(
                        `Start: the tab is not uploaded to ioBroker (404 in the admin) - run "iobroker upload ${this.name}"`,
                    );
                } else {
                    step('tab uploaded to ioBroker');
                }
            })
            .catch(() => undefined);
    }

    private async onUnload(callback: () => void): Promise<void> {
        this.log.info('Stop: adapter is stopping');
        try {
            await this.runner?.stop();
            this.log.debug('Stop: running jobs ended');
        } catch (e) {
            this.log.error(`Error during unloading: ${(e as Error).message}`);
        }
        callback();
    }

    /** Message API for the admin tab (07 §3) */
    /**
     * Runs a delete or thin action: the IDs checked, the backup folder named, everything logged
     *
     * @param kind - for the folder and the log
     * @param msg - ids, backup, preview
     * @param msg.ids - data points
     * @param msg.backup - save the originals first (default on)
     * @param msg.preview - only count
     * @param run - the action
     */
    private async maintenance(
        kind: 'delete' | 'thin',
        msg: { ids?: string[]; backup?: boolean; preview?: boolean },
        run: (
            store: BackupStore,
            ids: string[],
            options: { backup: boolean; backupDir: string; preview: boolean; log: (t: string) => void },
        ) => Promise<unknown>,
    ): Promise<unknown> {
        const ids = idList(msg?.ids);
        const preview = !!msg?.preview;
        const label = kind === 'delete' ? 'delete' : 'thin out';
        this.log.info(`History ${label}${preview ? ' (preview)' : ''}: ${ids.length} states`);
        return run(this.backupStore(), ids, {
            backup: msg?.backup !== false,
            backupDir: `${HISTORY_BACKUP_DIR}/${stamp()}-${kind === 'delete' ? 'loeschen' : 'ausduennen'}`,
            preview,
            log: text => this.log.info(`${label}: ${text}`),
        });
    }

    /**
     * Plays back backup files: custom.json gives the adapter settings back, the other files the values
     *
     * @param files - file name → content
     */
    private async restoreFiles(files: Record<string, unknown>): Promise<unknown> {
        const custom = files['custom.json'] as Record<string, Record<string, unknown>> | undefined;
        if (custom && typeof custom === 'object') {
            // adapter settings switched off with this action come back
            for (const [id, settings] of Object.entries(custom)) {
                if (isValidId(id) && settings && typeof settings === 'object') {
                    await this.extendForeignObjectAsync(id, { common: { custom: settings } });
                }
            }
            this.log.info(`Adapter settings restored: ${Object.keys(custom).length} objects`);
        }
        const values = Object.entries(files).filter(([name]) => name !== 'custom.json');
        const memory: Record<string, unknown> = Object.fromEntries(values);
        return restoreHistory(
            this.backend!,
            {
                write: () => Promise.resolve(),
                read: <T>(path: string) => Promise.resolve(memory[path] as T | undefined),
            },
            values.map(([name]) => name),
            text => this.log.info(`Restore: ${text}`),
        );
    }

    /** Backup files in the files of the instance */
    private backupStore(): BackupStore {
        return {
            write: async (path, data) => this.writeFileAsync(this.namespace, path, JSON.stringify(data)),
            read: <T>(path: string) => this.readJsonFile<T>(path),
        };
    }

    /**
     * Reads a JSON file of the instance, undefined if missing
     *
     * @param path - path in the files of the instance
     */
    private async readJsonFile<T>(path: string): Promise<T | undefined> {
        try {
            const res = await this.readFileAsync(this.namespace, path);
            return JSON.parse(res.file.toString()) as T;
        } catch {
            return undefined;
        }
    }

    /**
     * Lists a folder of the instance files, empty if missing
     *
     * @param path - folder
     */
    private async readDirSafe(path: string): Promise<{ file: string; isDir: boolean }[]> {
        try {
            return (await this.readDirAsync(this.namespace, path)).map(e => ({ file: e.file, isDir: e.isDir }));
        } catch {
            return [];
        }
    }

    /** running long commands (job.start / job.result) */
    private readonly jobs = new Map<string, Job>();

    private readonly handlers: Record<string, Handler> = {
        // ---- history
        'history.status': async () => ({
            instance: this.backend!.instance,
            alive: await this.backend!.isAlive(),
        }),
        'history.range': async (msg: { ids: string[]; fresh?: boolean }) => {
            return this.backend!.getRanges(idList(msg?.ids), msg?.fresh ? 0 : PREVIEW_RANGES_MAX_AGE);
        },
        // raw values for the preview (FR-90) - limited per ID
        'history.preview': async (msg: { ids: string[]; start: number; end: number; limit?: number }) => {
            const limit = Math.min(msg.limit ?? MAX_RAW_PAGE, MAX_RAW_PAGE * 4);
            const result: Record<string, unknown> = {};
            for (const id of idList(msg?.ids)) {
                const entries = await this.backend!.readRange(id, { start: Number(msg.start), end: Number(msg.end) });
                result[id] = { total: entries.length, entries: entries.slice(0, limit) };
            }
            return result;
        },

        // min/max per interval for large series (FR-95) - raw values if the range is small
        'history.aggregate': async (msg: { ids: string[]; start: number; end: number; points?: number }) => {
            const points = Math.min(Math.max(Number(msg.points) || 1000, 10), 5000);
            const ids = idList(msg?.ids);
            const ranges = await this.backend!.getRanges(ids, PREVIEW_RANGES_MAX_AGE);
            const result: Record<string, { count: number; raw: boolean; entries: unknown[] }> = {};
            for (const id of ids) {
                const range = ranges[id];
                if (!range) {
                    result[id] = { count: 0, raw: true, entries: [] };
                    continue;
                }
                const window = { start: Math.max(msg.start, range.start), end: Math.min(msg.end, range.end) };
                // a small part of the series: raw values (the count is only known for the whole series)
                const share = (window.end - window.start) / Math.max(1, range.end - range.start);
                if (range.count * share <= points * 2 || !this.backend!.readAggregated) {
                    const entries = await this.backend!.readRange(id, window);
                    result[id] = { count: range.count, raw: true, entries: entries.slice(0, MAX_RAW_PAGE * 4) };
                } else {
                    const entries = await this.backend!.readAggregated(id, window, points);
                    result[id] = { count: range.count, raw: false, entries };
                }
            }
            return { ranges, series: result };
        },

        // ---- settings
        'settings.instances': async () =>
            instanceStatusMap(await this.getForeignObjectsAsync('system.adapter.*', 'instance')),
        'settings.plan': async (msg: { sourceId: string; targetId?: string; options?: SettingsOptions }) => {
            if (!isValidId(msg?.sourceId) || (msg.targetId !== undefined && !isValidId(msg.targetId))) {
                throw new Error('Invalid ID');
            }
            const source = await this.getForeignObjectAsync(msg.sourceId);
            if (!source) {
                throw new Error(`${msg.sourceId} not found`);
            }
            const target = msg.targetId ? await this.getForeignObjectAsync(msg.targetId) : undefined;
            const instances = instanceStatusMap(await this.getForeignObjectsAsync('system.adapter.*', 'instance'));
            return planSettings(source, target ?? undefined, instances, {
                copyUninstalled: this.config.copyUninstalledSettings !== false,
                ...msg.options,
            });
        },

        // ---- create mode
        'mirror.preview': async (msg: { sourceRoot: string; basePath: string; onlySourceIds?: string[] }) => {
            const errors = validateBasePath(String(msg?.basePath ?? ''));
            // the source root may be a top level like "hm-rpc" (all instances) - only read
            if (!isValidId(msg?.sourceRoot) && !isValidId(`${String(msg?.sourceRoot)}.x`)) {
                errors.push({ code: 'invalidId', args: { value: String(msg?.sourceRoot) } });
            }
            if (errors.length) {
                return { errors, drafts: [] };
            }
            const objects = await this.getSubtree(msg.sourceRoot);
            const root = await this.getForeignObjectAsync(msg.sourceRoot);
            if (root) {
                objects[msg.sourceRoot] = root;
            }
            const existing = await this.getSubtree(msg.basePath);
            const existingIds = new Set(Object.keys(existing));
            for (let parts = msg.basePath.split('.'); parts.length > 2; parts.pop()) {
                if (await this.getForeignObjectAsync(parts.join('.'))) {
                    existingIds.add(parts.join('.'));
                }
            }
            const drafts = mirrorStructure(msg.sourceRoot, objects, msg.basePath, {
                existingIds,
                onlySourceIds: msg.onlySourceIds ? new Set(idList(msg.onlySourceIds)) : undefined,
            });
            // the tab links on request only the values with adapter settings (EM-14)
            return { errors: [], drafts, withSettings: sourcesWithSettings(drafts, objects) };
        },

        // ---- "Prüfen" / "Schreiben" (06 §5)
        'plan.check': (msg: MigrationPlan) => this.runner!.check(msg),
        // rename assistant (EM-16): what moves along, the plan for "Prüfen"/"Schreiben", the users in scripts/VIS
        'rename.preview': async (msg: RenameOptions) => {
            const from = String(msg?.from ?? '');
            const to = String(msg?.to ?? '');
            if (!isValidId(from) || !isValidId(to)) {
                throw new Error('Invalid ID');
            }
            const objects: Record<string, ioBroker.Object> = {};
            for (const root of [from, to]) {
                const own = await this.getForeignObjectAsync(root);
                if (own) {
                    objects[root] = own;
                }
                for (const type of ['state', 'channel', 'device', 'folder'] as const) {
                    Object.assign(objects, await this.getForeignObjectsAsync(`${root}.*`, type));
                }
            }
            const users = {
                ...(await this.getForeignObjectsAsync('alias.*', 'state')),
                ...(await this.getForeignObjectsAsync('enum.*', 'enum')),
            };
            const preview = buildRenamePlan({ ...msg, from, to }, objects, users, this.backend!.instance);
            const old = preview.objects.map(o => o.from);
            const refs = old.length ? findReferences(old, await this.referenceSources()) : {};
            // aliases and rooms are changed by the rename itself - the rest has to be changed by hand
            const manual = Object.entries(refs).flatMap(([id, list]) =>
                list.filter(r => r.kind !== 'alias' && r.kind !== 'enum').map(r => ({ id, ...r })),
            );
            return { ...preview, references: manual };
        },

        // ---- history maintenance (HM-20..23): count, delete a period, thin, restore, adapters off
        'history.count': async (msg: { ids?: string[] }) => {
            const ids = idList(msg?.ids);
            this.log.info(`Count history: ${ids.length} states`);
            return this.backend!.getRanges(ids, 0, (id, range, index) =>
                this.log.info(`Count history ${index + 1}/${ids.length} ${id}: ${range?.count ?? 0} entries`),
            );
        },
        'history.delete': async (msg: { ids?: string[]; period?: Period; backup?: boolean; preview?: boolean }) =>
            this.maintenance('delete', msg, (store, ids, options) =>
                deleteHistory(this.backend!, store, ids, periodOf(msg.period), options),
            ),
        'history.thin': async (msg: {
            ids?: string[];
            period?: Period;
            rule?: ThinRule;
            backup?: boolean;
            preview?: boolean;
        }) =>
            this.maintenance('thin', msg, (store, ids, options) =>
                thinHistory(this.backend!, store, ids, periodOf(msg.period), thinRuleOf(msg.rule), options),
            ),
        'history.backups': async () => {
            const dirs = await this.readDirSafe(HISTORY_BACKUP_DIR);
            const list = [];
            for (const dir of dirs
                .filter(d => d.isDir)
                .map(d => d.file)
                .sort()
                .reverse()) {
                const filesIn = (await this.readDirSafe(`${HISTORY_BACKUP_DIR}/${dir}`)).filter(f => !f.isDir);
                list.push({ dir: `${HISTORY_BACKUP_DIR}/${dir}`, files: filesIn.map(f => f.file) });
            }
            return list;
        },
        'history.restore': async (msg: { dir?: string; files?: string[] }) => {
            const dir = backupDirOf(msg?.dir);
            const files: Record<string, unknown> = {};
            for (const name of (msg?.files ?? []).map(String).filter(isBackupName)) {
                files[name] = await this.readJsonFile(`${dir}/${name}`);
            }
            return this.restoreFiles(files);
        },
        // a downloaded backup is played back (HM-22)
        'history.restoreData': async (msg: { files?: Record<string, unknown> }) =>
            this.restoreFiles(
                Object.fromEntries(Object.entries(msg?.files ?? {}).filter(([name]) => isBackupName(name))),
            ),
        // download of a backup: all files of the folder in one object
        'history.backupGet': async (msg: { dir?: string }) => {
            const dir = backupDirOf(msg?.dir);
            const files: Record<string, unknown> = {};
            for (const f of (await this.readDirSafe(dir)).filter(e => !e.isDir && isBackupName(e.file))) {
                files[f.file] = await this.readJsonFile(`${dir}/${f.file}`);
            }
            return { format: 'objectmigrator-history-backup', dir, files };
        },
        'history.backupDelete': async (msg: { dir?: string }) => {
            const dir = backupDirOf(msg?.dir);
            for (const f of await this.readDirSafe(dir)) {
                await this.delFileAsync(this.namespace, `${dir}/${f.file}`);
            }
            try {
                await this.delFileAsync(this.namespace, dir);
            } catch {
                // the folder goes with its last file on some file stores
            }
            this.log.info(`Backup deleted: ${dir}`);
            return { deleted: dir };
        },
        'custom.disable': async (msg: { ids?: string[]; instances?: string[]; backup?: boolean }) => {
            const ids = idList(msg?.ids);
            const instances = (msg?.instances ?? []).map(String).filter(k => /^[\w-]+\.\d+$/.test(k));
            const dir = `${HISTORY_BACKUP_DIR}/${stamp()}-adapter-aus`;
            const before: Record<string, Record<string, unknown>> = {};
            let changed = 0;
            for (const id of ids) {
                const obj = await this.getForeignObjectAsync(id);
                const custom = (obj?.common as { custom?: Record<string, Record<string, unknown> | null> } | undefined)
                    ?.custom;
                if (!obj || !custom) {
                    continue;
                }
                const patch: Record<string, Record<string, unknown> | null> = {};
                for (const key of instances) {
                    const settings = custom[key];
                    if (!settings || settings.enabled === false) {
                        continue;
                    }
                    (before[id] ??= {})[key] = settings;
                    // history adapters evaluate "enabled"; the others (lovelace, ...) treat every entry as
                    // active - the admin removes it when switched off, so does this
                    patch[key] = HISTORY_ADAPTERS.includes(key.split('.')[0]) ? { ...settings, enabled: false } : null;
                }
                if (Object.keys(patch).length) {
                    await this.extendForeignObjectAsync(id, { common: { custom: patch } });
                    changed++;
                }
            }
            if (msg?.backup !== false && changed) {
                await this.writeFileAsync(this.namespace, `${dir}/custom.json`, JSON.stringify(before));
            }
            this.log.info(
                `Adapters switched off (${instances.join(', ')}): ${changed} objects${changed && msg?.backup !== false ? `, backed up in ${dir}` : ''}`,
            );
            return { changed, backup: msg?.backup !== false && changed ? dir : undefined };
        },

        // ---- long commands as a job: the admin answers sendTo with "timeout" after a while, so the tab
        // starts the command and asks for the result until it is there
        // eslint-disable-next-line @typescript-eslint/require-await -- handlers return promises
        'job.start': async (msg: { command?: string; message?: unknown }) => {
            const command = String(msg?.command ?? '');
            if (
                ![
                    'plan.check',
                    'plan.write',
                    'history.delete',
                    'history.thin',
                    'history.restore',
                    'history.restoreData',
                    'history.count',
                ].includes(command)
            ) {
                throw new Error(`Command ${command} cannot run as a job`);
            }
            const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
            const job: Job = { done: false, at: Date.now() };
            this.jobs.set(id, job);
            void Promise.resolve(this.handlers[command](msg.message))
                .then(data => Object.assign(job, { done: true, data }))
                .catch((e: Error) => {
                    this.log.warn(`${command} failed: ${e.message}`);
                    Object.assign(job, { done: true, error: e.message });
                });
            // forget old jobs
            for (const [key, j] of this.jobs) {
                if (Date.now() - j.at > 6 * 3600_000) {
                    this.jobs.delete(key);
                }
            }
            return { id };
        },
        // eslint-disable-next-line @typescript-eslint/require-await -- handlers return promises
        'job.result': async (msg: { id?: string }) => {
            const job = this.jobs.get(String(msg?.id));
            if (!job) {
                throw new Error('Unknown job - was the instance restarted?');
            }
            if (job.done) {
                this.jobs.delete(String(msg.id));
            }
            return {
                done: job.done,
                data: job.data,
                error: job.error,
                seconds: Math.round((Date.now() - job.at) / 1000),
            };
        },
        'plan.write': (msg: MigrationPlan) => this.runner!.write(msg),
        'run.cancel': () => {
            this.runner!.cancel();
            return Promise.resolve(this.runner!.getCurrent());
        },
        'run.abort': () => {
            this.runner!.abort();
            return Promise.resolve(this.runner!.getCurrent());
        },
        'run.status': (msg?: { runId?: string }) =>
            msg?.runId ? this.runner!.loadRun(msg.runId) : Promise.resolve(this.runner!.getCurrent()),
        'run.list': () => this.runner!.listRuns(),
        'run.rollbackPlan': (msg: { runId: string }) => this.runner!.rollbackPlan(msg?.runId),
        'run.rollback': (msg: { runId: string }) => {
            if (!isRunId(msg?.runId)) {
                throw new Error('Invalid run ID');
            }
            return this.runner!.rollback(msg.runId);
        },

        // ---- where are the IDs used (FR-70)
        'refs.find': async (msg: { ids: string[] }) => findReferences(idList(msg?.ids), await this.referenceSources()),
        // DB names (aliasId) of the logging instances (FR-57) - with the values under the name at the history instance
        'dbNames.list': async () => {
            const view = await this.getObjectViewAsync('system', 'custom', {});
            const rows: { id: string; instance: string; name: string; enabled: boolean }[] = [];
            for (const row of view?.rows ?? []) {
                const custom = (row.value ?? {}) as Record<string, { aliasId?: unknown; enabled?: unknown } | null>;
                for (const [instance, cfg] of Object.entries(custom)) {
                    const name = typeof cfg?.aliasId === 'string' ? cfg.aliasId.trim() : '';
                    // DB names: only the history adapter (sql/influxdb are not supported for history)
                    if (/^history\.\d+$/.test(instance) && name && name !== row.id) {
                        rows.push({ id: row.id, instance, name, enabled: cfg?.enabled !== false });
                    }
                }
            }
            const names = rows.filter(r => r.instance === this.backend!.instance).map(r => r.name);
            const ranges = names.length && (await this.backend!.isAlive()) ? await this.backend!.getRanges(names) : {};
            return rows
                .map(r => ({ ...r, range: r.instance === this.backend!.instance ? ranges[r.name] : undefined }))
                .sort((a, b) => a.id.localeCompare(b.id) || a.instance.localeCompare(b.instance));
        },

        // ---- templates of the create mode
        'template.list': () => this.runner!.listTemplates(),
        'template.save': (msg: { name: string; template: unknown }) =>
            this.runner!.saveTemplate(msg.name, msg.template),
        'template.load': (msg: { name: string }) => this.runner!.loadTemplate(msg.name),
        'template.delete': (msg: { name: string }) => this.runner!.deleteTemplate(msg.name),

        // ---- drafts of the editor (WR-01)
        'plan.save': (msg: { name?: string; plan: unknown; baseVersion?: number }) =>
            this.runner!.savePlan(
                String(msg?.name ?? 'current'),
                msg?.plan,
                typeof msg?.baseVersion === 'number' ? msg.baseVersion : undefined,
            ),
        'plan.load': (msg?: { name?: string }) => this.runner!.loadPlan(msg?.name ?? 'current'),
    };

    /**
     * All objects below an ID. Without a type js-controller returns only states, so the four
     * structure types are read one after the other.
     *
     * @param root - parent ID
     */
    private async getSubtree(root: string): Promise<Record<string, ioBroker.Object>> {
        const result: Record<string, ioBroker.Object> = {};
        for (const type of ['state', 'channel', 'device', 'folder'] as const) {
            Object.assign(result, await this.getForeignObjectsAsync(`${root}.*`, type));
        }
        return result;
    }

    /** Texts of all places that may use object IDs (FR-70) */
    private async referenceSources(): Promise<RefSource[]> {
        const sources: RefSource[] = [];
        const name = (common: Record<string, unknown> | undefined): string | undefined => {
            const n = common?.name;
            return typeof n === 'string' ? n : n && typeof n === 'object' ? JSON.stringify(n) : undefined;
        };
        const scripts = await this.getForeignObjectsAsync('script.js.*', 'script');
        for (const [id, obj] of Object.entries(scripts)) {
            const source = (obj.common as { source?: string }).source;
            if (source) {
                sources.push({
                    kind: 'script',
                    location: id,
                    name: name(obj.common as unknown as Record<string, unknown>),
                    text: source,
                });
            }
        }
        const instances = await this.getForeignObjectsAsync('system.adapter.*', 'instance');
        for (const [id, obj] of Object.entries(instances)) {
            if (id === `system.adapter.${this.namespace}` || !obj.native) {
                continue;
            }
            sources.push({ kind: 'instance', location: id, text: JSON.stringify(obj.native) });
            const instance = id.replace(/^system\.adapter\./, '');
            // lovelace keeps its dashboards in <instance>.configuration
            if (instance.startsWith('lovelace.')) {
                const config = await this.getForeignObjectAsync(`${instance}.configuration`);
                if (config) {
                    sources.push({ kind: 'lovelace', location: config._id, text: JSON.stringify(config.native ?? {}) });
                }
            }
            // VIS / VIS-2 projects
            const adapter = instance.split('.')[0];
            if (adapter === 'vis' || adapter === 'vis-2') {
                try {
                    const projects = await this.readDirAsync(instance, '');
                    for (const project of projects.filter(p => p.isDir)) {
                        try {
                            const file = await this.readFileAsync(instance, `${project.file}/vis-views.json`);
                            sources.push({
                                kind: 'vis',
                                location: `${instance}/${project.file}`,
                                text: file.file.toString(),
                            });
                        } catch {
                            // project without views
                        }
                    }
                } catch {
                    // no projects
                }
            }
        }
        const aliases = await this.getForeignObjectsAsync('alias.*', 'state');
        for (const [id, obj] of Object.entries(aliases)) {
            const alias = obj.common.alias;
            if (alias) {
                sources.push({ kind: 'alias', location: id, text: JSON.stringify(alias) });
            }
        }
        const enums = await this.getForeignObjectsAsync('enum.*', 'enum');
        for (const [id, obj] of Object.entries(enums)) {
            const members = obj.common.members;
            if (members?.length) {
                sources.push({
                    kind: 'enum',
                    location: id,
                    name: name(obj.common as unknown as Record<string, unknown>),
                    text: JSON.stringify(members),
                });
            }
        }
        return sources;
    }

    private async onMessage(obj: ioBroker.Message): Promise<void> {
        if (!obj?.command) {
            return;
        }
        const handler = Object.hasOwn(this.handlers, obj.command) ? this.handlers[obj.command] : undefined;
        let response: unknown;
        if (!isAllowedSender(obj.from)) {
            this.log.warn(
                `Message "${obj.command}" from ${obj.from} rejected - only the admin may control the migrator`,
            );
            response = { ok: false, error: { code: 'FORBIDDEN', message: 'Only the admin may control the migrator' } };
        } else if (!handler) {
            response = { ok: false, error: { code: 'UNKNOWN_COMMAND', message: `Unknown command ${obj.command}` } };
        } else if (!this.backend || !this.runner) {
            response = { ok: false, error: { code: 'NOT_READY', message: 'Adapter is not ready yet' } };
        } else {
            const started = Date.now();
            try {
                response = { ok: true, data: await handler(obj.message) };
                if (Date.now() - started > 5000) {
                    this.log.info(`${obj.command} answered after ${Date.now() - started} ms`);
                }
            } catch (e) {
                this.log.warn(`${obj.command} failed after ${Date.now() - started} ms: ${(e as Error).message}`);
                this.log.debug(String((e as Error).stack));
                response = { ok: false, error: { code: 'FAILED', message: (e as Error).message } };
            }
        }
        if (obj.callback) {
            this.sendTo(obj.from, obj.command, response as ioBroker.MessagePayload, obj.callback);
        }
    }
}

if (require.main !== module) {
    // Export the constructor in compact mode
    module.exports = (options: Partial<utils.AdapterOptions> | undefined) => new Objectmigrator(options);
} else {
    // otherwise start the instance directly
    (() => new Objectmigrator())();
}
