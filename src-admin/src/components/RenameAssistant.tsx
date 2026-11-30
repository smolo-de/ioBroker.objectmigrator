import {
    Alert,
    Button,
    Checkbox,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    FormControlLabel,
    LinearProgress,
    TextField,
} from '@mui/material';
import React from 'react';
import { formatMessage, type Message } from '../../../src/lib/messages';
import type { MigrationPlan } from '../../../src/lib/migration/types';
import type { Connection } from '../connection';
import { language, t, type TextKey } from '../i18n';

/** Answer of rename.preview */
interface Preview {
    objects: { from: string; to: string; type: string; history: boolean; sharedDbName?: string }[];
    aliases: string[];
    enums: string[];
    errors: Message[];
    warnings: Message[];
    references: { id: string; kind: string; location: string; name?: string; count: number }[];
    plan?: MigrationPlan;
}

const LIST_MAX = 100;

/**
 * Rename assistant (EM-16): old ID → new ID, what moves along (value, history, aliases, rooms),
 * keep or delete the old object (optionally its history). "Prüfen" opens the normal check of the
 * plan, from there it is written - "Lauf zurücknehmen" brings everything back.
 *
 * @param props - component props
 * @param props.socket - connection to the adapter
 * @param props.from - preselected old ID (the selected object)
 * @param props.disabled - a migration is running
 * @param props.onCheck - opens the check of the built plan
 * @param props.onClose - closes the window
 */
