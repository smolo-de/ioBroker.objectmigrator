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
var it_exports = {};
__export(it_exports, {
  default: () => it_default
});
module.exports = __toCommonJS(it_exports);
const texts = {
  basePathNotAlias: 'Il percorso deve iniziare con "alias.0"',
  basePathEmptySegment: "Parte vuota alla posizione {pos}",
  basePathForbidden: 'La parte "{part}" contiene caratteri non consentiti',
  draftDuplicate: "L'ID \xE8 usato due volte nella bozza",
  draftTypeConflict: "Esiste gi\xE0 come {type}",
  draftNoSource: "Nessuna origine: creato senza alias.id - non fornisce valori finch\xE9 non viene collegata un'origine",
  sourceMissing: "L'origine {source} non esiste",
  targetMissing: "La destinazione non esiste e non fa parte della bozza",
  instanceMissingSkipped: "{key}: l'istanza {instance} non \xE8 installata - saltato",
  instanceMissingCopied: "{key}: l'istanza {instance} non \xE8 installata - le impostazioni vengono riprese comunque",
  instanceDisabled: "{key}: l'istanza {instance} \xE8 disattivata",
  targetHasSettings: "{key}: la destinazione ha gi\xE0 impostazioni - unite, prevale l'origine",
  doubleLogging: "{key}: resta attivo sull'origine - origine e destinazione registrano entrambe (doppia registrazione)",
  lovelaceDuplicate: "{key}: stessa entit\xE0 su origine e destinazione - cambia il nome sulla destinazione",
  historyNotRunning: "L'istanza history {instance} non \xE8 in esecuzione",
  taskTargetTwice: "La destinazione \xE8 usata in pi\xF9 di un'attivit\xE0 di storico",
  taskSourceTwice: "L'origine {source} \xE8 elencata due volte",
  retentionDeletes: "La conservazione ({days} giorni) eliminerebbe valori migrati - imposta un'altra conservazione (es. 0 = conserva per sempre)",
  aliasNotAlias: "Solo gli oggetti sotto alias.0 possono avere un alias.id",
  renameMissing: "{id} non esiste",
  renameArea: "{id}: si possono rinominare solo oggetti sotto alias.0 o 0_userdata.0 - gli oggetti di un adattatore vengono ricreati dall'adattatore",
  renameInside: "{id}: il nuovo ID non deve essere il vecchio ID n\xE9 trovarsi sotto di esso",
  renameExists: "{id} esiste gi\xE0 - scegli un altro nuovo ID",
  renameType: "{id}: gli oggetti di tipo {type} non possono essere rinominati",
  renameDbName: "{id} registra con il nome DB {name} - il nuovo oggetto usa lo stesso nome, il suo storico non viene n\xE9 copiato n\xE9 eliminato",
  logRenamed: "Rinominato: {from} \u2192 {to} ({values} valori, {aliases} alias, {enums} stanze/funzioni)",
  logRenameHistoryDeleted: "Storico di {count} vecchi ID eliminato (backup: {dir})",
  aliasTargetMissing: "L'alias non esiste",
  invalidId: 'ID oggetto non valido "{value}"',
  invalidExpression: 'La formula "{value}" non \xE8 consentita: {reason}',
  logStart: "Esecuzione avviata: {objects} nuovi oggetti, {targets} destinazioni di storico, {settings} impostazioni",
  logObjects: "{count} oggetti creati",
  logObjectsDeleted: "{count} oggetti eliminati (nel backup dell'esecuzione)",
  logTask: "{written} valori scritti, {existing} esistevano gi\xE0, {overlap} esclusi (sovrapposizione), {read} letti - {seconds} s",
  logTaskProgress: "fino al {day}: {written} valori scritti finora",
  logNoHistory: "{count} destinazioni senza storico nelle loro origini",
  logSettings: "Impostazioni scritte: {targets} destinazioni, {sources} origini modificate",
  logAliases: "{count} alias riassegnati",
  logDbName: '{instance} ora lo salva come "{to}" (prima "{from}"), {written} valori spostati',
  dbNameNoSettings: "{instance} non ha impostazioni su questo oggetto",
  dbNameUnchanged: 'Il nome DB resta "{name}"',
  dbNameNoMove: "{instance}: cambia solo l'impostazione - il migratore sposta valori solo per {history}",
  dbNameInstance: "Non \xE8 un'istanza di registrazione: {instance}",
  logCatchUp: "{written} valori recuperati che l'origine ha registrato durante la copia",
  logDone: "Terminato: {written} valori scritti, {existing} esistevano gi\xE0 - {seconds} s",
  logStopped: 'Fermato - un nuovo "Scrivi" riprende, i valori gi\xE0 presenti vengono saltati',
  logFailed: "Non riuscito: {error}",
  logAbort: "Interruzione: l'esecuzione si ferma e viene ripristinata",
  logRolledBack: "Ripristinato: {history} storici rimossi, {restored} oggetti ripristinati, {deleted} eliminati"
};
var it_default = texts;
//# sourceMappingURL=it.js.map
