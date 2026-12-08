import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    LinearProgress,
    List,
    ListItemButton,
    ListItemText,
    TextField,
} from '@mui/material';
import React from 'react';
import type { Connection } from '../connection';
import { language, t } from '../i18n';
import type { ObjInfo } from '../model';

const MAX = 300;
/** without a path the whole installation is searched - from this many letters on */
const MIN_ALL = 3;

/**
 * Name of an object in the language of the user
 *
 * @param obj
 */
function objName(obj: ObjInfo): string {
    const n = obj.common?.name;
    if (typeof n === 'string') {
        return n;
    }
    return n ? (n[language()] ?? n.en ?? '') : '';
}

/**
 * Selection of a state (instead of typing the ID): searches below a start path - or in all objects -
 * and filters by ID and name
 *
 * @param props - start path and callbacks
 * @param props.socket - connection
 * @param props.start - path to start with, e.g. the root of the source tree ('' = all objects)
 * @param props.onSelect - called with the chosen ID
 * @param props.onClose - dialog closed
 */
export function ObjectPicker(props: {
    socket: Connection;
    start: string;
    onSelect: (id: string) => void;
    onClose: () => void;
}): React.JSX.Element {
    const [path, setPath] = React.useState(props.start);
    const [filter, setFilter] = React.useState('');
    const [objects, setObjects] = React.useState<Record<string, ObjInfo>>();
    const [loading, setLoading] = React.useState(false);
    // several terms with , or | - one of them is enough (like the tree filter)
    const terms = filter
        .toLowerCase()
        .split(/[,|]/)
        .map(s => s.trim())
        .filter(Boolean);
    const all = !path.replace(/\.?\*?$/, '');
    const waitForText = all && filter.trim().length < MIN_ALL;

    React.useEffect(() => {
        if (waitForText) {
            return;
        }
        let cancelled = false;
        const timer = setTimeout(() => {
            setLoading(true);
            void props.socket
                .getStatesBelow(path)
                .then(o => !cancelled && setObjects(o))
                .catch(() => !cancelled && setObjects({}))
                .finally(() => !cancelled && setLoading(false));
        }, 300);
        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
        // the whole installation is read once, the filter works on it
        // (dependencies on purpose incomplete)
    }, [path, props.socket, waitForText]);

    const list = waitForText
        ? []
        : Object.entries(objects ?? {})
              .filter(
                  ([id, obj]) =>
                      !terms.length ||
                      terms.some(s => id.toLowerCase().includes(s) || objName(obj).toLowerCase().includes(s)),
              )
              .sort(([a], [b]) => a.localeCompare(b));

    return (
        <Dialog
            open
            fullWidth
            maxWidth="md"
            onClose={props.onClose}
        >
            <DialogTitle>{t('pickObject')}</DialogTitle>
            <DialogContent>
                <div className="om-muted">{t('pickIntro')}</div>
                <div className="om-row-fields">
                    <TextField
                        size="small"
                        margin="dense"
                        fullWidth
                        label={t('pickPath')}
                        placeholder={t('allObjects')}
                        helperText={t('pickPathHelp')}
                        value={path}
                        onChange={e => setPath(e.target.value.trim())}
                    />
                    <TextField
                        size="small"
                        margin="dense"
                        fullWidth
                        autoFocus
                        label={t('filterNameId')}
                        placeholder="temp, kuehl"
                        helperText={t('filterNameIdHelp')}
                        value={filter}
                        onChange={e => setFilter(e.target.value)}
                    />
                </div>
                {loading && <LinearProgress />}
                {waitForText && <div className="om-hint-box">{t('pickTypeMore', { n: MIN_ALL })}</div>}
                {!waitForText && !loading && objects && !list.length && (
                    <div className="om-hint-box">{t('pickNone')}</div>
                )}
                <List
                    dense
                    className="om-picker-list"
                >
                    {list.slice(0, MAX).map(([id, obj]) => (
                        <ListItemButton
                            key={id}
                            onClick={() => props.onSelect(id)}
                        >
                            <ListItemText
                                primary={
                                    <>
                                        <b>{objName(obj) || id.split('.').pop()}</b>{' '}
                                        <span className="om-muted">
                                            {[obj.common?.role, obj.common?.unit].filter(Boolean).join(' · ')}
                                        </span>
                                    </>
                                }
                                secondary={<span className="om-id">{id}</span>}
                            />
                        </ListItemButton>
                    ))}
                </List>
                {list.length > MAX && <div className="om-muted">{t('pickMore', { n: list.length - MAX })}</div>}
            </DialogContent>
            <DialogActions>
                <Button onClick={props.onClose}>{t('cancel')}</Button>
            </DialogActions>
        </Dialog>
    );
}
