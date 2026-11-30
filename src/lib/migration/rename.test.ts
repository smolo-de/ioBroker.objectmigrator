import { expect } from 'chai';
import { buildRenamePlan, renameAliasId, renamedId } from './rename';

const obj = (id: string, type: string, common: Record<string, unknown> = {}): ioBroker.Object =>
    ({ _id: id, type, common: { name: id, ...common }, native: {} }) as unknown as ioBroker.Object;

describe('migration/rename', () => {
    it('maps the node and everything below it, nothing else', () => {
        expect(renamedId('alias.0.a', 'alias.0.a', 'alias.0.b')).to.equal('alias.0.b');
        expect(renamedId('alias.0.a.x', 'alias.0.a', 'alias.0.b')).to.equal('alias.0.b.x');
        expect(renamedId('alias.0.ab', 'alias.0.a', 'alias.0.b')).to.equal(undefined);
    });
    it('maps read/write alias IDs separately', () => {
        const map = (id: string): string | undefined => renamedId(id, '0_userdata.0.a', '0_userdata.0.b');
        expect(renameAliasId('0_userdata.0.a.v', map)).to.equal('0_userdata.0.b.v');
        expect(renameAliasId({ read: '0_userdata.0.a.v', write: 'x.0.w' }, map)).to.deep.equal({
            read: '0_userdata.0.b.v',
            write: 'x.0.w',
        });
        expect(renameAliasId('x.0.y', map)).to.equal(undefined);
    });
    it('builds drafts, history tasks, the rename step and the delete', () => {
        const objects = {
            '0_userdata.0.old': obj('0_userdata.0.old', 'channel'),
            '0_userdata.0.old.t': obj('0_userdata.0.old.t', 'state', {
                custom: { 'history.0': { enabled: true } },
            }),
            '0_userdata.0.old.n': obj('0_userdata.0.old.n', 'state', {
                custom: { 'history.0': { enabled: true, aliasId: 'dbname' } },
            }),
        };
        const users = {
            'alias.0.x': obj('alias.0.x', 'state', { alias: { id: '0_userdata.0.old.t' } }),
            'enum.rooms.k': obj('enum.rooms.k', 'enum', { members: ['0_userdata.0.old.t'] }),
        };
        const p = buildRenamePlan(
            { from: '0_userdata.0.old', to: '0_userdata.0.new', deleteOld: true, deleteOldHistory: true },
            objects,
            users,
            'history.0',
        );
        expect(p.errors).to.deep.equal([]);
        expect(p.plan!.drafts!.map(d => d.id)).to.deep.equal([
            '0_userdata.0.new',
            '0_userdata.0.new.n',
            '0_userdata.0.new.t',
        ]);
        // the DB name state logs under the same name - no copy, no delete
        expect(p.plan!.tasks!.map(t => t.target)).to.deep.equal(['0_userdata.0.new.t']);
        expect(p.plan!.renames![0].deleteHistory).to.deep.equal(['0_userdata.0.old.t']);
        expect(p.plan!.deletes).to.deep.equal(['0_userdata.0.old']);
        expect(p.aliases).to.deep.equal(['alias.0.x']);
        expect(p.enums).to.deep.equal(['enum.rooms.k']);
        expect(p.warnings.map(w => w.code)).to.deep.equal(['renameDbName']);
    });
    it('keeps the old objects and their history unless chosen', () => {
        const objects = { 'alias.0.a': obj('alias.0.a', 'state', { custom: { 'history.0': { enabled: true } } }) };
        const p = buildRenamePlan(
            { from: 'alias.0.a', to: 'alias.0.b', deleteOldHistory: true },
            objects,
            {},
            'history.0',
        );
        expect(p.plan!.deletes).to.equal(undefined);
        expect(p.plan!.renames![0].deleteHistory).to.deep.equal([]);
    });
    it('refuses adapter objects, existing new IDs and a target below the old one', () => {
        const err = (from: string, to: string, extra: Record<string, ioBroker.Object> = {}): string[] =>
            buildRenamePlan({ from, to }, { [from]: obj(from, 'state'), ...extra }, {}, 'history.0').errors.map(
                e => e.code,
            );
        expect(err('hm-rpc.0.a', 'alias.0.a')).to.deep.equal(['renameArea']);
        expect(err('alias.0.a', 'alias.0.a.b')).to.deep.equal(['renameInside']);
        expect(err('alias.0.a', 'alias.0.b', { 'alias.0.b': obj('alias.0.b', 'state') })).to.deep.equal([
            'renameExists',
        ]);
    });
});
