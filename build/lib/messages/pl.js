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
var pl_exports = {};
__export(pl_exports, {
  default: () => pl_default
});
module.exports = __toCommonJS(pl_exports);
const texts = {
  basePathNotAlias: '\u015Acie\u017Cka musi zaczyna\u0107 si\u0119 od "alias.0"',
  basePathEmptySegment: "Pusta cz\u0119\u015B\u0107 na pozycji {pos}",
  basePathForbidden: 'Cz\u0119\u015B\u0107 "{part}" zawiera niedozwolone znaki',
  draftDuplicate: "ID wyst\u0119puje dwukrotnie w wersji roboczej",
  draftTypeConflict: "Istnieje ju\u017C jako {type}",
  draftNoSource: "Brak \u017Ar\xF3d\u0142a: tworzone bez alias.id - nie dostarcza warto\u015Bci, dop\xF3ki nie zostanie po\u0142\u0105czone \u017Ar\xF3d\u0142o",
  sourceMissing: "\u0179r\xF3d\u0142o {source} nie istnieje",
  targetMissing: "Cel nie istnieje i nie jest cz\u0119\u015Bci\u0105 wersji roboczej",
  instanceMissingSkipped: "{key}: instancja {instance} nie jest zainstalowana - pomini\u0119to",
  instanceMissingCopied: "{key}: instancja {instance} nie jest zainstalowana - ustawienia i tak zostan\u0105 przej\u0119te",
  instanceDisabled: "{key}: instancja {instance} jest wy\u0142\u0105czona",
  targetHasSettings: "{key}: cel ma ju\u017C ustawienia - scalono, \u017Ar\xF3d\u0142o ma pierwsze\u0144stwo",
  doubleLogging: "{key}: pozostaje aktywne w \u017Ar\xF3dle - loguj\u0105 zar\xF3wno \u017Ar\xF3d\u0142o, jak i cel (podw\xF3jne logowanie)",
  lovelaceDuplicate: "{key}: ta sama encja w \u017Ar\xF3dle i celu - zmie\u0144 nazw\u0119 w celu",
  historyNotRunning: "Instancja history {instance} nie dzia\u0142a",
  taskTargetTwice: "Cel jest u\u017Cywany w wi\u0119cej ni\u017C jednym zadaniu historii",
  taskSourceTwice: "\u0179r\xF3d\u0142o {source} wyst\u0119puje dwukrotnie",
  retentionDeletes: "Okres przechowywania ({days} dni) usun\u0105\u0142by zmigrowane warto\u015Bci - ustaw inny okres (np. 0 = przechowuj na zawsze)",
  aliasNotAlias: "Tylko obiekty poni\u017Cej alias.0 mog\u0105 mie\u0107 alias.id",
  renameMissing: "{id} nie istnieje",
  renameArea: "{id}: mo\u017Cna zmienia\u0107 nazwy tylko obiekt\xF3w poni\u017Cej alias.0 lub 0_userdata.0 - obiekty adaptera s\u0105 tworzone ponownie przez adapter",
  renameInside: "{id}: nowe ID nie mo\u017Ce by\u0107 starym ID ani le\u017Ce\u0107 poni\u017Cej niego",
  renameExists: "{id} ju\u017C istnieje - wybierz inne nowe ID",
  renameType: "{id}: nie mo\u017Cna zmienia\u0107 nazw obiekt\xF3w typu {type}",
  renameDbName: "{id} loguje pod nazw\u0105 w DB {name} - nowy obiekt u\u017Cywa tej samej nazwy, jego historia nie jest ani kopiowana, ani usuwana",
  logRenamed: "Zmieniono nazw\u0119: {from} \u2192 {to} ({values} warto\u015Bci, {aliases} alias\xF3w, {enums} pomieszcze\u0144/funkcji)",
  logRenameHistoryDeleted: "Usuni\u0119to histori\u0119 {count} starych ID (kopia zapasowa: {dir})",
  aliasTargetMissing: "Alias nie istnieje",
  invalidId: 'Nieprawid\u0142owe ID obiektu "{value}"',
  invalidExpression: 'Formu\u0142a "{value}" jest niedozwolona: {reason}',
  logStart: "Rozpocz\u0119to przebieg: {objects} nowych obiekt\xF3w, {targets} cel\xF3w historii, {settings} ustawie\u0144",
  logObjects: "Utworzono {count} obiekt\xF3w",
  logObjectsDeleted: "Usuni\u0119to {count} obiekt\xF3w (w kopii zapasowej przebiegu)",
  logTask: "Zapisano {written} warto\u015Bci, {existing} ju\u017C istnia\u0142o, {overlap} pomini\u0119to (nak\u0142adanie), {read} odczytano - {seconds} s",
  logTaskProgress: "do {day}: dotychczas zapisano {written} warto\u015Bci",
  logNoHistory: "{count} cel\xF3w bez historii w swoich \u017Ar\xF3d\u0142ach",
  logSettings: "Zapisano ustawienia: {targets} cel\xF3w, zmieniono {sources} \u017Ar\xF3de\u0142",
  logAliases: "Przepi\u0119to {count} alias\xF3w",
  logDbName: '{instance} zapisuje teraz jako "{to}" (wcze\u015Bniej "{from}"), przeniesiono {written} warto\u015Bci',
  dbNameNoSettings: "{instance} nie ma ustawie\u0144 dla tego obiektu",
  dbNameUnchanged: 'Nazwa w DB pozostaje "{name}"',
  dbNameNoMove: "{instance}: zmienia si\u0119 tylko ustawienie - migrator przenosi warto\u015Bci tylko dla {history}",
  dbNameInstance: "To nie jest instancja loguj\u0105ca: {instance}",
  logCatchUp: "Uzupe\u0142niono {written} warto\u015Bci, kt\xF3re \u017Ar\xF3d\u0142o zalogowa\u0142o podczas kopiowania",
  logDone: "Zako\u0144czono: zapisano {written} warto\u015Bci, {existing} ju\u017C istnia\u0142o - {seconds} s",
  logStopped: 'Zatrzymano - ponowne "Zapisz" kontynuuje, warto\u015Bci ju\u017C istniej\u0105ce s\u0105 pomijane',
  logFailed: "Niepowodzenie: {error}",
  logAbort: "Przerwanie: przebieg zostaje zatrzymany i wycofany",
  logRolledBack: "Wycofano: usuni\u0119to {history} historii, przywr\xF3cono {restored} obiekt\xF3w, usuni\u0119to {deleted}"
};
var pl_default = texts;
//# sourceMappingURL=pl.js.map
