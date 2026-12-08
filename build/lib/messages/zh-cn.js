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
var zh_cn_exports = {};
__export(zh_cn_exports, {
  default: () => zh_cn_default
});
module.exports = __toCommonJS(zh_cn_exports);
const texts = {
  basePathNotAlias: '\u8DEF\u5F84\u5FC5\u987B\u4EE5 "alias.0" \u5F00\u5934',
  basePathEmptySegment: "\u4F4D\u7F6E {pos} \u5904\u6709\u7A7A\u7684\u90E8\u5206",
  basePathForbidden: '\u90E8\u5206 "{part}" \u5305\u542B\u4E0D\u5141\u8BB8\u7684\u5B57\u7B26',
  draftDuplicate: "\u8BE5 ID \u5728\u8349\u7A3F\u4E2D\u4F7F\u7528\u4E86\u4E24\u6B21",
  draftTypeConflict: "\u5DF2\u4F5C\u4E3A {type} \u5B58\u5728",
  draftNoSource: "\u65E0\u6E90\uFF1A\u521B\u5EFA\u65F6\u4E0D\u5E26 alias.id - \u5728\u94FE\u63A5\u6E90\u4E4B\u524D\u4E0D\u63D0\u4F9B\u4EFB\u4F55\u503C",
  sourceMissing: "\u6E90 {source} \u4E0D\u5B58\u5728",
  targetMissing: "\u76EE\u6807\u4E0D\u5B58\u5728\uFF0C\u4E5F\u4E0D\u5C5E\u4E8E\u8349\u7A3F",
  instanceMissingSkipped: "{key}\uFF1A\u5B9E\u4F8B {instance} \u672A\u5B89\u88C5 - \u5DF2\u8DF3\u8FC7",
  instanceMissingCopied: "{key}\uFF1A\u5B9E\u4F8B {instance} \u672A\u5B89\u88C5 - \u4ECD\u4F1A\u63A5\u7BA1\u8BBE\u7F6E",
  instanceDisabled: "{key}\uFF1A\u5B9E\u4F8B {instance} \u5DF2\u7981\u7528",
  targetHasSettings: "{key}\uFF1A\u76EE\u6807\u5DF2\u6709\u8BBE\u7F6E - \u5DF2\u5408\u5E76\uFF0C\u4EE5\u6E90\u4E3A\u51C6",
  doubleLogging: "{key}\uFF1A\u5728\u6E90\u4E0A\u4ECD\u4FDD\u6301\u542F\u7528 - \u6E90\u548C\u76EE\u6807\u90FD\u4F1A\u8BB0\u5F55\uFF08\u91CD\u590D\u8BB0\u5F55\uFF09",
  lovelaceDuplicate: "{key}\uFF1A\u6E90\u548C\u76EE\u6807\u4E0A\u7684\u5B9E\u4F53\u76F8\u540C - \u8BF7\u66F4\u6539\u76EE\u6807\u4E0A\u7684\u540D\u79F0",
  historyNotRunning: "history \u5B9E\u4F8B {instance} \u672A\u8FD0\u884C",
  taskTargetTwice: "\u76EE\u6807\u88AB\u7528\u4E8E\u591A\u4E2A\u5386\u53F2\u4EFB\u52A1",
  taskSourceTwice: "\u6E90 {source} \u88AB\u5217\u51FA\u4E86\u4E24\u6B21",
  retentionDeletes: "\u4FDD\u7559\u671F\uFF08{days} \u5929\uFF09\u4F1A\u5220\u9664\u5DF2\u8FC1\u79FB\u7684\u503C - \u8BF7\u8BBE\u7F6E\u5176\u4ED6\u4FDD\u7559\u671F\uFF08\u4F8B\u5982 0 = \u6C38\u4E45\u4FDD\u7559\uFF09",
  aliasNotAlias: "\u53EA\u6709 alias.0 \u4E0B\u7684\u5BF9\u8C61\u624D\u80FD\u8BBE\u7F6E alias.id",
  renameMissing: "{id} \u4E0D\u5B58\u5728",
  renameArea: "{id}\uFF1A\u53EA\u80FD\u91CD\u547D\u540D alias.0 \u6216 0_userdata.0 \u4E0B\u7684\u5BF9\u8C61 - \u9002\u914D\u5668\u7684\u5BF9\u8C61\u4F1A\u7531\u9002\u914D\u5668\u91CD\u65B0\u521B\u5EFA",
  renameInside: "{id}\uFF1A\u65B0 ID \u4E0D\u80FD\u662F\u65E7 ID \u6216\u4F4D\u4E8E\u5176\u4E0B",
  renameExists: "{id} \u5DF2\u5B58\u5728 - \u8BF7\u9009\u62E9\u5176\u4ED6\u65B0 ID",
  renameType: "{id}\uFF1A\u7C7B\u578B\u4E3A {type} \u7684\u5BF9\u8C61\u65E0\u6CD5\u91CD\u547D\u540D",
  renameDbName: "{id} \u4EE5\u6570\u636E\u5E93\u540D\u79F0 {name} \u8BB0\u5F55 - \u65B0\u5BF9\u8C61\u4F7F\u7528\u76F8\u540C\u540D\u79F0\uFF0C\u5176\u5386\u53F2\u4E0D\u4F1A\u88AB\u590D\u5236\u4E5F\u4E0D\u4F1A\u88AB\u5220\u9664",
  logRenamed: "\u5DF2\u91CD\u547D\u540D\uFF1A{from} \u2192 {to}\uFF08{values} \u4E2A\u503C\uFF0C{aliases} \u4E2A\u522B\u540D\uFF0C{enums} \u4E2A\u623F\u95F4/\u529F\u80FD\uFF09",
  logRenameHistoryDeleted: "\u5DF2\u5220\u9664 {count} \u4E2A\u65E7 ID \u7684\u5386\u53F2\uFF08\u5907\u4EFD\uFF1A{dir}\uFF09",
  aliasTargetMissing: "\u522B\u540D\u4E0D\u5B58\u5728",
  invalidId: '\u65E0\u6548\u7684\u5BF9\u8C61 ID "{value}"',
  invalidExpression: '\u4E0D\u5141\u8BB8\u4F7F\u7528\u516C\u5F0F "{value}"\uFF1A{reason}',
  logStart: "\u8FD0\u884C\u5DF2\u5F00\u59CB\uFF1A{objects} \u4E2A\u65B0\u5BF9\u8C61\uFF0C{targets} \u4E2A\u5386\u53F2\u76EE\u6807\uFF0C{settings} \u9879\u8BBE\u7F6E",
  logObjects: "\u5DF2\u521B\u5EFA {count} \u4E2A\u5BF9\u8C61",
  logObjectsDeleted: "\u5DF2\u5220\u9664 {count} \u4E2A\u5BF9\u8C61\uFF08\u4FDD\u5B58\u5728\u672C\u6B21\u8FD0\u884C\u7684\u5907\u4EFD\u4E2D\uFF09",
  logTask: "\u5DF2\u5199\u5165 {written} \u4E2A\u503C\uFF0C{existing} \u4E2A\u5DF2\u5B58\u5728\uFF0C{overlap} \u4E2A\u88AB\u7701\u7565\uFF08\u91CD\u53E0\uFF09\uFF0C\u5DF2\u8BFB\u53D6 {read} \u4E2A - {seconds} \u79D2",
  logTaskProgress: "\u622A\u81F3 {day}\uFF1A\u76EE\u524D\u5DF2\u5199\u5165 {written} \u4E2A\u503C",
  logNoHistory: "{count} \u4E2A\u76EE\u6807\u7684\u6E90\u6CA1\u6709\u5386\u53F2",
  logSettings: "\u8BBE\u7F6E\u5DF2\u5199\u5165\uFF1A{targets} \u4E2A\u76EE\u6807\uFF0C\u5DF2\u66F4\u6539 {sources} \u4E2A\u6E90",
  logAliases: "\u5DF2\u91CD\u65B0\u6620\u5C04 {count} \u4E2A\u522B\u540D",
  logDbName: '{instance} \u73B0\u5728\u5B58\u50A8\u4E3A "{to}"\uFF08\u4E4B\u524D\u4E3A "{from}"\uFF09\uFF0C\u5DF2\u79FB\u52A8 {written} \u4E2A\u503C',
  dbNameNoSettings: "{instance} \u5728\u6B64\u5BF9\u8C61\u4E0A\u6CA1\u6709\u8BBE\u7F6E",
  dbNameUnchanged: '\u6570\u636E\u5E93\u540D\u79F0\u4ECD\u4E3A "{name}"',
  dbNameNoMove: "{instance}\uFF1A\u53EA\u66F4\u6539\u8BBE\u7F6E - \u8FC1\u79FB\u5668\u4EC5\u4E3A {history} \u79FB\u52A8\u503C",
  dbNameInstance: "\u4E0D\u662F\u8BB0\u5F55\u5B9E\u4F8B\uFF1A{instance}",
  logCatchUp: "\u5DF2\u8865\u5199 {written} \u4E2A\u5728\u8FD0\u884C\u590D\u5236\u671F\u95F4\u6E90\u8BB0\u5F55\u7684\u503C",
  logDone: "\u5DF2\u5B8C\u6210\uFF1A\u5DF2\u5199\u5165 {written} \u4E2A\u503C\uFF0C{existing} \u4E2A\u5DF2\u5B58\u5728 - {seconds} \u79D2",
  logStopped: '\u5DF2\u505C\u6B62 - \u518D\u6B21 "\u5199\u5165" \u53EF\u7EE7\u7EED\uFF0C\u5DF2\u5B58\u5728\u7684\u503C\u4F1A\u88AB\u8DF3\u8FC7',
  logFailed: "\u5931\u8D25\uFF1A{error}",
  logAbort: "\u4E2D\u6B62\uFF1A\u8FD0\u884C\u505C\u6B62\u5E76\u56DE\u6EDA",
  logRolledBack: "\u5DF2\u56DE\u6EDA\uFF1A\u79FB\u9664\u4E86 {history} \u4E2A\u5386\u53F2\uFF0C\u6062\u590D\u4E86 {restored} \u4E2A\u5BF9\u8C61\uFF0C\u5220\u9664\u4E86 {deleted} \u4E2A"
};
var zh_cn_default = texts;
//# sourceMappingURL=zh-cn.js.map
