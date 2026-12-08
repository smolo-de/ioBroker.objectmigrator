/*
 * Values from messages of the admin tab and from the instance settings - checked before they are used
 * (IDs, file paths, numbers). Nothing in a message is trusted.
 */
import type { Period, ThinRule } from './history/maintenance';
import { isValidId } from './migration/MigrationRunner';

/** Folder of the history backups in the files of the instance */
export const HISTORY_BACKUP_DIR = 'history-backups';

/**
 * IDs of a message - only valid object IDs, at most 2000
 *
 * @param ids - IDs from a message
 */
export function idList(ids: unknown): string[] {
    if (!Array.isArray(ids)) {
        return [];
    }
    return ids.filter(isValidId).slice(0, 2000);
}

/**
 * A backup folder from the tab - only below the backup folder, no path parts
 *
 * @param dir - folder
 */
export function backupDirOf(dir: unknown): string {
    const d = typeof dir === 'string' ? dir : '';
    if (!d.startsWith(`${HISTORY_BACKUP_DIR}/`) || d.includes('..') || d.split('/').length !== 2) {
        throw new Error('Invalid backup folder');
    }
    return d;
}

/**
 * A file name of a backup: no path parts
 *
 * @param name - file name
 */
export const isBackupName = (name: string): boolean => /^[\w.-]+\.json$/.test(name) && !name.startsWith('.');

/** Timestamp for folder names */
export const stamp = (): string => new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');

/**
 * A period from the tab: only numbers, open ends allowed
 *
 * @param p - period
 */
export function periodOf(p: Period | undefined): Period {
    const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
    return { start: num(p?.start), end: num(p?.end) };
}

/**
 * Thinning rules from the tab: only known fields with sensible numbers
 *
 * @param r - rules
 */
export function thinRuleOf(r: ThinRule | undefined): ThinRule {
    const pos = (v: unknown): number | undefined =>
        typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : undefined;
    return {
        round: pos(r?.round),
        changesOnly: !!r?.changesOnly,
        deadband: pos(r?.deadband),
        intervalMs: pos(r?.intervalMs),
        keep: r?.keep === 'first' || r?.keep === 'minmax' ? r.keep : 'avg',
    };
}

/**
 * A whole number from the settings, limited to min … max (fallback when it is no number)
 *
 * @param value - value of the setting
 * @param min - smallest value
 * @param max - largest value
 * @param fallback - value when the setting is empty or no number
 */
export function clampInt(value: unknown, min: number, max: number, fallback: number): number {
    const n = Math.round(Number(value));
    if (value === '' || value === null || value === undefined || !Number.isFinite(n)) {
        return fallback;
    }
    return Math.min(max, Math.max(min, n));
}
