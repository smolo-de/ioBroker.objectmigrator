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
var nl_exports = {};
__export(nl_exports, {
  default: () => nl_default
});
module.exports = __toCommonJS(nl_exports);
const texts = {
  basePathNotAlias: 'Het pad moet beginnen met "alias.0"',
  basePathEmptySegment: "Leeg deel op positie {pos}",
  basePathForbidden: 'Deel "{part}" bevat verboden tekens',
  draftDuplicate: "De ID wordt twee keer gebruikt in het concept",
  draftTypeConflict: "Bestaat al als {type}",
  draftNoSource: "Geen bron: aangemaakt zonder alias.id - levert geen waarden totdat een bron gekoppeld is",
  sourceMissing: "Bron {source} bestaat niet",
  targetMissing: "Doel bestaat niet en maakt geen deel uit van het concept",
  instanceMissingSkipped: "{key}: instantie {instance} is niet ge\xEFnstalleerd - overgeslagen",
  instanceMissingCopied: "{key}: instantie {instance} is niet ge\xEFnstalleerd - instellingen worden toch overgenomen",
  instanceDisabled: "{key}: instantie {instance} is uitgeschakeld",
  targetHasSettings: "{key}: het doel heeft al instellingen - samengevoegd, de bron wint",
  doubleLogging: "{key}: blijft actief bij de bron - bron en doel loggen allebei (dubbele logging)",
  lovelaceDuplicate: "{key}: zelfde entiteit bij bron en doel - wijzig de naam bij het doel",
  historyNotRunning: "De geschiedenisinstantie {instance} draait niet",
  taskTargetTwice: "Het doel wordt in meer dan \xE9\xE9n geschiedenistaak gebruikt",
  taskSourceTwice: "Bron {source} staat er twee keer in",
  retentionDeletes: "De bewaartermijn ({days} dagen) zou gemigreerde waarden verwijderen - stel een andere bewaartermijn in (bijv. 0 = voor altijd bewaren)",
  aliasNotAlias: "Alleen objecten onder alias.0 kunnen een alias.id krijgen",
  renameMissing: "{id} bestaat niet",
  renameArea: "{id}: alleen objecten onder alias.0 of 0_userdata.0 kunnen worden hernoemd - objecten van een adapter worden door de adapter opnieuw aangemaakt",
  renameInside: "{id}: de nieuwe ID mag niet de oude ID zijn of eronder liggen",
  renameExists: "{id} bestaat al - kies een andere nieuwe ID",
  renameType: "{id}: objecten van het type {type} kunnen niet worden hernoemd",
  renameDbName: "{id} logt onder de DB-naam {name} - het nieuwe object gebruikt dezelfde naam, de geschiedenis ervan wordt niet gekopieerd en niet verwijderd",
  logRenamed: "Hernoemd: {from} \u2192 {to} ({values} waarden, {aliases} aliassen, {enums} ruimtes/functies)",
  logRenameHistoryDeleted: "Geschiedenis van {count} oude ID's verwijderd (back-up: {dir})",
  aliasTargetMissing: "De alias bestaat niet",
  invalidId: 'Ongeldige object-ID "{value}"',
  invalidExpression: 'De formule "{value}" is niet toegestaan: {reason}',
  logStart: "Run gestart: {objects} nieuwe objecten, {targets} geschiedenisdoelen, {settings} instellingen",
  logObjects: "{count} objecten aangemaakt",
  logObjectsDeleted: "{count} objecten verwijderd (in de back-up van de run)",
  logTask: "{written} waarden geschreven, {existing} bestonden al, {overlap} weggelaten (overlap), {read} gelezen - {seconds} s",
  logTaskProgress: "tot {day}: tot nu toe {written} waarden geschreven",
  logNoHistory: "{count} doelen zonder geschiedenis bij hun bronnen",
  logSettings: "Instellingen geschreven: {targets} doelen, {sources} bronnen gewijzigd",
  logAliases: "{count} aliassen opnieuw toegewezen",
  logDbName: '{instance} slaat het nu op als "{to}" (voorheen "{from}"), {written} waarden verplaatst',
  dbNameNoSettings: "{instance} heeft geen instellingen bij dit object",
  dbNameUnchanged: 'De DB-naam blijft "{name}"',
  dbNameNoMove: "{instance}: alleen de instelling verandert - de migrator verplaatst waarden alleen voor {history}",
  dbNameInstance: "Geen loggende instantie: {instance}",
  logCatchUp: "{written} waarden ingehaald die de bron logde terwijl de run kopieerde",
  logDone: "Voltooid: {written} waarden geschreven, {existing} bestonden al - {seconds} s",
  logStopped: 'Gestopt - opnieuw "Schrijven" gaat verder, waarden die er al zijn worden overgeslagen',
  logFailed: "Mislukt: {error}",
  logAbort: "Afbreken: de run stopt en wordt teruggedraaid",
  logRolledBack: "Teruggedraaid: {history} geschiedenissen verwijderd, {restored} objecten hersteld, {deleted} verwijderd"
};
var nl_default = texts;
//# sourceMappingURL=nl.js.map
