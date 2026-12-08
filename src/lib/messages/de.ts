/* Texts of the messages in de - generated from the translations, en is the reference */
import type { MessageCode } from '../messages';

const texts: Partial<Record<MessageCode, string>> = {
    basePathNotAlias: 'Der Pfad muss mit „alias.0“ beginnen',
    basePathEmptySegment: 'Leerer Teil an Position {pos}',
    basePathForbidden: 'Teil „{part}“ enthält verbotene Zeichen',
    draftDuplicate: 'Die ID kommt im Entwurf doppelt vor',
    draftTypeConflict: 'Existiert schon als {type}',
    draftNoSource: 'Ohne Quelle: wird ohne alias.id angelegt und liefert keine Werte, bis eine Quelle verknüpft ist',
    sourceMissing: 'Quelle {source} existiert nicht',
    targetMissing: 'Ziel existiert nicht und ist nicht im Entwurf',
    instanceMissingSkipped: '{key}: Instanz {instance} ist nicht installiert – nicht übernommen',
    instanceMissingCopied: '{key}: Instanz {instance} ist nicht installiert – Einstellungen werden trotzdem übernommen',
    instanceDisabled: '{key}: Instanz {instance} ist ausgeschaltet',
    targetHasSettings: '{key}: das Ziel hat schon Einstellungen – zusammengeführt, die Quelle gewinnt',
    doubleLogging: '{key}: bleibt an der Quelle aktiv – Quelle und Ziel loggen doppelt',
    lovelaceDuplicate: '{key}: gleiche Entität an Quelle und Ziel – Namen am Ziel ändern',
    historyNotRunning: 'Die history-Instanz {instance} läuft nicht',
    taskTargetTwice: 'Das Ziel kommt in mehreren History-Aufgaben vor',
    taskSourceTwice: 'Quelle {source} ist doppelt aufgeführt',
    retentionDeletes:
        'Die Aufbewahrung ({days} Tage) würde migrierte Werte löschen – andere Aufbewahrung wählen (z. B. 0 = für immer)',
    aliasNotAlias: 'Nur Objekte unter alias.0 können eine alias.id bekommen',
    renameMissing: '{id} gibt es nicht',
    renameArea:
        '{id}: nur Objekte unter alias.0 oder 0_userdata.0 lassen sich umbenennen – Objekte eines Adapters legt der Adapter wieder an',
    renameInside: '{id}: die neue ID darf nicht die alte sein oder darunter liegen',
    renameExists: '{id} gibt es schon – andere neue ID wählen',
    renameType: '{id}: Objekte vom Typ {type} lassen sich nicht umbenennen',
    renameDbName:
        '{id} loggt unter dem DB-Namen {name} – das neue Objekt nutzt denselben Namen, die Historie wird weder kopiert noch gelöscht',
    logRenamed: 'Umbenannt: {from} → {to} ({values} Werte, {aliases} Aliase, {enums} Räume/Funktionen)',
    logRenameHistoryDeleted: 'Historie von {count} alten IDs gelöscht (Sicherung: {dir})',
    aliasTargetMissing: 'Den Alias gibt es nicht',
    invalidId: 'Ungültige Objekt-ID „{value}“',
    invalidExpression: 'Die Formel „{value}“ ist nicht erlaubt: {reason}',
    logStart: 'Lauf gestartet: {objects} neue Objekte, {targets} Ziele mit Historie, {settings} Einstellungen',
    logObjects: '{count} Objekte angelegt',
    logObjectsDeleted: '{count} Objekte gelöscht (in der Sicherung des Laufs)',
    logTask:
        '{written} Werte geschrieben, {existing} schon vorhanden, {overlap} ausgelassen (Überlappung), {read} gelesen – {seconds} s',
    logTaskProgress: 'bis {day}: bisher {written} Werte geschrieben',
    logNoHistory: '{count} Ziele ohne Historie an ihren Quellen',
    logSettings: 'Einstellungen geschrieben: {targets} Ziele, {sources} Quellen geändert',
    logAliases: '{count} Aliase umgehängt',
    logDbName: '{instance} speichert jetzt als „{to}“ (vorher „{from}“), {written} Werte umgezogen',
    dbNameNoSettings: '{instance} hat an diesem Objekt keine Einstellungen',
    dbNameUnchanged: 'Der DB-Name bleibt „{name}“',
    dbNameNoMove: '{instance}: nur die Einstellung ändert sich – Werte zieht der Migrator nur bei {history} um',
    dbNameInstance: 'Keine loggende Instanz: {instance}',
    logCatchUp: '{written} Werte nachgeholt, die die Quelle während des Kopierens geloggt hat',
    logDone: 'Fertig: {written} Werte geschrieben, {existing} schon vorhanden – {seconds} s',
    logStopped: 'Angehalten – erneutes „Schreiben“ setzt fort, vorhandene Werte werden übersprungen',
    logFailed: 'Fehlgeschlagen: {error}',
    logAbort: 'Abbruch: der Lauf hält an und wird zurückgenommen',
    logRolledBack:
        'Zurückgenommen: {history} Historien entfernt, {restored} Objekte wiederhergestellt, {deleted} gelöscht',
};

export default texts;
