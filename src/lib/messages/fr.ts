/* Texts of the messages in fr - generated from the translations, en is the reference */
import type { MessageCode } from '../messages';

const texts: Partial<Record<MessageCode, string>> = {
    basePathNotAlias: 'Le chemin doit commencer par "alias.0"',
    basePathEmptySegment: 'Partie vide à la position {pos}',
    basePathForbidden: 'La partie "{part}" contient des caractères interdits',
    draftDuplicate: "L'ID est utilisé deux fois dans le brouillon",
    draftTypeConflict: 'Existe déjà en tant que {type}',
    draftNoSource: "Pas de source : créé sans alias.id - ne fournit aucune valeur tant qu'aucune source n'est liée",
    sourceMissing: "La source {source} n'existe pas",
    targetMissing: "La cible n'existe pas et ne fait pas partie du brouillon",
    instanceMissingSkipped: "{key} : l'instance {instance} n'est pas installée - ignoré",
    instanceMissingCopied: "{key} : l'instance {instance} n'est pas installée - les paramètres sont repris quand même",
    instanceDisabled: "{key} : l'instance {instance} est désactivée",
    targetHasSettings: "{key} : la cible a déjà des paramètres - fusionnés, la source l'emporte",
    doubleLogging:
        '{key} : reste actif sur la source - la source et la cible enregistrent toutes les deux (double enregistrement)',
    lovelaceDuplicate: '{key} : même entité sur la source et la cible - modifiez le nom sur la cible',
    historyNotRunning: "L'instance history {instance} ne fonctionne pas",
    taskTargetTwice: "La cible est utilisée dans plus d'une tâche d'historique",
    taskSourceTwice: 'La source {source} est listée deux fois',
    retentionDeletes:
        'La conservation ({days} jours) supprimerait des valeurs migrées - définissez une autre conservation (p. ex. 0 = conserver indéfiniment)',
    aliasNotAlias: 'Seuls les objets sous alias.0 peuvent recevoir un alias.id',
    renameMissing: "{id} n'existe pas",
    renameArea:
        "{id} : seuls les objets sous alias.0 ou 0_userdata.0 peuvent être renommés - les objets d'un adaptateur sont recréés par l'adaptateur",
    renameInside: "{id} : le nouvel ID ne doit pas être l'ancien ID ni se trouver en dessous",
    renameExists: '{id} existe déjà - choisissez un autre nouvel ID',
    renameType: '{id} : les objets de type {type} ne peuvent pas être renommés',
    renameDbName:
        "{id} enregistre sous le nom en BD {name} - le nouvel objet utilise le même nom, son historique n'est ni copié ni supprimé",
    logRenamed: 'Renommé : {from} → {to} ({values} valeurs, {aliases} alias, {enums} pièces/fonctions)',
    logRenameHistoryDeleted: 'Historique de {count} anciens ID supprimé (sauvegarde : {dir})',
    aliasTargetMissing: "L'alias n'existe pas",
    invalidId: 'ID d\'objet invalide "{value}"',
    invalidExpression: 'La formule "{value}" n\'est pas autorisée : {reason}',
    logStart: "Exécution démarrée : {objects} nouveaux objets, {targets} cibles d'historique, {settings} paramètres",
    logObjects: '{count} objets créés',
    logObjectsDeleted: "{count} objets supprimés (dans la sauvegarde de l'exécution)",
    logTask:
        '{written} valeurs écrites, {existing} existaient déjà, {overlap} écartées (chevauchement), {read} lues - {seconds} s',
    logTaskProgress: "jusqu'au {day} : {written} valeurs écrites jusqu'ici",
    logNoHistory: '{count} cibles sans historique dans leurs sources',
    logSettings: 'Paramètres écrits : {targets} cibles, {sources} sources modifiées',
    logAliases: '{count} alias réaffectés',
    logDbName: '{instance} l\'enregistre désormais sous "{to}" (avant "{from}"), {written} valeurs déplacées',
    dbNameNoSettings: "{instance} n'a pas de paramètres sur cet objet",
    dbNameUnchanged: 'Le nom en BD reste "{name}"',
    dbNameNoMove: '{instance} : seul le paramètre change - le migrateur ne déplace les valeurs que pour {history}',
    dbNameInstance: "Pas une instance d'enregistrement : {instance}",
    logCatchUp: '{written} valeurs rattrapées que la source a enregistrées pendant la copie',
    logDone: 'Terminé : {written} valeurs écrites, {existing} existaient déjà - {seconds} s',
    logStopped: 'Arrêté - un nouveau "Écrire" reprend, les valeurs déjà présentes sont ignorées',
    logFailed: 'Échec : {error}',
    logAbort: "Interruption : l'exécution s'arrête et est annulée",
    logRolledBack: 'Annulé : {history} historiques retirés, {restored} objets restaurés, {deleted} supprimés',
};

export default texts;
