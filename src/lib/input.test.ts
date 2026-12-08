import { expect } from 'chai';
import { backupDirOf, clampInt, idList, isBackupName, periodOf, stamp, thinRuleOf } from './input';

describe('input from the admin tab and the settings', () => {
    it('idList keeps valid object IDs only, at most 2000', () => {
        expect(idList(['a.0.b', 'kein', 'a.0.*', 'x.0.y', 42, null])).to.deep.equal(['a.0.b', 'x.0.y']);
        expect(idList('a.0.b')).to.deep.equal([]);
        expect(idList(undefined)).to.deep.equal([]);
        expect(idList(Array.from({ length: 2500 }, (_, i) => `a.0.s${i}`))).to.have.length(2000);
    });

    it('backupDirOf: one folder directly below history-backups', () => {
        expect(backupDirOf('history-backups/2026-12-07-10-00-00-loeschen')).to.equal(
            'history-backups/2026-12-07-10-00-00-loeschen',
        );
        for (const bad of [
            'history-backups/../runs',
            'history-backups/a/b',
            'history-backups',
            'runs/x',
            '/history-backups/x',
            'history-backups/..',
            42,
            undefined,
        ]) {
            expect(() => backupDirOf(bad), String(bad)).to.throw('Invalid backup folder');
        }
    });

    it('isBackupName: a JSON file name without path parts', () => {
        expect(isBackupName('hm-rpc.0.ABC.1.TEMPERATURE.json')).to.equal(true);
        expect(isBackupName('../x.json')).to.equal(false);
        expect(isBackupName('a/b.json')).to.equal(false);
        expect(isBackupName('.json')).to.equal(false);
        expect(isBackupName('.hidden.json')).to.equal(false);
        expect(isBackupName('x.txt')).to.equal(false);
    });

    it('stamp is usable in a folder name', () => {
        expect(stamp()).to.match(/^\d{4}-\d{2}-\d{2}-\d{2}-\d{2}-\d{2}$/);
    });

    it('periodOf: numbers only, open ends allowed', () => {
        expect(periodOf({ start: 1, end: 2 })).to.deep.equal({ start: 1, end: 2 });
        expect(periodOf({ start: '1' as unknown as number, end: Infinity })).to.deep.equal({
            start: undefined,
            end: undefined,
        });
        expect(periodOf(undefined)).to.deep.equal({ start: undefined, end: undefined });
    });

    it('thinRuleOf: only known fields with positive numbers, "avg" by default', () => {
        expect(
            thinRuleOf({
                round: 0.5,
                changesOnly: 1 as unknown as boolean,
                deadband: -1,
                intervalMs: NaN,
                keep: 'minmax',
            }),
        ).to.deep.equal({ round: 0.5, changesOnly: true, deadband: undefined, intervalMs: undefined, keep: 'minmax' });
        expect(thinRuleOf({ keep: 'evil' } as never)).to.deep.equal({
            round: undefined,
            changesOnly: false,
            deadband: undefined,
            intervalMs: undefined,
            keep: 'avg',
        });
        expect(thinRuleOf(undefined).keep).to.equal('avg');
    });

    it('clampInt: chunk size and pause of the settings', () => {
        expect(clampInt('2500', 1, 100_000, 5000)).to.equal(2500);
        expect(clampInt(0, 1, 100_000, 5000)).to.equal(1);
        expect(clampInt(1e9, 1, 100_000, 5000)).to.equal(100_000);
        expect(clampInt(12.6, 0, 60_000, 0)).to.equal(13);
        expect(clampInt('', 1, 100_000, 5000)).to.equal(5000);
        expect(clampInt(null, 1, 100_000, 5000)).to.equal(5000);
        expect(clampInt('abc', 1, 100_000, 5000)).to.equal(5000);
    });
});
