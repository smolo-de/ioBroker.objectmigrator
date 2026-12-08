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
var pt_exports = {};
__export(pt_exports, {
  default: () => pt_default
});
module.exports = __toCommonJS(pt_exports);
const texts = {
  basePathNotAlias: 'O caminho tem de come\xE7ar por "alias.0"',
  basePathEmptySegment: "Parte vazia na posi\xE7\xE3o {pos}",
  basePathForbidden: 'A parte "{part}" cont\xE9m caracteres proibidos',
  draftDuplicate: "O ID \xE9 usado duas vezes no rascunho",
  draftTypeConflict: "J\xE1 existe como {type}",
  draftNoSource: "Sem origem: criado sem alias.id - n\xE3o fornece valores at\xE9 uma origem ser vinculada",
  sourceMissing: "A origem {source} n\xE3o existe",
  targetMissing: "O destino n\xE3o existe e n\xE3o faz parte do rascunho",
  instanceMissingSkipped: "{key}: a inst\xE2ncia {instance} n\xE3o est\xE1 instalada - ignorado",
  instanceMissingCopied: "{key}: a inst\xE2ncia {instance} n\xE3o est\xE1 instalada - as configura\xE7\xF5es s\xE3o transferidas mesmo assim",
  instanceDisabled: "{key}: a inst\xE2ncia {instance} est\xE1 desativada",
  targetHasSettings: "{key}: o destino j\xE1 tem configura\xE7\xF5es - combinadas, a origem prevalece",
  doubleLogging: "{key}: continua ativo na origem - origem e destino registam ambos (registo duplo)",
  lovelaceDuplicate: "{key}: mesma entidade na origem e no destino - altere o nome no destino",
  historyNotRunning: "A inst\xE2ncia de hist\xF3rico {instance} n\xE3o est\xE1 em execu\xE7\xE3o",
  taskTargetTwice: "O destino \xE9 usado em mais do que uma tarefa de hist\xF3rico",
  taskSourceTwice: "A origem {source} est\xE1 listada duas vezes",
  retentionDeletes: "A reten\xE7\xE3o ({days} dias) apagaria valores migrados - defina outra reten\xE7\xE3o (p. ex. 0 = guardar para sempre)",
  aliasNotAlias: "Apenas objetos abaixo de alias.0 podem receber um alias.id",
  renameMissing: "{id} n\xE3o existe",
  renameArea: "{id}: apenas objetos abaixo de alias.0 ou 0_userdata.0 podem ser renomeados - os objetos de um adaptador s\xE3o criados novamente pelo adaptador",
  renameInside: "{id}: o novo ID n\xE3o pode ser o ID antigo nem estar abaixo dele",
  renameExists: "{id} j\xE1 existe - escolha outro novo ID",
  renameType: "{id}: objetos do tipo {type} n\xE3o podem ser renomeados",
  renameDbName: "{id} regista com o nome na BD {name} - o novo objeto usa o mesmo nome, o seu hist\xF3rico n\xE3o \xE9 copiado nem apagado",
  logRenamed: "Renomeado: {from} \u2192 {to} ({values} valores, {aliases} aliases, {enums} divis\xF5es/fun\xE7\xF5es)",
  logRenameHistoryDeleted: "Hist\xF3rico de {count} IDs antigos apagado (backup: {dir})",
  aliasTargetMissing: "O alias n\xE3o existe",
  invalidId: 'ID de objeto inv\xE1lido "{value}"',
  invalidExpression: 'A f\xF3rmula "{value}" n\xE3o \xE9 permitida: {reason}',
  logStart: "Execu\xE7\xE3o iniciada: {objects} novos objetos, {targets} destinos de hist\xF3rico, {settings} configura\xE7\xF5es",
  logObjects: "{count} objetos criados",
  logObjectsDeleted: "{count} objetos apagados (no backup da execu\xE7\xE3o)",
  logTask: "{written} valores gravados, {existing} j\xE1 existiam, {overlap} omitidos (sobreposi\xE7\xE3o), {read} lidos - {seconds} s",
  logTaskProgress: "at\xE9 {day}: {written} valores gravados at\xE9 agora",
  logNoHistory: "{count} destinos sem hist\xF3rico nas suas origens",
  logSettings: "Configura\xE7\xF5es gravadas: {targets} destinos, {sources} origens alteradas",
  logAliases: "{count} aliases remapeados",
  logDbName: '{instance} guarda agora como "{to}" (antes "{from}"), {written} valores movidos',
  dbNameNoSettings: "{instance} n\xE3o tem configura\xE7\xF5es neste objeto",
  dbNameUnchanged: 'O nome na BD continua "{name}"',
  dbNameNoMove: "{instance}: s\xF3 a configura\xE7\xE3o muda - o migrador move valores apenas para {history}",
  dbNameInstance: "N\xE3o \xE9 uma inst\xE2ncia de registo: {instance}",
  logCatchUp: "{written} valores recuperados que a origem registou enquanto a execu\xE7\xE3o copiava",
  logDone: "Conclu\xEDdo: {written} valores gravados, {existing} j\xE1 existiam - {seconds} s",
  logStopped: 'Parado - "Gravar" novamente continua, os valores que j\xE1 existem s\xE3o ignorados',
  logFailed: "Falhou: {error}",
  logAbort: "Abortar: a execu\xE7\xE3o para e \xE9 revertida",
  logRolledBack: "Revertido: {history} hist\xF3ricos removidos, {restored} objetos restaurados, {deleted} apagados"
};
var pt_default = texts;
//# sourceMappingURL=pt.js.map
