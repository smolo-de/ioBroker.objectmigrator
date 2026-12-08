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
var es_exports = {};
__export(es_exports, {
  default: () => es_default
});
module.exports = __toCommonJS(es_exports);
const texts = {
  basePathNotAlias: 'La ruta debe empezar por "alias.0"',
  basePathEmptySegment: "Parte vac\xEDa en la posici\xF3n {pos}",
  basePathForbidden: 'La parte "{part}" contiene caracteres no permitidos',
  draftDuplicate: "El ID se usa dos veces en el borrador",
  draftTypeConflict: "Ya existe como {type}",
  draftNoSource: "Sin origen: se crea sin alias.id - no entrega valores hasta que se vincule un origen",
  sourceMissing: "El origen {source} no existe",
  targetMissing: "El destino no existe y no forma parte del borrador",
  instanceMissingSkipped: "{key}: la instancia {instance} no est\xE1 instalada - omitido",
  instanceMissingCopied: "{key}: la instancia {instance} no est\xE1 instalada - los ajustes se adoptan de todos modos",
  instanceDisabled: "{key}: la instancia {instance} est\xE1 desactivada",
  targetHasSettings: "{key}: el destino ya tiene ajustes - combinados, prevalece el origen",
  doubleLogging: "{key}: sigue activo en el origen - origen y destino registran ambos (registro doble)",
  lovelaceDuplicate: "{key}: misma entidad en origen y destino - cambie el nombre en el destino",
  historyNotRunning: "La instancia history {instance} no est\xE1 en ejecuci\xF3n",
  taskTargetTwice: "El destino se usa en m\xE1s de una tarea de historial",
  taskSourceTwice: "El origen {source} aparece dos veces",
  retentionDeletes: "La retenci\xF3n ({days} d\xEDas) eliminar\xEDa valores migrados - establezca otra retenci\xF3n (p. ej. 0 = conservar siempre)",
  aliasNotAlias: "Solo los objetos bajo alias.0 pueden tener un alias.id",
  renameMissing: "{id} no existe",
  renameArea: "{id}: solo se pueden renombrar objetos bajo alias.0 o 0_userdata.0 - los objetos de un adaptador los vuelve a crear el adaptador",
  renameInside: "{id}: el nuevo ID no puede ser el ID antiguo ni estar debajo de \xE9l",
  renameExists: "{id} ya existe - elija otro ID nuevo",
  renameType: "{id}: los objetos de tipo {type} no se pueden renombrar",
  renameDbName: "{id} registra con el nombre en BD {name} - el nuevo objeto usa el mismo nombre, su historial no se copia ni se elimina",
  logRenamed: "Renombrado: {from} \u2192 {to} ({values} valores, {aliases} alias, {enums} habitaciones/funciones)",
  logRenameHistoryDeleted: "Historial de {count} ID antiguos eliminado (copia de seguridad: {dir})",
  aliasTargetMissing: "El alias no existe",
  invalidId: 'ID de objeto no v\xE1lido "{value}"',
  invalidExpression: 'La f\xF3rmula "{value}" no est\xE1 permitida: {reason}',
  logStart: "Ejecuci\xF3n iniciada: {objects} objetos nuevos, {targets} destinos de historial, {settings} ajustes",
  logObjects: "{count} objetos creados",
  logObjectsDeleted: "{count} objetos eliminados (en la copia de seguridad de la ejecuci\xF3n)",
  logTask: "{written} valores escritos, {existing} ya exist\xEDan, {overlap} descartados (solapamiento), {read} le\xEDdos - {seconds} s",
  logTaskProgress: "hasta {day}: {written} valores escritos hasta ahora",
  logNoHistory: "{count} destinos sin historial en sus or\xEDgenes",
  logSettings: "Ajustes escritos: {targets} destinos, {sources} or\xEDgenes modificados",
  logAliases: "{count} alias reasignados",
  logDbName: '{instance} ahora lo guarda como "{to}" (antes "{from}"), {written} valores movidos',
  dbNameNoSettings: "{instance} no tiene ajustes en este objeto",
  dbNameUnchanged: 'El nombre en BD sigue siendo "{name}"',
  dbNameNoMove: "{instance}: solo cambia el ajuste - el migrador solo mueve valores para {history}",
  dbNameInstance: "No es una instancia de registro: {instance}",
  logCatchUp: "{written} valores recuperados que el origen registr\xF3 mientras se copiaba",
  logDone: "Terminado: {written} valores escritos, {existing} ya exist\xEDan - {seconds} s",
  logStopped: 'Detenido - volver a "Escribir" contin\xFAa, los valores que ya existen se omiten',
  logFailed: "Error: {error}",
  logAbort: "Aborto: la ejecuci\xF3n se detiene y se revierte",
  logRolledBack: "Revertido: {history} historiales quitados, {restored} objetos restaurados, {deleted} eliminados"
};
var es_default = texts;
//# sourceMappingURL=es.js.map
