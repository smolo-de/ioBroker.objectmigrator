/*
 * Business scenarios of the migrator (doc/de/README.md, "Anwendungsfälle") - "Prüfen", "Schreiben" and
 * the rollback end to end against an in-memory js-controller and history instance (test/unit/fakes.ts).
 */
import { expect } from 'chai';
import { DAY, FakeAdapter, FakeHistory, HOUR, hourly, instances, state } from '../../../test/unit/fakes';
import { restoreHistory } from '../history/maintenance';
import type { HistoryEntry } from '../history/types';
import { MigrationRunner } from './MigrationRunner';
import { buildRenamePlan } from './rename';
import type { MigrationPlan, MigrationRun } from './types';

const OLD = 'hm-rpc.0.ABC123.1.TEMPERATURE';
const NEW = 'zigbee.0.00158d0001a2b3c4.temperature';
const ROOM = 'enum.rooms.wohnzimmer';
const FOLDER = 'alias.0.Wohnzimmer';
const ALIAS = 'alias.0.Wohnzimmer.Temperatur';

const HISTORY_ON = { 'history.0': { enabled: true, aliasId: '', changesOnly: true, retention: 0 } };

/** The whole system: objects, states, files, history - and the runner of objectmigrator.2 */
function world(config: Partial<{ chunkSize: number; chunkPauseMs: number; copyUninstalledSettings: boolean }> = {}): {
    a: FakeAdapter;
    h: FakeHistory;
    runner: MigrationRunner;
} {
    const a = new FakeAdapter();
    a.add(instances(['history.0', 'lovelace.0', 'objectmigrator.2']));
    const h = new FakeHistory(a);
    const runner = new MigrationRunner(a.instance, h, {
        chunkSize: 1000,
        chunkPauseMs: 0,
        copyUninstalledSettings: true,
        ...config,
    });
    return { a, h, runner };
}

/** Old adapter with history and room, new adapter without anything (adapter change) */
function adapterChange(): ReturnType<typeof world> {
    const w = world();
    w.a.add({
        [OLD]: state({ name: 'Temperatur', unit: '°C', custom: HISTORY_ON, smartName: { de: 'Temperatur' } }),
        [NEW]: state({ name: 'temperature' }),
        [ROOM]: { type: 'enum', common: { name: 'Wohnzimmer', members: [OLD] } },
    });
    w.h.seed(OLD, hourly(48, 2, 20));
    return w;
}

/** Plan of the adapter change: settings and history from OLD to `target` */
const takeOver = (target: string, sourceMode: 'keep' | 'disable' | 'remove' = 'disable'): MigrationPlan => ({
    mappings: [{ sourceId: OLD, targetId: target, options: { sourceMode } }],
    tasks: [{ target, sources: [{ id: OLD }], overlap: { type: 'all' } }],
});

/** Drafts of a new alias pointing to OLD */
const aliasDrafts = (): MigrationPlan['drafts'] => [
    { id: FOLDER, type: 'channel', common: { name: 'Wohnzimmer' }, native: {} },
    {
        id: ALIAS,
        type: 'state',
        common: {
            name: 'Temperatur',
            type: 'number',
            role: 'value.temperature',
            read: true,
            write: false,
            alias: { id: OLD },
        },
        native: {},
    },
];

type Internals = { execute: () => Promise<void> };

/**
 * "Schreiben" and wait until the run in the background (and an automatic rollback) has finished
 *
 * @param runner - the runner
 * @param plan - the plan
 */
async function write(
    runner: MigrationRunner,
    plan: MigrationPlan,
): Promise<Awaited<ReturnType<MigrationRunner['write']>>> {
    const r = runner as unknown as Internals;
    const execute = MigrationRunner.prototype['execute' as keyof MigrationRunner] as unknown as () => Promise<void>;
    let running: Promise<void> = Promise.resolve();
    r.execute = () => (running = execute.call(runner));
    try {
        const result = await runner.write(plan);
        await running;
        return result;
    } finally {
        delete (r as Partial<Internals>).execute;
    }
}

/** The stored run */
const runOf = (a: FakeAdapter, id: string): MigrationRun => a.json<MigrationRun>(`runs/${id}.json`)!;
/** Codes of the log of a run */
const codes = (run: MigrationRun): string[] => (run.log ?? []).map(l => l.msg.code);
/** Timestamps of values */
const tsOf = (entries: HistoryEntry[]): number[] => entries.map(e => e.ts);
/** A fresh run ID needs another millisecond */
const nextMs = (): Promise<void> => new Promise(resolve => setTimeout(resolve, 2));

/**
 * Values every `step` ms ending `endDaysAgo` days ago
 *
 * @param count - number of values
 * @param endDaysAgo - age of the last value
 * @param step - distance
 * @param val - first value
 */
const series = (count: number, endDaysAgo: number, step: number, val = 1): HistoryEntry[] => {
    const end = Math.floor((Date.now() - endDaysAgo * DAY) / HOUR) * HOUR;
    return Array.from({ length: count }, (_, i) => ({ ts: end - (count - 1 - i) * step, val: val + i, ack: true }));
};

