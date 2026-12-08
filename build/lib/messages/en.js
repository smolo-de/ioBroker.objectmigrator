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
var en_exports = {};
__export(en_exports, {
  default: () => en_default
});
module.exports = __toCommonJS(en_exports);
const texts = {
  basePathNotAlias: 'The path must start with "alias.0"',
  basePathEmptySegment: "Empty part at position {pos}",
  basePathForbidden: 'Part "{part}" contains forbidden characters',
  draftDuplicate: "The ID is used twice in the draft",
  draftTypeConflict: "Exists already as {type}",
  draftNoSource: "No source: created without alias.id - delivers no values until a source is linked",
  sourceMissing: "Source {source} does not exist",
  targetMissing: "Target does not exist and is not part of the draft",
  instanceMissingSkipped: "{key}: instance {instance} is not installed - skipped",
  instanceMissingCopied: "{key}: instance {instance} is not installed - settings are taken over anyway",
  instanceDisabled: "{key}: instance {instance} is disabled",
  targetHasSettings: "{key}: the target has settings already - merged, the source wins",
  doubleLogging: "{key}: stays active at the source - source and target both log (double logging)",
  lovelaceDuplicate: "{key}: same entity at source and target - change the name at the target",
  historyNotRunning: "The history instance {instance} is not running",
  taskTargetTwice: "The target is used in more than one history task",
  taskSourceTwice: "Source {source} is listed twice",
  retentionDeletes: "The retention ({days} days) would delete migrated values - set another retention (e.g. 0 = keep forever)",
  aliasNotAlias: "Only objects below alias.0 can get an alias.id",
  renameMissing: "{id} does not exist",
  renameArea: "{id}: only objects below alias.0 or 0_userdata.0 can be renamed - objects of an adapter are created again by the adapter",
  renameInside: "{id}: the new ID must not be the old ID or below it",
  renameExists: "{id} exists already - choose another new ID",
  renameType: "{id}: objects of type {type} can not be renamed",
  renameDbName: "{id} logs under the DB name {name} - the new object uses the same name, its history is not copied and not deleted",
  logRenamed: "Renamed: {from} \u2192 {to} ({values} values, {aliases} aliases, {enums} rooms/functions)",
  logRenameHistoryDeleted: "History of {count} old IDs deleted (backup: {dir})",
  aliasTargetMissing: "The alias does not exist",
  invalidId: 'Invalid object ID "{value}"',
  invalidExpression: 'The formula "{value}" is not allowed: {reason}',
  logStart: "Run started: {objects} new objects, {targets} history targets, {settings} settings",
  logObjects: "{count} objects created",
  logObjectsDeleted: "{count} objects deleted (in the backup of the run)",
  logTask: "{written} values written, {existing} existed already, {overlap} left out (overlap), {read} read - {seconds} s",
  logTaskProgress: "up to {day}: {written} values written so far",
  logNoHistory: "{count} targets without history at their sources",
  logSettings: "Settings written: {targets} targets, {sources} sources changed",
  logAliases: "{count} aliases remapped",
  logDbName: '{instance} stores it as "{to}" now (before "{from}"), {written} values moved',
  dbNameNoSettings: "{instance} has no settings at this object",
  dbNameUnchanged: 'The DB name stays "{name}"',
  dbNameNoMove: "{instance}: only the setting changes - the migrator moves values only for {history}",
  dbNameInstance: "Not a logging instance: {instance}",
  logCatchUp: "{written} values caught up that the source logged while the run was copying",
  logDone: "Finished: {written} values written, {existing} existed already - {seconds} s",
  logStopped: 'Stopped - "Write" again continues, values that are there already are skipped',
  logFailed: "Failed: {error}",
  logAbort: "Abort: the run stops and is rolled back",
  logRolledBack: "Rolled back: {history} histories removed, {restored} objects restored, {deleted} deleted"
};
var en_default = texts;
//# sourceMappingURL=en.js.map
