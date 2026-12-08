import { expect } from 'chai';
import { outsideBefore, withRemovedCustom } from './MigrationRunner';

const state = (custom?: Record<string, unknown>): ioBroker.Object =>
    ({ _id: 'a.0.x', type: 'state', common: { name: 'x', ...(custom ? { custom } : {}) }, native: {} }) as never;

describe('restore of the backup (rollback)', () => {
    it('removes settings the run added', () => {
        const res = withRemovedCustom(state(), state({ 'history.0': { enabled: true } }));
        expect((res.common as { custom?: unknown }).custom).to.deep.equal({ 'history.0': null });
    });
    it('keeps settings that were there before', () => {
        const before = state({ 'history.0': { enabled: true, retention: 0 } });
        const res = withRemovedCustom(before, state({ 'history.0': { enabled: true }, 'sql.0': { enabled: true } }));
        expect((res.common as { custom?: unknown }).custom).to.deep.equal({
            'history.0': { enabled: true, retention: 0 },
            'sql.0': null,
        });
    });
    it('returns the backup as it is without new settings', () => {
        const before = state({ 'history.0': { enabled: true } });
        expect(withRemovedCustom(before, state({ 'history.0': { enabled: false } }))).to.equal(before);
        expect(withRemovedCustom(before, null)).to.equal(before);
    });
});

describe('history of a target that had values before (rollback)', () => {
    it('removes only the parts before and after the old range', () => {
        expect(outsideBefore('x', { start: 0, end: 100 }, { start: 50, end: 80 }, 7)).to.deep.equal([
            { target: 'x', start: 0, end: 49, written: 7 },
            { target: 'x', start: 81, end: 100, written: 0 },
        ]);
    });
    it('nothing when the run wrote only inside the old range', () => {
        expect(outsideBefore('x', { start: 60, end: 70 }, { start: 50, end: 80 }, 3)).to.deep.equal([]);
    });
    it('the whole range when it is before the old values', () => {
        expect(outsideBefore('x', { start: 0, end: 40 }, { start: 50, end: 80 }, 3)).to.deep.equal([
            { target: 'x', start: 0, end: 40, written: 3 },
        ]);
    });
});
