/* Texts of the tab: one file per ioBroker language in i18n/<lang>.json (en is the reference) */

import de from './i18n/de.json';
import en from './i18n/en.json';
import es from './i18n/es.json';
import fr from './i18n/fr.json';
import it from './i18n/it.json';
import nl from './i18n/nl.json';
import pl from './i18n/pl.json';
import pt from './i18n/pt.json';
import ru from './i18n/ru.json';
import uk from './i18n/uk.json';
import zhCn from './i18n/zh-cn.json';

type Texts = typeof en;

/** Languages of ioBroker - the tab follows the language of the system (system.config) */
export const LANGUAGES = ['en', 'de', 'ru', 'pt', 'nl', 'fr', 'it', 'es', 'pl', 'uk', 'zh-cn'] as const;

/** Language of the tab */
export type Language = (typeof LANGUAGES)[number];

const TABLES: Record<Language, Partial<Texts>> = { en, de, ru, pt, nl, fr, it, es, pl, uk, 'zh-cn': zhCn };

/**
 * Language of the system as a language of the tab - unknown ones become English
 *
 * @param lang - common.language of system.config
 */
export function toLanguage(lang: unknown): Language {
    return (LANGUAGES as readonly string[]).includes(lang as string) ? (lang as Language) : 'en';
}

let current: Language = 'en';

/**
 * Sets the language (the one of the system); unknown languages become English
 *
 * @param lang - language
 */
export function setLanguage(lang: string): void {
    current = toLanguage(lang);
}

/** @returns the system language */
export function language(): Language {
    return current;
}

/**
 * Translates a key, `{name}` is replaced by `args.name`
 *
 * @param key - text key
 * @param args - replacements
 */
export function t(key: keyof Texts, args: Record<string, string | number> = {}): string {
    // a missing translation falls back to English
    const text = TABLES[current][key] ?? en[key];
    return text.replace(/\{(\w+)\}/g, (_, k: string) => String(args[k] ?? ''));
}

/** Text key */
export type TextKey = keyof Texts;

/** Locale for dates and numbers in the language of the system */
export function locale(): string {
    return current === 'en' ? 'en-GB' : current;
}
