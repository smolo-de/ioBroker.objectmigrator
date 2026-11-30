"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var rename_exports = {};
__export(rename_exports, {
  RENAMEABLE: () => RENAMEABLE,
  buildRenamePlan: () => buildRenamePlan,
  renameAliasId: () => renameAliasId,
  renamedId: () => renamedId
});
module.exports = __toCommonJS(rename_exports);
const RENAMEABLE = /^(alias\.0|0_userdata\.0)\./;
function renamedId(id, from, to) {
  if (id === from) {
    return to;
  }
  return id.startsWith(`${from}.`) ? `${to}${id.slice(from.length)}` : void 0;
}
function renameAliasId(aliasId, map) {
  if (!aliasId) {
    return void 0;
  }
  if (typeof aliasId === "string") {
    return map(aliasId);
  }
  const read = map(aliasId.read);
  const write = map(aliasId.write);
  return read || write ? { read: read != null ? read : aliasId.read, write: write != null ? write : aliasId.write } : void 0;
}
function historyOf(obj, instance) {
  var _a;
  const cfg = (_a = obj.common.custom) == null ? void 0 : _a[instance];
  const dbName = typeof (cfg == null ? void 0 : cfg.aliasId) === "string" && cfg.aliasId.trim() && cfg.aliasId.trim() !== obj._id;
  return { on: !!cfg && cfg.enabled !== false, dbName: dbName ? cfg.aliasId.trim() : void 0 };
}
function buildRenamePlan(opts, objects, aliasesAndEnums, instance) {
  var _a, _b, _c;
  const { from, to } = opts;
  const preview = { objects: [], aliases: [], enums: [], errors: [], warnings: [] };
  if (!objects[from]) {
    preview.errors.push({ code: "renameMissing", args: { id: from } });
    return preview;
  }
  if (!RENAMEABLE.test(from) || !RENAMEABLE.test(to)) {
    preview.errors.push({ code: "renameArea", args: { id: RENAMEABLE.test(from) ? to : from } });
  }
  if (from === to || to.startsWith(`${from}.`)) {
    preview.errors.push({ code: "renameInside", args: { id: to } });
  }
  const map = (id) => renamedId(id, from, to);
  const drafts = [];
  const tasks = [];
  for (const [id, obj] of Object.entries(objects).sort(([a], [b]) => a.localeCompare(b))) {
    const newId = map(id);
    if (!newId) {
      if (renamedId(id, to, to)) {
        preview.errors.push({ code: "renameExists", args: { id } });
      }
      continue;
    }
    const type = obj.type;
    if (!["folder", "device", "channel", "state"].includes(type)) {
      preview.errors.push({ code: "renameType", args: { id, type: obj.type } });
      continue;
    }
    const h = type === "state" ? historyOf(obj, instance) : { on: false };
    preview.objects.push({ from: id, to: newId, type, history: h.on, sharedDbName: h.dbName });
    const { migrator: _m, ...native } = (_a = obj.native) != null ? _a : {};
    drafts.push({ id: newId, type, common: structuredClone(obj.common), native });
    if (h.dbName) {
      preview.warnings.push({ code: "renameDbName", args: { id, name: h.dbName } });
    } else if (opts.history !== false && h.on) {
      tasks.push({ target: newId, sources: [{ id }], overlap: { type: "all" } });
    }
  }
  for (const [id, obj] of Object.entries(aliasesAndEnums)) {
    if (obj.type === "enum") {
      const members = (_b = obj.common.members) != null ? _b : [];
      if (members.some((m) => map(m))) {
        preview.enums.push(id);
      }
    } else if (renameAliasId((_c = obj.common.alias) == null ? void 0 : _c.id, map) && !map(id)) {
      preview.aliases.push(id);
    }
  }
  if (preview.errors.length) {
    return preview;
  }
  const step = {
    from,
    to,
    value: opts.value !== false,
    aliases: opts.aliases !== false,
    enums: opts.enums !== false,
    deleteHistory: !!opts.deleteOld && !!opts.deleteOldHistory ? preview.objects.filter((o) => o.history && !o.sharedDbName).map((o) => o.from) : []
  };
  preview.plan = {
    drafts,
    tasks,
    renames: [step],
    ...opts.deleteOld ? { deletes: [from] } : {}
  };
  return preview;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  RENAMEABLE,
  buildRenamePlan,
  renameAliasId,
  renamedId
});
//# sourceMappingURL=rename.js.map
