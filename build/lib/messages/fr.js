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
var fr_exports = {};
__export(fr_exports, {
  default: () => fr_default
});
module.exports = __toCommonJS(fr_exports);
const texts = {
  basePathNotAlias: 'Le chemin doit commencer par "alias.0"',
  basePathEmptySegment: "Partie vide \xE0 la position {pos}",
  basePathForbidden: 'La partie "{part}" contient des caract\xE8res interdits',
  draftDuplicate: "L'ID est utilis\xE9 deux fois dans le brouillon",
  draftTypeConflict: "Existe d\xE9j\xE0 en tant que {type}",
  draftNoSource: "Pas de source : cr\xE9\xE9 sans alias.id - ne fournit aucune valeur tant qu'aucune source n'est li\xE9e",
  sourceMissing: "La source {source} n'existe pas",
  targetMissing: "La cible n'existe pas et ne fait pas partie du brouillon",
  instanceMissingSkipped: "{key} : l'instance {instance} n'est pas install\xE9e - ignor\xE9",
  instanceMissingCopied: "{key} : l'instance {instance} n'est pas install\xE9e - les param\xE8tres sont repris quand m\xEAme",
  instanceDisabled: "{key} : l'instance {instance} est d\xE9sactiv\xE9e",
  targetHasSettings: "{key} : la cible a d\xE9j\xE0 des param\xE8tres - fusionn\xE9s, la source l'emporte",
  doubleLogging: "{key} : reste actif sur la source - la source et la cible enregistrent toutes les deux (double enregistrement)",
  lovelaceDuplicate: "{key} : m\xEAme entit\xE9 sur la source et la cible - modifiez le nom sur la cible",
  historyNotRunning: "L'instance history {instance} ne fonctionne pas",
  taskTargetTwice: "La cible est utilis\xE9e dans plus d'une t\xE2che d'historique",
  taskSourceTwice: "La source {source} est list\xE9e deux fois",
  retentionDeletes: "La conservation ({days} jours) supprimerait des valeurs migr\xE9es - d\xE9finissez une autre conservation (p. ex. 0 = conserver ind\xE9finiment)",
  aliasNotAlias: "Seuls les objets sous alias.0 peuvent recevoir un alias.id",
  renameMissing: "{id} n'existe pas",
  renameArea: "{id} : seuls les objets sous alias.0 ou 0_userdata.0 peuvent \xEAtre renomm\xE9s - les objets d'un adaptateur sont recr\xE9\xE9s par l'adaptateur",
  renameInside: "{id} : le nouvel ID ne doit pas \xEAtre l'ancien ID ni se trouver en dessous",
  renameExists: "{id} existe d\xE9j\xE0 - choisissez un autre nouvel ID",
  renameType: "{id} : les objets de type {type} ne peuvent pas \xEAtre renomm\xE9s",
  renameDbName: "{id} enregistre sous le nom en BD {name} - le nouvel objet utilise le m\xEAme nom, son historique n'est ni copi\xE9 ni supprim\xE9",
  logRenamed: "Renomm\xE9 : {from} \u2192 {to} ({values} valeurs, {aliases} alias, {enums} pi\xE8ces/fonctions)",
  logRenameHistoryDeleted: "Historique de {count} anciens ID supprim\xE9 (sauvegarde : {dir})",
  aliasTargetMissing: "L'alias n'existe pas",
  invalidId: `ID d'objet invalide "{value}"`,
  invalidExpression: `La formule "{value}" n'est pas autoris\xE9e : {reason}`,
  logStart: "Ex\xE9cution d\xE9marr\xE9e : {objects} nouveaux objets, {targets} cibles d'historique, {settings} param\xE8tres",
  logObjects: "{count} objets cr\xE9\xE9s",
  logObjectsDeleted: "{count} objets supprim\xE9s (dans la sauvegarde de l'ex\xE9cution)",
  logTask: "{written} valeurs \xE9crites, {existing} existaient d\xE9j\xE0, {overlap} \xE9cart\xE9es (chevauchement), {read} lues - {seconds} s",
  logTaskProgress: "jusqu'au {day} : {written} valeurs \xE9crites jusqu'ici",
  logNoHistory: "{count} cibles sans historique dans leurs sources",
  logSettings: "Param\xE8tres \xE9crits : {targets} cibles, {sources} sources modifi\xE9es",
  logAliases: "{count} alias r\xE9affect\xE9s",
  logDbName: `{instance} l'enregistre d\xE9sormais sous "{to}" (avant "{from}"), {written} valeurs d\xE9plac\xE9es`,
  dbNameNoSettings: "{instance} n'a pas de param\xE8tres sur cet objet",
  dbNameUnchanged: 'Le nom en BD reste "{name}"',
  dbNameNoMove: "{instance} : seul le param\xE8tre change - le migrateur ne d\xE9place les valeurs que pour {history}",
  dbNameInstance: "Pas une instance d'enregistrement : {instance}",
  logCatchUp: "{written} valeurs rattrap\xE9es que la source a enregistr\xE9es pendant la copie",
  logDone: "Termin\xE9 : {written} valeurs \xE9crites, {existing} existaient d\xE9j\xE0 - {seconds} s",
  logStopped: 'Arr\xEAt\xE9 - un nouveau "\xC9crire" reprend, les valeurs d\xE9j\xE0 pr\xE9sentes sont ignor\xE9es',
  logFailed: "\xC9chec : {error}",
  logAbort: "Interruption : l'ex\xE9cution s'arr\xEAte et est annul\xE9e",
  logRolledBack: "Annul\xE9 : {history} historiques retir\xE9s, {restored} objets restaur\xE9s, {deleted} supprim\xE9s"
};
var fr_default = texts;
//# sourceMappingURL=fr.js.map