export function RenameAssistant(props: {
    socket: Connection;
    from: string;
    disabled?: boolean;
    onCheck: (plan: MigrationPlan) => void;
    onClose: () => void;
}): React.JSX.Element {
    const [from, setFrom] = React.useState(props.from);
    const [to, setTo] = React.useState(props.from);
    const [value, setValue] = React.useState(true);
    const [history, setHistory] = React.useState(true);
    const [aliases, setAliases] = React.useState(true);
    const [enums, setEnums] = React.useState(true);
    const [deleteOld, setDeleteOld] = React.useState(false);
    const [deleteOldHistory, setDeleteOldHistory] = React.useState(false);
    const [preview, setPreview] = React.useState<Preview>();
    const [busy, setBusy] = React.useState(false);
    const [error, setError] = React.useState<string>();

    const options = { from: from.trim(), to: to.trim(), value, history, aliases, enums, deleteOld, deleteOldHistory };
    const key = JSON.stringify(options);
    React.useEffect(() => {
        setPreview(undefined);
        setError(undefined);
        if (!options.from || !options.to || options.from === options.to) {
            return;
        }
        let cancelled = false;
        const timer = setTimeout(() => {
            setBusy(true);
            props.socket
                .send<Preview>('rename.preview', options)
                .then(p => !cancelled && setPreview(p))
                .catch(e => !cancelled && setError((e as Error).message))
                .finally(() => !cancelled && setBusy(false));
        }, 400);
        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [key]);

    const check = (o: boolean, set: (v: boolean) => void, label: TextKey, help?: TextKey): React.JSX.Element => (
        <FormControlLabel
            control={
                <Checkbox
                    size="small"
                    checked={o}
                    onChange={e => set(e.target.checked)}
                />
            }
            label={
                <span title={help ? t(help) : undefined}>
                    {t(label)}
                    {help ? ' ⓘ' : ''}
                </span>
            }
        />
    );
    const msg = (m: Message): string => formatMessage(m, language());
    const withHistory = preview?.objects.filter(o => o.history && !o.sharedDbName).length ?? 0;

    return (
        <Dialog
            open
            fullWidth
            maxWidth="md"
            onClose={props.onClose}
        >
            <DialogTitle>✎ {t('renTitle')}</DialogTitle>
            <DialogContent>
                <DialogContentText sx={{ mb: 2 }}>{t('renIntro')}</DialogContentText>
                <div className="om-rename-ids">
                    <TextField
                        size="small"
                        fullWidth
                        label={t('renFrom')}
                        value={from}
                        onChange={e => setFrom(e.target.value)}
                    />
                    <span>→</span>
                    <TextField
                        size="small"
                        fullWidth
                        autoFocus
                        label={t('renTo')}
                        value={to}
                        onChange={e => setTo(e.target.value)}
                    />
                </div>
                <h4>{t('renWhat')}</h4>
                <div className="om-rename-options">
                    {check(value, setValue, 'renValue', 'renValueHelp')}
                    {check(history, setHistory, 'renHistory', 'renHistoryHelp')}
                    {check(aliases, setAliases, 'renAliases', 'renAliasesHelp')}
                    {check(enums, setEnums, 'renEnums', 'renEnumsHelp')}
                </div>
                <h4>{t('renOld')}</h4>
                <div className="om-rename-options">
                    <FormControlLabel
                        control={
                            <Checkbox
                                size="small"
                                checked={deleteOld}
                                onChange={e => setDeleteOld(e.target.checked)}
                            />
                        }
                        label={t('renDeleteOld')}
                    />
                    {deleteOld &&
                        check(deleteOldHistory, setDeleteOldHistory, 'renDeleteOldHistory', 'renDeleteOldHistoryHelp')}
                </div>
                {busy && <LinearProgress />}
                {error && <Alert severity="error">{error}</Alert>}
                {preview && (
                    <>
                        {preview.errors.map((e, i) => (
                            <Alert
                                key={`e${i}`}
                                severity="error"
                            >
                                {msg(e)}
                            </Alert>
                        ))}
                        {preview.warnings.map((w, i) => (
                            <Alert
                                key={`w${i}`}
                                severity="warning"
                            >
                                {msg(w)}
                            </Alert>
                        ))}
                        {preview.objects.length > 0 && (
                            <>
                                <h4>
                                    {t('renObjects', { n: preview.objects.length })}
                                    {history && withHistory ? ` · ${t('renWithHistory', { n: withHistory })}` : ''}
                                </h4>
                                <div className="om-check-list">
                                    {preview.objects.slice(0, LIST_MAX).map(o => (
                                        <div key={o.from}>
                                            {o.from} → <b>{o.to}</b>
                                            {o.history && (o.sharedDbName ? ` (DB: ${o.sharedDbName})` : ' 📈')}
                                        </div>
                                    ))}
                                    {preview.objects.length > LIST_MAX && (
                                        <div>… +{preview.objects.length - LIST_MAX}</div>
                                    )}
                                </div>
                            </>
                        )}
                        {aliases && preview.aliases.length > 0 && (
                            <>
                                <h4>{t('renAliasList', { n: preview.aliases.length })}</h4>
                                <div className="om-check-list">
                                    {preview.aliases.slice(0, LIST_MAX).map(id => (
                                        <div key={id}>{id}</div>
                                    ))}
                                </div>
                            </>
                        )}
                        {enums && preview.enums.length > 0 && (
                            <>
                                <h4>{t('renEnumList', { n: preview.enums.length })}</h4>
                                <div className="om-check-list">
                                    {preview.enums.map(id => (
                                        <div key={id}>{id}</div>
                                    ))}
                                </div>
                            </>
                        )}
                        {preview.references.length > 0 && (
                            <Alert
                                severity="warning"
                                sx={{ mt: 1 }}
                            >
                                {t('renRefs', { n: preview.references.length })}
                                <div className="om-check-list">
                                    {preview.references.slice(0, LIST_MAX).map((r, i) => (
                                        <div key={i}>
                                            {r.kind}: {r.name ?? r.location} – {r.id} ({r.count}×)
                                        </div>
                                    ))}
                                </div>
                            </Alert>
                        )}
                        {deleteOld && (
                            <Alert
                                severity="info"
                                sx={{ mt: 1 }}
                            >
                                {deleteOldHistory ? t('renDeleteInfoHistory') : t('renDeleteInfo')}
                            </Alert>
                        )}
                    </>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={props.onClose}>{t('cancel')}</Button>
                <Button
                    variant="contained"
                    disabled={props.disabled || busy || !preview?.plan}
                    onClick={() => preview?.plan && props.onCheck(preview.plan)}
                >
                    {t('renCheck')}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
