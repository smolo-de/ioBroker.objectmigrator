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
var input_exports = {};
__export(input_exports, {
  HISTORY_BACKUP_DIR: () => HISTORY_BACKUP_DIR,
  backupDirOf: () => backupDirOf,
  clampInt: () => clampInt,
  idList: () => idList,
  isBackupName: () => isBackupName,
  periodOf: () => periodOf,
  stamp: () => stamp,
  thinRuleOf: () => thinRuleOf
});
module.exports = __toCommonJS(input_exports);
var import_MigrationRunner = require("./migration/MigrationRunner");
const HISTORY_BACKUP_DIR = "history-backups";
function idList(ids) {
  if (!Array.isArray(ids)) {
    return [];
  }
  return ids.filter(import_MigrationRunner.isValidId).slice(0, 2e3);
}
function backupDirOf(dir) {
  const d = typeof dir === "string" ? dir : "";
  if (!d.startsWith(`${HISTORY_BACKUP_DIR}/`) || d.includes("..") || d.split("/").length !== 2) {
    throw new Error("Invalid backup folder");
  }
  return d;
}
const isBackupName = (name) => /^[\w.-]+\.json$/.test(name) && !name.startsWith(".");
const stamp = () => (/* @__PURE__ */ new Date()).toISOString().slice(0, 19).replace(/[:T]/g, "-");
function periodOf(p) {
  const num = (v) => typeof v === "number" && Number.isFinite(v) ? v : void 0;
  return { start: num(p == null ? void 0 : p.start), end: num(p == null ? void 0 : p.end) };
}
function thinRuleOf(r) {
  const pos = (v) => typeof v === "number" && Number.isFinite(v) && v > 0 ? v : void 0;
  return {
    round: pos(r == null ? void 0 : r.round),
    changesOnly: !!(r == null ? void 0 : r.changesOnly),
    deadband: pos(r == null ? void 0 : r.deadband),
    intervalMs: pos(r == null ? void 0 : r.intervalMs),
    keep: (r == null ? void 0 : r.keep) === "first" || (r == null ? void 0 : r.keep) === "minmax" ? r.keep : "avg"
  };
}
function clampInt(value, min, max, fallback) {
  const n = Math.round(Number(value));
  if (value === "" || value === null || value === void 0 || !Number.isFinite(n)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, n));
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  HISTORY_BACKUP_DIR,
  backupDirOf,
  clampInt,
  idList,
  isBackupName,
  periodOf,
  stamp,
  thinRuleOf
});
//# sourceMappingURL=input.js.map
