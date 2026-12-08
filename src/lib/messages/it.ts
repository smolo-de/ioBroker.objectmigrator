/* Texts of the messages in it - generated from the translations, en is the reference */
import type { MessageCode } from '../messages';

const texts: Partial<Record<MessageCode, string>> = {
    basePathNotAlias: 'Il percorso deve iniziare con "alias.0"',
    basePathEmptySegment: 'Parte vuota alla posizione {pos}',
    basePathForbidden: 'La parte "{part}" contiene caratteri non consentiti',
    draftDuplicate: "L'ID è usato due volte nella bozza",
    draftTypeConflict: 'Esiste già come {type}',
    draftNoSource: "Nessuna origine: creato senza alias.id - non fornisce valori finché non viene collegata un'origine",
    sourceMissing: "L'origine {source} non esiste",
    targetMissing: 'La destinazione non esiste e non fa parte della bozza',
    instanceMissingSkipped: "{key}: l'istanza {instance} non è installata - saltato",
    instanceMissingCopied: "{key}: l'istanza {instance} non è installata - le impostazioni vengono riprese comunque",
    instanceDisabled: "{key}: l'istanza {instance} è disattivata",
    targetHasSettings: "{key}: la destinazione ha già impostazioni - unite, prevale l'origine",
    doubleLogging:
        "{key}: resta attivo sull'origine - origine e destinazione registrano entrambe (doppia registrazione)",
    lovelaceDuplicate: '{key}: stessa entità su origine e destinazione - cambia il nome sulla destinazione',
    historyNotRunning: "L'istanza history {instance} non è in esecuzione",
    taskTargetTwice: "La destinazione è usata in più di un'attività di storico",
    taskSourceTwice: "L'origine {source} è elencata due volte",
    retentionDeletes:
        "La conservazione ({days} giorni) eliminerebbe valori migrati - imposta un'altra conservazione (es. 0 = conserva per sempre)",
    aliasNotAlias: 'Solo gli oggetti sotto alias.0 possono avere un alias.id',
    renameMissing: '{id} non esiste',
    renameArea:
        "{id}: si possono rinominare solo oggetti sotto alias.0 o 0_userdata.0 - gli oggetti di un adattatore vengono ricreati dall'adattatore",
    renameInside: '{id}: il nuovo ID non deve essere il vecchio ID né trovarsi sotto di esso',
    renameExists: '{id} esiste già - scegli un altro nuovo ID',
    renameType: '{id}: gli oggetti di tipo {type} non possono essere rinominati',
    renameDbName:
        '{id} registra con il nome DB {name} - il nuovo oggetto usa lo stesso nome, il suo storico non viene né copiato né eliminato',
    logRenamed: 'Rinominato: {from} → {to} ({values} valori, {aliases} alias, {enums} stanze/funzioni)',
    logRenameHistoryDeleted: 'Storico di {count} vecchi ID eliminato (backup: {dir})',
    aliasTargetMissing: "L'alias non esiste",
    invalidId: 'ID oggetto non valido "{value}"',
    invalidExpression: 'La formula "{value}" non è consentita: {reason}',
    logStart: 'Esecuzione avviata: {objects} nuovi oggetti, {targets} destinazioni di storico, {settings} impostazioni',
    logObjects: '{count} oggetti creati',
    logObjectsDeleted: "{count} oggetti eliminati (nel backup dell'esecuzione)",
    logTask:
        '{written} valori scritti, {existing} esistevano già, {overlap} esclusi (sovrapposizione), {read} letti - {seconds} s',
    logTaskProgress: 'fino al {day}: {written} valori scritti finora',
    logNoHistory: '{count} destinazioni senza storico nelle loro origini',
    logSettings: 'Impostazioni scritte: {targets} destinazioni, {sources} origini modificate',
    logAliases: '{count} alias riassegnati',
    logDbName: '{instance} ora lo salva come "{to}" (prima "{from}"), {written} valori spostati',
    dbNameNoSettings: '{instance} non ha impostazioni su questo oggetto',
    dbNameUnchanged: 'Il nome DB resta "{name}"',
    dbNameNoMove: "{instance}: cambia solo l'impostazione - il migratore sposta valori solo per {history}",
    dbNameInstance: "Non è un'istanza di registrazione: {instance}",
    logCatchUp: "{written} valori recuperati che l'origine ha registrato durante la copia",
    logDone: 'Terminato: {written} valori scritti, {existing} esistevano già - {seconds} s',
    logStopped: 'Fermato - un nuovo "Scrivi" riprende, i valori già presenti vengono saltati',
    logFailed: 'Non riuscito: {error}',
    logAbort: "Interruzione: l'esecuzione si ferma e viene ripristinata",
    logRolledBack: 'Ripristinato: {history} storici rimossi, {restored} oggetti ripristinati, {deleted} eliminati',
};

export default texts;
