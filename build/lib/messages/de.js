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
var de_exports = {};
__export(de_exports, {
  default: () => de_default
});
module.exports = __toCommonJS(de_exports);
const texts = {
  basePathNotAlias: "Der Pfad muss mit \u201Ealias.0\u201C beginnen",
  basePathEmptySegment: "Leerer Teil an Position {pos}",
  basePathForbidden: "Teil \u201E{part}\u201C enth\xE4lt verbotene Zeichen",
  draftDuplicate: "Die ID kommt im Entwurf doppelt vor",
  draftTypeConflict: "Existiert schon als {type}",
  draftNoSource: "Ohne Quelle: wird ohne alias.id angelegt und liefert keine Werte, bis eine Quelle verkn\xFCpft ist",
  sourceMissing: "Quelle {source} existiert nicht",
  targetMissing: "Ziel existiert nicht und ist nicht im Entwurf",
  instanceMissingSkipped: "{key}: Instanz {instance} ist nicht installiert \u2013 nicht \xFCbernommen",
  instanceMissingCopied: "{key}: Instanz {instance} ist nicht installiert \u2013 Einstellungen werden trotzdem \xFCbernommen",
  instanceDisabled: "{key}: Instanz {instance} ist ausgeschaltet",
  targetHasSettings: "{key}: das Ziel hat schon Einstellungen \u2013 zusammengef\xFChrt, die Quelle gewinnt",
  doubleLogging: "{key}: bleibt an der Quelle aktiv \u2013 Quelle und Ziel loggen doppelt",
  lovelaceDuplicate: "{key}: gleiche Entit\xE4t an Quelle und Ziel \u2013 Namen am Ziel \xE4ndern",
  historyNotRunning: "Die history-Instanz {instance} l\xE4uft nicht",
  taskTargetTwice: "Das Ziel kommt in mehreren History-Aufgaben vor",
  taskSourceTwice: "Quelle {source} ist doppelt aufgef\xFChrt",
  retentionDeletes: "Die Aufbewahrung ({days} Tage) w\xFCrde migrierte Werte l\xF6schen \u2013 andere Aufbewahrung w\xE4hlen (z. B. 0 = f\xFCr immer)",
  aliasNotAlias: "Nur Objekte unter alias.0 k\xF6nnen eine alias.id bekommen",
  renameMissing: "{id} gibt es nicht",
  renameArea: "{id}: nur Objekte unter alias.0 oder 0_userdata.0 lassen sich umbenennen \u2013 Objekte eines Adapters legt der Adapter wieder an",
  renameInside: "{id}: die neue ID darf nicht die alte sein oder darunter liegen",
  renameExists: "{id} gibt es schon \u2013 andere neue ID w\xE4hlen",
  renameType: "{id}: Objekte vom Typ {type} lassen sich nicht umbenennen",
  renameDbName: "{id} loggt unter dem DB-Namen {name} \u2013 das neue Objekt nutzt denselben Namen, die Historie wird weder kopiert noch gel\xF6scht",
  logRenamed: "Umbenannt: {from} \u2192 {to} ({values} Werte, {aliases} Aliase, {enums} R\xE4ume/Funktionen)",
  logRenameHistoryDeleted: "Historie von {count} alten IDs gel\xF6scht (Sicherung: {dir})",
  aliasTargetMissing: "Den Alias gibt es nicht",
  invalidId: "Ung\xFCltige Objekt-ID \u201E{value}\u201C",
  invalidExpression: "Die Formel \u201E{value}\u201C ist nicht erlaubt: {reason}",
  logStart: "Lauf gestartet: {objects} neue Objekte, {targets} Ziele mit Historie, {settings} Einstellungen",
  logObjects: "{count} Objekte angelegt",
  logObjectsDeleted: "{count} Objekte gel\xF6scht (in der Sicherung des Laufs)",
  logTask: "{written} Werte geschrieben, {existing} schon vorhanden, {overlap} ausgelassen (\xDCberlappung), {read} gelesen \u2013 {seconds} s",
  logTaskProgress: "bis {day}: bisher {written} Werte geschrieben",
  logNoHistory: "{count} Ziele ohne Historie an ihren Quellen",
  logSettings: "Einstellungen geschrieben: {targets} Ziele, {sources} Quellen ge\xE4ndert",
  logAliases: "{count} Aliase umgeh\xE4ngt",
  logDbName: "{instance} speichert jetzt als \u201E{to}\u201C (vorher \u201E{from}\u201C), {written} Werte umgezogen",
  dbNameNoSettings: "{instance} hat an diesem Objekt keine Einstellungen",
  dbNameUnchanged: "Der DB-Name bleibt \u201E{name}\u201C",
  dbNameNoMove: "{instance}: nur die Einstellung \xE4ndert sich \u2013 Werte zieht der Migrator nur bei {history} um",
  dbNameInstance: "Keine loggende Instanz: {instance}",
  logCatchUp: "{written} Werte nachgeholt, die die Quelle w\xE4hrend des Kopierens geloggt hat",
  logDone: "Fertig: {written} Werte geschrieben, {existing} schon vorhanden \u2013 {seconds} s",
  logStopped: "Angehalten \u2013 erneutes \u201ESchreiben\u201C setzt fort, vorhandene Werte werden \xFCbersprungen",
  logFailed: "Fehlgeschlagen: {error}",
  logAbort: "Abbruch: der Lauf h\xE4lt an und wird zur\xFCckgenommen",
  logRolledBack: "Zur\xFCckgenommen: {history} Historien entfernt, {restored} Objekte wiederhergestellt, {deleted} gel\xF6scht"
};
var de_default = texts;
//# sourceMappingURL=de.js.map
