/*
 * Messages of "Prüfen" and the create mode: the backend sends only a code and arguments,
 * the admin tab shows them in the language of the system (11 languages, src/lib/messages/<lang>.ts). The English text is also used
 * for the log of the adapter.
 */

import en from './messages/en';
import de from './messages/de';
import ru from './messages/ru';
import pt from './messages/pt';
import nl from './messages/nl';
import fr from './messages/fr';
import it from './messages/it';
import es from './messages/es';
import pl from './messages/pl';
import uk from './messages/uk';
import zhCn from './messages/zh-cn';

/** Codes of all messages */
export type MessageCode =
    | 'basePathNotAlias'
    | 'basePathEmptySegment'
    | 'basePathForbidden'
    | 'draftDuplicate'
    | 'draftTypeConflict'
    | 'draftNoSource'
    | 'sourceMissing'
    | 'targetMissing'
    | 'instanceMissingSkipped'
    | 'instanceMissingCopied'
    | 'instanceDisabled'
    | 'targetHasSettings'
    | 'doubleLogging'
    | 'lovelaceDuplicate'
    | 'historyNotRunning'
    | 'taskTargetTwice'
    | 'taskSourceTwice'
    | 'retentionDeletes'
    | 'aliasNotAlias'
    | 'aliasTargetMissing'
    | 'invalidId'
    | 'invalidExpression'
    | 'renameMissing'
    | 'renameArea'
    | 'renameInside'
    | 'renameExists'
    | 'renameType'
    | 'renameDbName'
    // log of a run ("Schreiben")
    | 'logStart'
    | 'logObjects'
    | 'logObjectsDeleted'
    | 'logRenamed'
    | 'logRenameHistoryDeleted'
    | 'logTask'
    | 'logTaskProgress'
    | 'logNoHistory'
    | 'logSettings'
    | 'logAliases'
    | 'logDbName'
    | 'dbNameNoSettings'
    | 'dbNameUnchanged'
    | 'dbNameNoMove'
    | 'dbNameInstance'
    | 'logCatchUp'
    | 'logDone'
    | 'logStopped'
    | 'logFailed'
    | 'logAbort'
    | 'logRolledBack';

/** One message: code, the object it belongs to and the values for the text */
export interface Message {
    /** What happened */
    code: MessageCode;
    /** Object (target or source) the message belongs to - used for grouping */
    id?: string;
    /** Values for the text */
    args?: Record<string, string | number>;
}

type Texts = Record<MessageCode, string>;

/** Texts per ioBroker language (src/lib/messages/<lang>.ts) - a missing one falls back to English */
const texts: Record<string, Partial<Texts>> = { en, de, ru, pt, nl, fr, it, es, pl, uk, 'zh-cn': zhCn };

/**
 * Text of a message in a language (en for all others)
 *
 * @param m - message
 * @param lang - language
 */
export function formatMessage(m: Message, lang = 'en'): string {
    const template = texts[lang]?.[m.code] ?? en[m.code] ?? m.code;
    return template.replace(/\{(\w+)\}/g, (_, k: string) => String(m.args?.[k] ?? ''));
}

/**
 * Message with its object, for the log: `alias.0.x: text`
 *
 * @param m - message
 */
export function logText(m: Message): string {
    return m.id ? `${m.id}: ${formatMessage(m)}` : formatMessage(m);
}
