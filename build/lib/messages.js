"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var messages_exports = {};
__export(messages_exports, {
  formatMessage: () => formatMessage,
  logText: () => logText
});
module.exports = __toCommonJS(messages_exports);
var import_en = __toESM(require("./messages/en"));
var import_de = __toESM(require("./messages/de"));
var import_ru = __toESM(require("./messages/ru"));
var import_pt = __toESM(require("./messages/pt"));
var import_nl = __toESM(require("./messages/nl"));
var import_fr = __toESM(require("./messages/fr"));
var import_it = __toESM(require("./messages/it"));
var import_es = __toESM(require("./messages/es"));
var import_pl = __toESM(require("./messages/pl"));
var import_uk = __toESM(require("./messages/uk"));
var import_zh_cn = __toESM(require("./messages/zh-cn"));
const texts = { en: import_en.default, de: import_de.default, ru: import_ru.default, pt: import_pt.default, nl: import_nl.default, fr: import_fr.default, it: import_it.default, es: import_es.default, pl: import_pl.default, uk: import_uk.default, "zh-cn": import_zh_cn.default };
function formatMessage(m, lang = "en") {
  var _a, _b, _c;
  const template = (_c = (_b = (_a = texts[lang]) == null ? void 0 : _a[m.code]) != null ? _b : import_en.default[m.code]) != null ? _c : m.code;
  return template.replace(/\{(\w+)\}/g, (_, k) => {
    var _a2, _b2;
    return String((_b2 = (_a2 = m.args) == null ? void 0 : _a2[k]) != null ? _b2 : "");
  });
}
function logText(m) {
  return m.id ? `${m.id}: ${formatMessage(m)}` : formatMessage(m);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  formatMessage,
  logText
});
//# sourceMappingURL=messages.js.map
