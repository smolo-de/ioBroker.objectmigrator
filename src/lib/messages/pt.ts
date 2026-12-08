/* Texts of the messages in pt - generated from the translations, en is the reference */
import type { MessageCode } from '../messages';

const texts: Partial<Record<MessageCode, string>> = {
    basePathNotAlias: 'O caminho tem de começar por "alias.0"',
    basePathEmptySegment: 'Parte vazia na posição {pos}',
    basePathForbidden: 'A parte "{part}" contém caracteres proibidos',
    draftDuplicate: 'O ID é usado duas vezes no rascunho',
    draftTypeConflict: 'Já existe como {type}',
    draftNoSource: 'Sem origem: criado sem alias.id - não fornece valores até uma origem ser vinculada',
    sourceMissing: 'A origem {source} não existe',
    targetMissing: 'O destino não existe e não faz parte do rascunho',
    instanceMissingSkipped: '{key}: a instância {instance} não está instalada - ignorado',
    instanceMissingCopied:
        '{key}: a instância {instance} não está instalada - as configurações são transferidas mesmo assim',
    instanceDisabled: '{key}: a instância {instance} está desativada',
    targetHasSettings: '{key}: o destino já tem configurações - combinadas, a origem prevalece',
    doubleLogging: '{key}: continua ativo na origem - origem e destino registam ambos (registo duplo)',
    lovelaceDuplicate: '{key}: mesma entidade na origem e no destino - altere o nome no destino',
    historyNotRunning: 'A instância de histórico {instance} não está em execução',
    taskTargetTwice: 'O destino é usado em mais do que uma tarefa de histórico',
    taskSourceTwice: 'A origem {source} está listada duas vezes',
    retentionDeletes:
        'A retenção ({days} dias) apagaria valores migrados - defina outra retenção (p. ex. 0 = guardar para sempre)',
    aliasNotAlias: 'Apenas objetos abaixo de alias.0 podem receber um alias.id',
    renameMissing: '{id} não existe',
    renameArea:
        '{id}: apenas objetos abaixo de alias.0 ou 0_userdata.0 podem ser renomeados - os objetos de um adaptador são criados novamente pelo adaptador',
    renameInside: '{id}: o novo ID não pode ser o ID antigo nem estar abaixo dele',
    renameExists: '{id} já existe - escolha outro novo ID',
    renameType: '{id}: objetos do tipo {type} não podem ser renomeados',
    renameDbName:
        '{id} regista com o nome na BD {name} - o novo objeto usa o mesmo nome, o seu histórico não é copiado nem apagado',
    logRenamed: 'Renomeado: {from} → {to} ({values} valores, {aliases} aliases, {enums} divisões/funções)',
    logRenameHistoryDeleted: 'Histórico de {count} IDs antigos apagado (backup: {dir})',
    aliasTargetMissing: 'O alias não existe',
    invalidId: 'ID de objeto inválido "{value}"',
    invalidExpression: 'A fórmula "{value}" não é permitida: {reason}',
    logStart: 'Execução iniciada: {objects} novos objetos, {targets} destinos de histórico, {settings} configurações',
    logObjects: '{count} objetos criados',
    logObjectsDeleted: '{count} objetos apagados (no backup da execução)',
    logTask:
        '{written} valores gravados, {existing} já existiam, {overlap} omitidos (sobreposição), {read} lidos - {seconds} s',
    logTaskProgress: 'até {day}: {written} valores gravados até agora',
    logNoHistory: '{count} destinos sem histórico nas suas origens',
    logSettings: 'Configurações gravadas: {targets} destinos, {sources} origens alteradas',
    logAliases: '{count} aliases remapeados',
    logDbName: '{instance} guarda agora como "{to}" (antes "{from}"), {written} valores movidos',
    dbNameNoSettings: '{instance} não tem configurações neste objeto',
    dbNameUnchanged: 'O nome na BD continua "{name}"',
    dbNameNoMove: '{instance}: só a configuração muda - o migrador move valores apenas para {history}',
    dbNameInstance: 'Não é uma instância de registo: {instance}',
    logCatchUp: '{written} valores recuperados que a origem registou enquanto a execução copiava',
    logDone: 'Concluído: {written} valores gravados, {existing} já existiam - {seconds} s',
    logStopped: 'Parado - "Gravar" novamente continua, os valores que já existem são ignorados',
    logFailed: 'Falhou: {error}',
    logAbort: 'Abortar: a execução para e é revertida',
    logRolledBack: 'Revertido: {history} históricos removidos, {restored} objetos restaurados, {deleted} apagados',
};

export default texts;