describe('scenarios', () => {
    // ------------------------------------------------------------------ Sehen und prüfen
    describe('Prüfen (check) - shows everything, writes nothing', () => {
        it('shows objects, settings, rooms and the expected history without changing anything', async () => {
            const { a, h, runner } = adapterChange();
            const before = JSON.stringify({ objects: a.objects, data: h.data, states: a.states });

            const check = await runner.check({ ...takeOver(ALIAS), drafts: aliasDrafts() });

            expect(check.ok, JSON.stringify(check.errors)).to.equal(true);
            expect(check.historyAlive).to.equal(true);
            expect(check.objects).to.deep.equal([
                { id: FOLDER, action: 'create' },
                { id: ALIAS, action: 'create' },
            ]);
            const s = check.settings[0];
            expect(s.plan.targetCustom['history.0']).to.include({ enabled: true, aliasId: '' });
            expect(s.plan.sourceCustom['history.0']).to.deep.equal({ enabled: false });
            expect(s.plan.targetCommon.smartName).to.deep.equal({ de: 'Temperatur' });
            expect(s.enumChanges).to.deep.equal([{ enumId: ROOM, members: [OLD, ALIAS] }]);
            expect(check.history[0].sources[0].range?.count).to.equal(48);
            expect(check.history[0].estimate).to.equal(48);
            expect(check.history[0].targetRange).to.equal(undefined);

            expect(JSON.stringify({ objects: a.objects, data: h.data, states: a.states })).to.equal(before);
            expect(a.fileNames('')).to.deep.equal([]);
        });

        it('finds the errors that block "Schreiben"', async () => {
            const { a, runner } = adapterChange();
            a.add({ 'alias.0.Existing': { type: 'channel', common: { name: 'x' } } });
            const check = await runner.check({
                drafts: [
                    { id: 'alias.0.Existing', type: 'state', common: { name: 'x' }, native: {} },
                    { id: 'alias.0.Neu', type: 'state', common: { name: 'x' }, native: {} },
                    { id: 'alias.0.Neu', type: 'state', common: { name: 'x' }, native: {} },
                    { id: 'hm-rpc.0.Neu', type: 'state', common: { name: 'x' }, native: {} },
                ],
                mappings: [
                    { sourceId: 'hm-rpc.0.gibtsnicht', targetId: NEW },
                    { sourceId: OLD, targetId: 'zigbee.0.gibtsnicht' },
                ],
                aliases: [
                    { targetId: NEW, alias: { id: OLD } },
                    { targetId: 'alias.0.gibtsnicht', alias: { id: OLD } },
                ],
                tasks: [
                    { target: NEW, sources: [{ id: OLD }, { id: OLD }], overlap: { type: 'all' } },
                    { target: NEW, sources: [{ id: OLD }], overlap: { type: 'all' } },
                ],
            });
            const found = check.errors.map(e => `${e.code}:${e.id ?? ''}`);
            expect(check.ok).to.equal(false);
            expect(found).to.include.members([
                'draftTypeConflict:alias.0.Existing',
                'draftDuplicate:alias.0.Neu',
                'basePathNotAlias:hm-rpc.0.Neu',
                `sourceMissing:${NEW}`,
                'targetMissing:zigbee.0.gibtsnicht',
                `aliasNotAlias:${NEW}`,
                'aliasTargetMissing:alias.0.gibtsnicht',
                `taskSourceTwice:${NEW}`,
                `taskTargetTwice:${NEW}`,
            ]);
            expect(check.warnings.map(w => `${w.code}:${w.id}`)).to.include('draftNoSource:alias.0.Neu');
        });

        it('invalid IDs and formulas are rejected before anything is read', async () => {
            const { runner } = adapterChange();
            const check = await runner.check({
                mappings: [{ sourceId: 'hm-rpc.0.*', targetId: NEW }],
                tasks: [
                    {
                        target: NEW,
                        sources: [{ id: OLD, converter: { type: 'expression', read: 'process.exit()' } }],
                        overlap: { type: 'all' },
                    },
                ],
                dbNames: [
                    { id: OLD, instance: 'javascript.0', to: '' },
                    { id: OLD, instance: 'history.0', to: '../etc' },
                ],
            });
            expect(check.ok).to.equal(false);
            expect(check.errors.map(e => e.code)).to.have.members([
                'invalidId',
                'invalidExpression',
                'dbNameInstance',
                'invalidId',
            ]);
            // nothing else was looked at
            expect(check.settings).to.deep.equal([]);
            expect(check.history).to.deep.equal([]);
        });

        it('warns about double logging when the source keeps logging', async () => {
            const { runner } = adapterChange();
            const check = await runner.check(takeOver(NEW, 'keep'));
            expect(check.ok).to.equal(true);
            expect(check.warnings).to.deep.include({ code: 'doubleLogging', args: { key: 'history.0' }, id: NEW });
        });

        it('settings of a disabled or missing instance: warned, or skipped when not wanted', async () => {
            const { a, runner } = world({ copyUninstalledSettings: false });
            a.add({
                ...instances([], ['sql.0']),
                [OLD]: state({ custom: { 'sql.0': { enabled: true }, 'influxdb.0': { enabled: true } } }),
                [NEW]: state(),
            });
            const check = await runner.check({ mappings: [{ sourceId: OLD, targetId: NEW }] });
            // without sourceMode the source keeps its settings (D-17) - so it logs twice
            expect(check.warnings.map(w => w.code)).to.have.members([
                'instanceDisabled',
                'instanceMissingSkipped',
                'doubleLogging',
            ]);
            expect(Object.keys(check.settings[0].plan.targetCustom)).to.deep.equal(['sql.0']);
        });

        it('history adapter stopped: no history can be copied', async () => {
            const { h, runner } = adapterChange();
            h.alive = false;
            const check = await runner.check(takeOver(NEW));
            expect(check.errors).to.deep.include({ code: 'historyNotRunning', args: { instance: 'history.0' } });
        });

        it('retention of the target would delete the copied values (HM-11)', async () => {
            const { a, h, runner } = adapterChange();
            const plan = takeOver(NEW);
            plan.mappings![0].options!.overrides = { 'history.0': { retention: 86400 } };
            const result = await runner.write(plan);
            expect(result.runId).to.equal(undefined);
            expect(result.check.errors).to.deep.include({ code: 'retentionDeletes', id: NEW, args: { days: 1 } });
            // "Schreiben" with errors writes nothing
            expect(h.values(NEW)).to.deep.equal([]);
            expect(a.custom(NEW)).to.deep.equal({});
            expect(a.fileNames('runs')).to.deep.equal([]);
        });
    });

    // ------------------------------------------------------------------ Umziehen
    describe('Adapterwechsel direkt (ohne Alias)', () => {
        it('copies history, settings, smartName and room to the new adapter and switches the old one off', async () => {
            const { a, h, runner } = adapterChange();
            const { runId } = await write(runner, takeOver(NEW));
            const run = runOf(a, runId!);

            expect(run.status).to.equal('done');
            expect(run.phase).to.equal('finished');
            expect(h.values(NEW).map(e => e.val)).to.deep.equal(h.values(OLD).map(e => e.val));
            expect(tsOf(h.values(NEW))).to.deep.equal(tsOf(h.values(OLD)));
            expect(h.values(OLD)).to.have.length(48);

            expect(a.custom(NEW)['history.0']).to.include({ enabled: true, aliasId: '', changesOnly: true });
            expect(a.custom(OLD)['history.0']).to.include({ enabled: false, changesOnly: true });
            expect((a.obj(NEW)!.common as { smartName?: unknown }).smartName).to.deep.equal({ de: 'Temperatur' });
            expect((a.obj(ROOM)!.common as ioBroker.EnumCommon).members).to.deep.equal([OLD, NEW]);

            expect(codes(run)).to.include.members(['logStart', 'logTask', 'logSettings', 'logDone']);
            expect(run.results[0].stats).to.include({ read: 48, written: 48, skippedExisting: 0 });
            expect(a.own('run.status')).to.equal('done');
            expect(a.own('run.progress')).to.equal(100);
            // the state before the run is kept for the rollback
            expect(Object.keys(a.json<Record<string, unknown>>(`backups/${runId}.json`)!)).to.have.members([
                OLD,
                NEW,
                ROOM,
            ]);
        });

        it('"entfernen": the settings and the room membership leave the old adapter', async () => {
            const { a, runner } = adapterChange();
            await write(runner, takeOver(NEW, 'remove'));
            expect(a.custom(OLD)).to.deep.equal({});
            expect(a.custom(NEW)['history.0'].enabled).to.equal(true);
            expect((a.obj(ROOM)!.common as ioBroker.EnumCommon).members).to.deep.equal([NEW]);
        });

        it('"Schreiben" twice is harmless: no value twice, the new adapter keeps logging', async () => {
            const { a, h, runner } = adapterChange();
            await write(runner, takeOver(NEW));
            await nextMs();
            const { runId } = await write(runner, takeOver(NEW));
            const run = runOf(a, runId!);
            expect(run.status).to.equal('done');
            expect(run.results[0].stats).to.include({ written: 0, skippedExisting: 48 });
            expect(h.values(NEW)).to.have.length(48);
            expect(a.custom(NEW)['history.0'].enabled).to.equal(true);
            expect(a.custom(OLD)['history.0'].enabled).to.equal(false);
        });

        it('values the new adapter logged itself are neither doubled nor overwritten', async () => {
            const { a, h, runner } = adapterChange();
            // the new adapter logged the last 24 hours itself, other values at the same time
            const own = hourly(24, 2, 500);
            h.seed(NEW, own);
            const { runId } = await write(runner, takeOver(NEW));
            expect(runOf(a, runId!).results[0].stats).to.include({ written: 24, skippedExisting: 24 });
            expect(h.values(NEW)).to.have.length(48);
            expect(
                h
                    .values(NEW)
                    .slice(24)
                    .map(e => e.val),
            ).to.deep.equal(own.map(e => e.val));
        });

        it('catches up what the old adapter logged while the run was copying (HM-10)', async () => {
            const { a, h, runner } = adapterChange();
            const live = Date.now() - 1000;
            let once = false;
            h.onStore = id => {
                if (id === NEW && !once) {
                    once = true;
                    h.log(OLD, 99, live);
                }
            };
            const { runId } = await write(runner, takeOver(NEW));
            const run = runOf(a, runId!);
            expect(tsOf(h.values(NEW))).to.include(live);
            expect(h.values(NEW)).to.have.length(49);
            expect(codes(run)).to.include('logCatchUp');
            expect(run.results[0].stats.written).to.equal(49);
            expect(run.results[0].written!.end).to.equal(live);
        });

        it('two old sources into one target: the history of the second one is switched off too', async () => {
            const { a, runner } = adapterChange();
            const OTHER = 'hm-rpc.0.ABC123.2.TEMPERATURE';
            a.add({ [OTHER]: state({ custom: { ...HISTORY_ON, 'lovelace.0': { enabled: true, entity: 'sensor' } } }) });
            const plan = takeOver(NEW);
            plan.mappings![0].disableHistoryAt = [OTHER];
            await write(runner, plan);
            expect(a.custom(OTHER)['history.0'].enabled).to.equal(false);
            // other adapters at the second source are not touched
            expect(a.custom(OTHER)['lovelace.0']).to.deep.equal({ enabled: true, entity: 'sensor' });
        });

        it('lovelace: the entity moves to the new adapter before the target gets it', async () => {
            const { a, runner } = adapterChange();
            a.objects[OLD].common.custom!['lovelace.0'] = { enabled: true, entity: 'sensor', name: 'Temperatur' };
            await a.setForeignStateAsync('system.adapter.lovelace.0.alive', { val: true, ack: true });
            // lovelace handled the changes after the first wait
            a.onDelay = () => {
                a.states['lovelace.0.info.entitiesUpdated'] = { val: true, ts: Date.now() + 1 } as ioBroker.State;
            };
            await write(runner, takeOver(NEW));

            expect(a.custom(OLD)['lovelace.0']).to.equal(undefined);
            expect(a.custom(NEW)['lovelace.0']).to.include({ entity: 'sensor', name: 'Temperatur' });
            const order = a.writes.filter(w => w.kind === 'extend').map(w => w.id);
            // 1. lovelace leaves the source, 2. the target, 3. the history of the source is switched off
            expect(order.indexOf(OLD)).to.be.lessThan(order.indexOf(NEW));
            expect(order.lastIndexOf(OLD)).to.be.greaterThan(order.indexOf(NEW));
            expect(a.logs.filter(l => l.level === 'warn')).to.deep.equal([]);
        });

        it('lovelace does not report: the run goes on with a warning', async () => {
            const { a, runner } = adapterChange();
            a.objects[OLD].common.custom!['lovelace.0'] = { enabled: true, entity: 'sensor' };
            await a.setForeignStateAsync('system.adapter.lovelace.0.alive', { val: true, ack: true });
            const { runId } = await write(runner, takeOver(NEW));
            expect(runOf(a, runId!).status).to.equal('done');
            expect(a.logs.some(l => l.level === 'warn' && /lovelace\.0 did not report/.test(l.text))).to.equal(true);
        });
    });

    describe('Auf Alias umstellen', () => {
        it('creates the alias, copies the history and moves settings and room to it', async () => {
            const { a, h, runner } = adapterChange();
            const { runId } = await write(runner, { ...takeOver(ALIAS), drafts: aliasDrafts() });
            const run = runOf(a, runId!);

            expect(run.createdIds).to.deep.equal([FOLDER, ALIAS]);
            const alias = a.obj(ALIAS)!;
            expect((alias.common as ioBroker.StateCommon).alias).to.deep.equal({ id: OLD });
            expect(alias.native).to.deep.equal({ migrator: { createdBy: 'objectmigrator.2', runId } });
            expect(a.obj(FOLDER)!.type).to.equal('channel');
            expect(h.values(ALIAS)).to.have.length(48);
            expect(a.custom(ALIAS)['history.0'].enabled).to.equal(true);
            expect((a.obj(ROOM)!.common as ioBroker.EnumCommon).members).to.deep.equal([OLD, ALIAS]);
        });

        it('an existing alias is not created again', async () => {
            const { a, runner } = adapterChange();
            a.add({ [FOLDER]: { type: 'channel', common: { name: 'schon da' } } });
            const { runId, check } = await write(runner, { drafts: aliasDrafts() });
            expect(check.objects[0]).to.deep.equal({ id: FOLDER, action: 'exists' });
            expect(runOf(a, runId!).createdIds).to.deep.equal([ALIAS]);
            expect(a.obj(FOLDER)!.common.name).to.equal('schon da');
        });

        it('an alias without a source is allowed (linked later)', async () => {
            const { a, runner } = world();
            const draft = {
                id: 'alias.0.Leer',
                type: 'state' as const,
                common: { name: 'leer', type: 'number' },
                native: {},
            };
            const { runId, check } = await write(runner, { drafts: [draft] });
            expect(check.warnings).to.deep.include({ code: 'draftNoSource', id: 'alias.0.Leer' });
            expect(runOf(a, runId!).status).to.equal('done');
            expect(a.obj('alias.0.Leer')).to.not.equal(undefined);
        });

        it('new settings for a target without a source (SO-08)', async () => {
            const { a, runner } = adapterChange();
            await write(runner, {
                mappings: [
                    { targetId: NEW, options: { overrides: { 'history.0': { enabled: true, changesOnly: false } } } },
                ],
            });
            expect(a.custom(NEW)['history.0']).to.deep.equal({ enabled: true, changesOnly: false });
            expect(a.custom(OLD)['history.0'].enabled).to.equal(true);
        });
    });

    describe('Alias auf die neue Quelle umhängen', () => {
        const oldAlias = { id: OLD, read: 'val / 10', write: 'val * 10' };

        it('replaces the whole definition - the old formulas do not stay', async () => {
            const { a, runner } = adapterChange();
            a.add({ [ALIAS]: state({ alias: oldAlias, custom: HISTORY_ON }) });
            const { runId, check } = await write(runner, { aliases: [{ targetId: ALIAS, alias: { id: NEW } }] });
            expect(check.aliases).to.deep.equal([{ targetId: ALIAS, from: oldAlias, to: { id: NEW } }]);
            expect((a.obj(ALIAS)!.common as ioBroker.StateCommon).alias).to.deep.equal({ id: NEW });
            // the settings of the alias stay
            expect(a.custom(ALIAS)['history.0'].enabled).to.equal(true);
            expect(codes(runOf(a, runId!))).to.include('logAliases');
        });

        it('separate sources for reading and writing, with a conversion', async () => {
            const { a, runner } = adapterChange();
            a.add({ [ALIAS]: state({ alias: oldAlias }) });
            const alias = {
                id: { read: NEW, write: 'zigbee.0.00158d0001a2b3c4.setpoint' },
                read: 'val * 2',
                write: 'val / 2',
            };
            await write(runner, { aliases: [{ targetId: ALIAS, alias }] });
            expect((a.obj(ALIAS)!.common as ioBroker.StateCommon).alias).to.deep.equal(alias);
        });

        it('the rollback brings the old source and formulas back', async () => {
            const { a, runner } = adapterChange();
            a.add({ [ALIAS]: state({ alias: oldAlias }) });
            const { runId } = await write(runner, { aliases: [{ targetId: ALIAS, alias: { id: NEW } }] });
            await runner.rollback(runId!);
            expect((a.obj(ALIAS)!.common as ioBroker.StateCommon).alias).to.deep.equal(oldAlias);
        });
    });

    describe('Umrechnung', () => {
        it('a factor converts the history like the live value (215 → 21.5)', async () => {
            const { a, h, runner } = world();
            a.add({ [OLD]: state(), [NEW]: state() });
            h.seed(OLD, [
                { ts: Date.now() - 3 * DAY, val: 215 },
                { ts: Date.now() - 3 * DAY + HOUR, val: 220 },
            ]);
            await write(runner, {
                tasks: [
                    {
                        target: NEW,
                        sources: [{ id: OLD, converter: { type: 'linear', factor: 0.1, offset: 0 } }],
                        overlap: { type: 'all' },
                    },
                ],
            });
            expect(h.values(NEW).map(e => e.val)).to.deep.equal([21.5, 22]);
        });

        it('the alias formula converts the history (number → text)', async () => {
            const { a, h, runner } = world();
            a.add({ [OLD]: state(), [NEW]: state({ type: 'string' }) });
            h.seed(OLD, [
                { ts: Date.now() - 3 * DAY, val: 18 },
                { ts: Date.now() - 3 * DAY + HOUR, val: 23 },
            ]);
            await write(runner, {
                tasks: [
                    {
                        target: NEW,
                        sources: [{ id: OLD, converter: { type: 'expression', read: "val > 20 ? 'warm' : 'kalt'" } }],
                        overlap: { type: 'all' },
                    },
                ],
            });
            expect(h.values(NEW).map(e => e.val)).to.deep.equal(['kalt', 'warm']);
        });

        it('invert for a contact that changed its logic', async () => {
            const { a, h, runner } = world();
            a.add({ [OLD]: state({ type: 'boolean' }), [NEW]: state({ type: 'boolean' }) });
            h.seed(OLD, [
                { ts: Date.now() - 3 * DAY, val: true },
                { ts: Date.now() - 3 * DAY + HOUR, val: false },
            ]);
            await write(runner, {
                tasks: [
                    { target: NEW, sources: [{ id: OLD, converter: { type: 'invert' } }], overlap: { type: 'all' } },
                ],
            });
            expect(h.values(NEW).map(e => e.val)).to.deep.equal([false, true]);
        });
    });

    describe('several sources into one target', () => {
        it('"Wechsel": the old adapter up to the first value of the new one, then the new one', async () => {
            const { a, h, runner } = world();
            const SECOND = 'zigbee.0.old.temperature';
            a.add({ [OLD]: state(), [SECOND]: state(), [ALIAS]: state({ alias: { id: SECOND } }) });
            const old = hourly(120, 5, 1);
            const second = hourly(96, 2, 1000);
            h.seed(OLD, old).seed(SECOND, second);
            const { runId } = await write(runner, {
                tasks: [{ target: ALIAS, sources: [{ id: OLD }, { id: SECOND }], overlap: { type: 'switch' } }],
            });
            const values = h.values(ALIAS);
            const switchAt = second[0].ts;
            expect(values.filter(e => e.ts < switchAt).every(e => (e.val as number) < 1000)).to.equal(true);
            expect(values.filter(e => e.ts >= switchAt).every(e => (e.val as number) >= 1000)).to.equal(true);
            expect(values).to.have.length(old.filter(e => e.ts < switchAt).length + second.length);
            expect(runOf(a, runId!).results[0].stats.skippedOverlap).to.be.greaterThan(0);
        });

        it('values excluded in the preview are not copied (FR-96)', async () => {
            const { a, h, runner } = world();
            a.add({ [OLD]: state(), [NEW]: state() });
            const old = hourly(5, 3);
            h.seed(OLD, old);
            await write(runner, {
                tasks: [
                    {
                        target: NEW,
                        sources: [{ id: OLD }],
                        overlap: { type: 'all' },
                        excluded: [`${OLD}|${old[2].ts}`],
                    },
                ],
            });
            expect(tsOf(h.values(NEW))).to.deep.equal(tsOf(old).filter(ts => ts !== old[2].ts));
        });

        it('only a part of the period is copied (FR-45)', async () => {
            const { a, h, runner } = world();
            a.add({ [OLD]: state(), [NEW]: state() });
            const old = hourly(10, 3);
            h.seed(OLD, old);
            await write(runner, {
                tasks: [
                    {
                        target: NEW,
                        sources: [{ id: OLD }],
                        overlap: { type: 'all' },
                        range: { start: old[4].ts, end: old[6].ts },
                    },
                ],
            });
            expect(tsOf(h.values(NEW))).to.deep.equal([old[4].ts, old[5].ts, old[6].ts]);
        });
    });

    // ------------------------------------------------------------------ Ändern und aufräumen
    describe('ID umbenennen', () => {
        const FROM = '0_userdata.0.Beispiel.Alt';
        const TO = '0_userdata.0.Beispiel.Neu';
        const USER = 'alias.0.Wohnzimmer.Temp';

        function renameWorld(): ReturnType<typeof world> & { plan: MigrationPlan; old: HistoryEntry[] } {
            const w = world();
            w.a.add({
                [FROM]: { type: 'channel', common: { name: 'Alt' } },
                [`${FROM}.temp`]: state({ name: 'Temperatur', custom: HISTORY_ON }),
                [`${FROM}.mode`]: state({ name: 'Modus', type: 'string' }),
                [USER]: state({ alias: { id: `${FROM}.temp`, read: 'val' } }),
                [ROOM]: { type: 'enum', common: { name: 'Wohnzimmer', members: [`${FROM}.temp`, 'other.0.x'] } },
            });
            w.a.states[`${FROM}.temp`] = { val: 21.5, ack: true, ts: Date.now() - HOUR, q: 0 } as ioBroker.State;
            w.a.states[`${FROM}.mode`] = { val: 'auto', ack: true, ts: Date.now() - HOUR, q: 0 } as ioBroker.State;
            const old = hourly(24, 2);
            w.h.seed(`${FROM}.temp`, old);
            const below = Object.fromEntries(
                Object.entries(w.a.objects).filter(([id]) => id === FROM || id.startsWith(`${FROM}.`)),
            );
            const users = Object.fromEntries(Object.entries(w.a.objects).filter(([id]) => /^(alias|enum)\./.test(id)));
            const preview = buildRenamePlan(
                { from: FROM, to: TO, deleteOld: true, deleteOldHistory: true },
                below,
                users,
                'history.0',
            );
            expect(preview.errors).to.deep.equal([]);
            expect(preview.aliases).to.deep.equal([USER]);
            expect(preview.enums).to.deep.equal([ROOM]);
            return { ...w, plan: preview.plan!, old };
        }

        it('new objects with values and history; aliases and rooms point to them; the old ones are gone', async () => {
            const { a, h, runner, plan, old } = renameWorld();
            const { runId, check } = await write(runner, plan);
            expect(check.ok, JSON.stringify(check.errors)).to.equal(true);
            const run = runOf(a, runId!);
            expect(run.status).to.equal('done');

            expect(run.createdIds).to.have.members([TO, `${TO}.temp`, `${TO}.mode`]);
            expect(a.obj(`${TO}.temp`)!.common.name).to.equal('Temperatur');
            expect(a.states[`${TO}.temp`]).to.include({ val: 21.5, ack: true });
            expect(a.states[`${TO}.mode`].val).to.equal('auto');
            expect(tsOf(h.values(`${TO}.temp`))).to.deep.equal(tsOf(old));
            // the new object logs like the old one
            expect(a.custom(`${TO}.temp`)['history.0'].enabled).to.equal(true);

            expect((a.obj(USER)!.common as ioBroker.StateCommon).alias).to.deep.equal({
                id: `${TO}.temp`,
                read: 'val',
            });
            expect((a.obj(ROOM)!.common as ioBroker.EnumCommon).members).to.deep.equal([`${TO}.temp`, 'other.0.x']);

            expect(a.obj(FROM)).to.equal(undefined);
            expect(a.obj(`${FROM}.temp`)).to.equal(undefined);
            expect(h.raw(`${FROM}.temp`)).to.deep.equal([]);
            const backups = a.fileNames('history-backups/');
            expect(backups).to.have.length(1);
            expect(backups[0]).to.match(/-umbenennen\/0_userdata\.0\.Beispiel\.Alt\.temp\.json$/);

            const renamed = run.log!.find(l => l.msg.code === 'logRenamed')!.msg.args;
            expect(renamed).to.include({ values: 2, aliases: 1, enums: 1 });
        });

        it('the old objects are kept: the rooms get the new ID in addition', async () => {
            const { a, runner, plan } = renameWorld();
            delete plan.deletes;
            plan.renames![0].deleteHistory = [];
            await write(runner, plan);
            expect(a.obj(`${FROM}.temp`)).to.not.equal(undefined);
            // the new ID right after the old one
            expect((a.obj(ROOM)!.common as ioBroker.EnumCommon).members).to.deep.equal([
                `${FROM}.temp`,
                `${TO}.temp`,
                'other.0.x',
            ]);
        });

        it('rollback brings the old objects, the alias and the room back; the history comes from the backup', async () => {
            const { a, h, runner, plan, old } = renameWorld();
            const objectsBefore = structuredClone(a.objects);
            const { runId } = await write(runner, plan);

            const preview = await runner.rollbackPlan(runId!);
            expect(preview.delete).to.have.members([TO, `${TO}.temp`, `${TO}.mode`]);
            expect(preview.restore).to.include.members([FROM, `${FROM}.temp`, USER, ROOM]);
            await runner.rollback(runId!);

            for (const id of [FROM, `${FROM}.temp`, `${FROM}.mode`, USER, ROOM]) {
                expect(a.obj(id), id).to.deep.equal(objectsBefore[id]);
            }
            expect(a.obj(TO)).to.equal(undefined);
            expect(h.values(`${TO}.temp`)).to.deep.equal([]);
            // the history of the old ID was deleted with a backup - "Sicherungen" restores it
            expect(h.raw(`${FROM}.temp`)).to.deep.equal([]);
            const files = a.fileNames('history-backups/');
            await restoreHistory(
                h,
                { write: () => Promise.resolve(), read: <T>(p: string) => Promise.resolve(a.json<T>(p)) },
                files,
            );
            expect(tsOf(h.values(`${FROM}.temp`))).to.deep.equal(tsOf(old));
        });

        it('a rename may target 0_userdata, but deleteHistory must stay below the old ID', async () => {
            const { runner, plan } = renameWorld();
            plan.renames![0].deleteHistory = ['0_userdata.0.anderes'];
            const check = await runner.check(plan);
            expect(check.errors).to.deep.equal([{ code: 'invalidId', args: { value: '0_userdata.0.anderes' } }]);
        });
    });

    describe('DB-Name ändern', () => {
        const ID = 'hm-rpc.0.ABC123.1.HUMIDITY';
        const NAME = 'Wohnzimmer_Feuchte';

        it('from a DB name back to the object ID: switch first, then move the values', async () => {
            const { a, h, runner } = world();
            a.add({ [ID]: state({ custom: { 'history.0': { enabled: true, aliasId: NAME } } }) });
            h.seed(ID, hourly(24, 2));
            expect(h.raw(NAME)).to.have.length(24);

            const { runId, check } = await write(runner, {
                dbNames: [{ id: ID, instance: 'history.0', to: '', moveValues: true }],
            });
            expect(check.dbNames).to.deep.equal([
                { id: ID, instance: 'history.0', from: NAME, to: ID, move: true, range: check.dbNames![0].range },
            ]);
            expect(check.dbNames![0].range!.count).to.equal(24);

            expect(a.custom(ID)['history.0']).to.deep.equal({ enabled: true, aliasId: '' });
            expect(h.raw(ID)).to.have.length(24);
            // the values under the old name stay (04 §0.2)
            expect(h.raw(NAME)).to.have.length(24);
            const run = runOf(a, runId!);
            expect(run.dbNames![0]).to.include({ from: NAME, to: ID });
            expect(run.dbNames![0].moved!.stats.written).to.equal(24);
        });

        it('from the object ID to a DB name: copy first, then switch - nothing is lost', async () => {
            const { a, h, runner } = world();
            a.add({ [ID]: state({ custom: { 'history.0': { enabled: true, aliasId: '' } } }) });
            h.seed(ID, hourly(24, 2));
            const { runId } = await write(runner, {
                dbNames: [{ id: ID, instance: 'history.0', to: NAME, moveValues: true }],
            });
            expect(a.custom(ID)['history.0'].aliasId).to.equal(NAME);
            expect(h.raw(NAME)).to.have.length(24);
            expect(h.values(ID)).to.have.length(24);
            expect(h.raw(ID)).to.have.length(24);
            expect(runOf(a, runId!).dbNames![0].moved!.stats.written).to.equal(24);
        });

        it('rollback: the moved values go, the old name is used again', async () => {
            const { a, h, runner } = world();
            a.add({ [ID]: state({ custom: { 'history.0': { enabled: true, aliasId: NAME } } }) });
            h.seed(ID, hourly(24, 2));
            const { runId } = await write(runner, {
                dbNames: [{ id: ID, instance: 'history.0', to: '', moveValues: true }],
            });
            const preview = await runner.rollbackPlan(runId!);
            // the deletion has to happen while the object ID is not redirected
            expect(preview.removeHistory).to.have.length(1);
            expect(preview.removeHistory[0]).to.include({ target: ID, beforeRestore: true, written: 24 });
            await runner.rollback(runId!);
            expect(a.custom(ID)['history.0'].aliasId).to.equal(NAME);
            expect(h.raw(ID)).to.deep.equal([]);
            expect(h.values(ID)).to.have.length(24);
        });

        it('rollback of a new DB name removes the values there - also what was logged since', async () => {
            const { a, h, runner } = world();
            a.add({ [ID]: state({ custom: { 'history.0': { enabled: true, aliasId: '' } } }) });
            h.seed(ID, hourly(24, 2));
            const { runId } = await write(runner, {
                dbNames: [{ id: ID, instance: 'history.0', to: NAME, moveValues: true }],
            });
            h.log(ID, 55);
            expect(h.raw(NAME)).to.have.length(25);
            const preview = await runner.rollbackPlan(runId!);
            expect(preview.removeHistory[0]).to.include({ target: NAME, untilNow: true });
            await runner.rollback(runId!);
            expect(a.custom(ID)['history.0'].aliasId).to.equal('');
            expect(h.raw(NAME)).to.deep.equal([]);
            expect(h.values(ID)).to.have.length(24);
        });

        it('without moving only the setting changes; hints for other instances and unchanged names', async () => {
            const { a, h, runner } = world();
            a.add({
                ...instances(['sql.0']),
                [ID]: state({ custom: { 'history.0': { enabled: true, aliasId: '' }, 'sql.0': { enabled: true } } }),
                [OLD]: state(),
            });
            h.seed(ID, hourly(5, 2));
            const { check } = await write(runner, {
                dbNames: [
                    { id: ID, instance: 'history.0', to: NAME },
                    { id: ID, instance: 'sql.0', to: 'Feuchte', moveValues: true },
                    { id: ID, instance: 'history.0', to: NAME },
                ],
            });
            expect(check.warnings.map(w => w.code)).to.include('dbNameNoMove');
            expect(a.custom(ID)['history.0'].aliasId).to.equal(NAME);
            expect(a.custom(ID)['sql.0'].aliasId).to.equal('Feuchte');
            expect(h.raw(NAME)).to.deep.equal([]);

            const again = await runner.check({
                dbNames: [
                    { id: ID, instance: 'history.0', to: NAME },
                    { id: OLD, instance: 'history.0', to: 'x' },
                ],
            });
            expect(again.warnings).to.deep.include({ code: 'dbNameUnchanged', id: ID, args: { name: NAME } });
            expect(again.errors).to.deep.include({
                code: 'dbNameNoSettings',
                id: OLD,
                args: { instance: 'history.0' },
            });
        });
    });

    describe('Objekte löschen', () => {
        const NODE = 'alias.0.Alt';
        const objects = {
            [NODE]: { type: 'channel', common: { name: 'Alt' } },
            [`${NODE}.a`]: state({ alias: { id: OLD } }),
            [`${NODE}.sub`]: { type: 'folder', common: { name: 'sub' } },
            [`${NODE}.sub.b`]: state({ custom: HISTORY_ON }),
            'alias.0.Altbau.x': state(),
        };

        it('deletes the object with everything below it, the deepest first', async () => {
            const { a, runner } = world();
            a.add(objects);
            const { check, runId } = await write(runner, { deletes: [NODE] });
            expect(check.objects.map(o => o.id)).to.have.members([NODE, `${NODE}.a`, `${NODE}.sub`, `${NODE}.sub.b`]);
            expect(check.objects.every(o => o.action === 'delete')).to.equal(true);
            const deleted = a.writes.filter(w => w.kind === 'del').map(w => w.id);
            expect(deleted[0]).to.equal(`${NODE}.sub.b`);
            expect(deleted.at(-1)).to.equal(NODE);
            expect(Object.keys(a.objects).filter(id => id.startsWith('alias.'))).to.deep.equal(['alias.0.Altbau.x']);
            expect(codes(runOf(a, runId!))).to.include('logObjectsDeleted');
        });

        it('rollback brings everything back unchanged', async () => {
            const { a, runner } = world();
            a.add(objects);
            const before = structuredClone(a.objects);
            const { runId } = await write(runner, { deletes: [NODE] });
            await runner.rollback(runId!);
            expect(a.objects).to.deep.equal(before);
        });
    });

    // ------------------------------------------------------------------ Sicherheit
    describe('Verlauf und Rücknahme', () => {
        it('a new alias: rollback deletes it with its whole history - also what it logged afterwards', async () => {
            const { a, h, runner } = adapterChange();
            const objectsBefore = structuredClone(a.objects);
            const { runId } = await write(runner, { ...takeOver(ALIAS), drafts: aliasDrafts() });
            h.log(ALIAS, 21);

            const preview = await runner.rollbackPlan(runId!);
            expect(preview.delete).to.deep.equal([ALIAS, FOLDER]);
            expect(preview.restore).to.have.members([OLD, ROOM]);
            expect(preview.noBackup).to.equal(false);
            await runner.rollback(runId!);

            expect(a.obj(ALIAS)).to.equal(undefined);
            expect(a.obj(FOLDER)).to.equal(undefined);
            expect(h.values(ALIAS)).to.deep.equal([]);
            expect(a.objects).to.deep.equal(objectsBefore);
            expect(h.values(OLD)).to.have.length(48);
            const run = runOf(a, runId!);
            expect(run.status).to.equal('rolledBack');
            expect(run.rolledBackAt).to.be.a('number');
            expect(codes(run)).to.include('logRolledBack');
        });

        it('an existing target without history: settings removed, values removed up to now', async () => {
            const { a, h, runner } = adapterChange();
            const { runId } = await write(runner, takeOver(NEW));
            // the new adapter logs with the settings of the run
            const liveTs = Date.now();
            h.log(NEW, 22.5, liveTs);
            const preview = await runner.rollbackPlan(runId!);
            expect(preview.removeHistory).to.have.length(1);
            expect(preview.removeHistory[0]).to.include({ target: NEW, untilNow: true, written: 48 });
            // the preview names the period up to now, not only what the run wrote
            expect(preview.removeHistory[0].end).to.be.at.least(liveTs);
            await runner.rollback(runId!);
            expect(h.values(NEW)).to.deep.equal([]);
            // custom settings added by the run are removed - the js-controller would keep them otherwise
            expect(a.custom(NEW)).to.deep.equal({});
            expect(a.custom(OLD)['history.0'].enabled).to.equal(true);
            expect((a.obj(ROOM)!.common as ioBroker.EnumCommon).members).to.deep.equal([OLD]);
            expect((a.obj(NEW)!.common as { smartName?: unknown }).smartName).to.equal(undefined);
        });

        it('a target with own history: only the values of the run are removed', async () => {
            const { h, runner } = adapterChange();
            // the new adapter logged after the old one stopped
            const own = hourly(24, 1, 500);
            h.seed(NEW, own);
            const { runId } = await write(runner, takeOver(NEW));
            expect(h.values(NEW)).to.have.length(72);
            const preview = await runner.rollbackPlan(runId!);
            expect(preview.keepHistory).to.deep.equal([]);
            await runner.rollback(runId!);
            expect(h.values(NEW)).to.deep.equal(own);
        });

        it('values of the run between own values can not be told apart - they are kept and named', async () => {
            const { h, runner } = adapterChange();
            const old = h.values(OLD);
            // two own values inside the copied period
            h.seed(NEW, [
                { ...old[10], val: 500 },
                { ...old[40], val: 501 },
            ]);
            const { runId } = await write(runner, takeOver(NEW));
            const preview = await runner.rollbackPlan(runId!);
            expect(preview.keepHistory).to.deep.equal([NEW]);
            expect(preview.removeHistory.map(r => [r.start, r.end])).to.deep.equal([
                [old[0].ts, old[10].ts - 1],
                [old[40].ts + 1, old[47].ts],
            ]);
            await runner.rollback(runId!);
            expect(tsOf(h.values(NEW))).to.deep.equal(tsOf(old.slice(10, 41)));
            expect(h.values(NEW)[0].val).to.equal(500);
        });

        it('a rollback is done once; the run must be stopped first', async () => {
            const { a, h, runner } = adapterChange();
            let error: Error | undefined;
            h.onStore = () => {
                const id = runner.getCurrent()!.id;
                void runner.rollback(id).catch(e => (error = e as Error));
            };
            const { runId } = await write(runner, takeOver(NEW));
            expect(error?.message).to.equal('Cancel the run first');
            await runner.rollback(runId!);
            await expect(runner.rollback(runId!)).to.be.rejectedWith('rolled back already');
            await expect(runner.rollback('run-2020-01-01T00-00-00-000Z')).to.be.rejectedWith('not found');
            await expect(runner.rollback('../../etc/passwd')).to.be.rejectedWith('Invalid run ID');
            expect(runOf(a, runId!).status).to.equal('rolledBack');
        });

        it('without the backup of the objects only the history is removed', async () => {
            const { a, h, runner } = adapterChange();
            const { runId } = await write(runner, takeOver(NEW));
            delete a.files[`objectmigrator.2/backups/${runId}.json`];
            const preview = await runner.rollbackPlan(runId!);
            expect(preview.noBackup).to.equal(true);
            expect(preview.restore).to.deep.equal([]);
            await runner.rollback(runId!);
            expect(h.values(NEW)).to.deep.equal([]);
            expect(a.custom(NEW)['history.0'].enabled).to.equal(true);
        });

        it('"Verlauf" lists the runs, newest first, with their counts', async () => {
            const { a, runner } = adapterChange();
            const first = await write(runner, { ...takeOver(ALIAS), drafts: aliasDrafts() });
            await nextMs();
            const second = await write(runner, takeOver(NEW));
            a.files['objectmigrator.2/runs/notes.txt'] = 'x';
            const runs = await runner.listRuns();
            expect(runs.map(r => r.id)).to.deep.equal([second.runId, first.runId]);
            expect(runs[1]).to.include({
                status: 'done',
                created: 2,
                settings: 1,
                targets: 1,
                written: 48,
                skippedExisting: 0,
            });
            expect((await runner.loadRun(first.runId!))!.plan.drafts).to.have.length(2);
        });
    });

    describe('Stop, Abbruch, Fehler', () => {
        /** Daily values over 5 weeks - the run works week by week, so it can stop in between */
        function longHistory(): ReturnType<typeof world> {
            const w = world({ chunkSize: 2, chunkPauseMs: 1 });
            w.a.add({
                [OLD]: state({ custom: HISTORY_ON }),
                [ROOM]: { type: 'enum', common: { name: 'Wohnzimmer', members: [OLD] } },
            });
            w.h.seed(OLD, series(35, 2, DAY));
            return w;
        }

        it('"Stop" stops after the current chunk; "Schreiben" again continues without doubling values', async () => {
            const { a, h, runner } = longHistory();
            const plan = { ...takeOver(ALIAS), drafts: aliasDrafts() };
            a.onDelay = () => runner.cancel();
            const first = await write(runner, plan);
            let run = runOf(a, first.runId!);
            expect(run.status).to.equal('cancelled');
            expect(run.phase).to.equal('history');
            expect(codes(run)).to.include('logStopped');
            const copied = h.values(ALIAS).length;
            expect(copied).to.be.greaterThan(0).and.lessThan(35);
            // settings only after the history: the old adapter still logs, the alias does not yet
            expect(a.custom(ALIAS)).to.deep.equal({});
            expect(a.custom(OLD)['history.0'].enabled).to.equal(true);
            expect(a.own('run.status')).to.equal('cancelled');

            a.onDelay = undefined;
            await nextMs();
            const second = await write(runner, plan);
            run = runOf(a, second.runId!);
            expect(run.status).to.equal('done');
            expect(run.results[0].stats).to.include({ skippedExisting: copied, written: 35 - copied });
            expect(new Set(tsOf(h.values(ALIAS))).size).to.equal(35);
            expect(h.values(ALIAS)).to.have.length(35);
            expect(a.custom(ALIAS)['history.0'].enabled).to.equal(true);
        });

        it('"Abbruch" stops and rolls the run back by itself (HM-12)', async () => {
            const { a, h, runner } = longHistory();
            const objectsBefore = structuredClone(a.objects);
            a.onDelay = () => runner.abort();
            const { runId } = await write(runner, { ...takeOver(ALIAS), drafts: aliasDrafts() });
            const run = runOf(a, runId!);
            expect(run.status).to.equal('rolledBack');
            expect(codes(run)).to.include.members(['logAbort', 'logRolledBack']);
            expect(codes(run)).to.not.include('logStopped');
            expect(a.objects).to.deep.equal(objectsBefore);
            expect(h.values(ALIAS)).to.deep.equal([]);
            expect(h.values(OLD)).to.have.length(35);
        });

        it('an error ends the run as failed - nothing else is changed, the rollback cleans up', async () => {
            const { a, h, runner } = adapterChange();
            h.failStore = 'disk full';
            const { runId } = await write(runner, { ...takeOver(ALIAS), drafts: aliasDrafts() });
            const run = runOf(a, runId!);
            expect(run).to.include({ status: 'failed', error: 'disk full' });
            expect(codes(run)).to.include('logFailed');
            expect(a.custom(OLD)['history.0'].enabled).to.equal(true);
            expect(a.logs.some(l => l.level === 'error' && /disk full/.test(l.text))).to.equal(true);
            expect(a.obj(ALIAS)).to.not.equal(undefined);
            h.failStore = undefined;
            await runner.rollback(runId!);
            expect(a.obj(ALIAS)).to.equal(undefined);
        });

        it('only one run at a time', async () => {
            const { h, runner } = adapterChange();
            let error: Error | undefined;
            h.onStore = () => void runner.write(takeOver(NEW)).catch(e => (error = e as Error));
            await write(runner, takeOver(NEW));
            expect(error?.message).to.match(/is still active/);
        });

        it('unload stops the run; a restart marks an interrupted run as cancelled', async () => {
            const { a, h, runner } = longHistory();
            h.onStore = () => void runner.stop();
            const { runId } = await write(runner, { ...takeOver(ALIAS), drafts: aliasDrafts() });
            expect(runOf(a, runId!).status).to.equal('cancelled');

            await a.setStateAsync('run.status', 'running', true);
            await runner.init();
            expect(a.own('run.status')).to.equal('cancelled');
            expect(a.obj('objectmigrator.2.run.progress')!.common).to.include({ unit: '%', role: 'value' });
            expect(a.obj('objectmigrator.2')!.type).to.equal('meta');
        });
    });

    describe('Entwurf, Vorlagen', () => {
        it('a plan is stored with a version; a second tab can not overwrite it unnoticed', async () => {
            const { runner } = world();
            expect(await runner.savePlan('Mein Plan', { a: 1 })).to.deep.equal({ version: 1 });
            expect(await runner.savePlan('Mein Plan', { a: 2 }, 1)).to.deep.equal({ version: 2 });
            const conflict = await runner.savePlan('Mein Plan', { a: 3 }, 1);
            expect(conflict).to.include({ version: 2, conflict: true });
            expect((await runner.loadPlan('Mein Plan'))!.plan).to.deep.equal({ a: 2 });
            // without a base version the plan is overwritten
            expect(await runner.savePlan('Mein Plan', { a: 4 })).to.deep.equal({ version: 3 });
        });

        it('plan and template names can not leave their folder', async () => {
            const { a, runner } = world();
            await runner.savePlan('../../x', {});
            await runner.saveTemplate('a/b', { n: 1 });
            expect(a.fileNames('')).to.have.members(['plans/.._.._x.json', 'templates/a_b.json']);
        });

        it('templates: list, load, delete', async () => {
            const { runner } = world();
            expect(await runner.listTemplates()).to.deep.equal([]);
            await runner.saveTemplate('Heizung', { nodes: 2 });
            await runner.saveTemplate('Licht', { nodes: 1 });
            expect(await runner.listTemplates()).to.deep.equal(['Heizung', 'Licht']);
            expect(await runner.loadTemplate('Licht')).to.deep.equal({ nodes: 1 });
            await runner.deleteTemplate('Licht');
            expect(await runner.listTemplates()).to.deep.equal(['Heizung']);
        });
    });
});
