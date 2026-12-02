import { useEffect, useState } from 'react'
import {
    Box, Alert, CircularProgress, Chip, Typography, Button,
    Dialog, DialogContent, DialogActions,
} from '@mui/material'
import { apiJson } from '../api.js'
import { formatDate } from '../availability.js'
import { mondayOf } from '../dates.js'
import DialogHeader from './DialogHeader.jsx'
import WeekPicker from './WeekPicker.jsx'
import RosterGrid from './RosterGrid.jsx'
import ShiftDialog from './ShiftDialog.jsx'
import StaffingDialog from './StaffingDialog.jsx'

function StatusChip({ roster }) {
    if (roster.status === 'draft') return <Chip size="small" label="Draft" />;
    if (roster.has_unpublished_changes) return <Chip size="small" color="warning" label="Published, with changes" />;
    return <Chip size="small" color="success" label="Published" />;
}

const byStart = (a, b) => a.start_at.localeCompare(b.start_at) || a.role.localeCompare(b.role);

/** Confirms publishing, so staff don't see a half-finished rota by accident. */
function PublishDialog({ roster, onClose, onPublished }) {
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const unfilled = roster.shifts.filter(s => s.staff_id === null).length;

    async function publish() {
        setError('');
        setSaving(true);
        try {
            onPublished(await apiJson(`/api/rosters/${roster.roster_id}/publish`, { method: 'PUT' }));
        } catch (err) {
            setError(err.message);
            setSaving(false);
        }
    }

    const close = saving ? undefined : onClose;
    return (
        <Dialog open onClose={close} fullWidth maxWidth="xs">
            <DialogHeader onClose={close}>Publish week of {formatDate(roster.week_start)}?</DialogHeader>
            <DialogContent>
                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                <Typography>
                    All staff will see these {roster.shifts.length} shifts.
                    {roster.status === 'published' && ' This replaces the version they can see now.'}
                </Typography>
                {unfilled > 0 && (
                    <Alert severity="warning" sx={{ mt: 2 }}>
                        {unfilled} {unfilled === 1 ? 'shift is' : 'shifts are'} still unfilled.
                    </Alert>
                )}
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button variant="outlined" color="inherit" onClick={onClose} disabled={saving}>Cancel</Button>
                <Button variant="contained" onClick={publish} loading={saving}>Publish</Button>
            </DialogActions>
        </Dialog>
    )
}

/**
 * Manager view of one week's draft roster: add, edit and remove shifts, then publish.
 * staff and roleOptions come from the page, shared with the staff table.
 */
function RosterWeek({ staff, roleOptions, staffError }) {
    const [weekStart, setWeekStart] = useState(() => mondayOf());
    // The last answer from the API, tagged with the week it's for:
    // { week, roster, availability } or { week, error }
    const [result, setResult] = useState(null);
    const [notice, setNotice] = useState('');

    // Which dialog is open: { shift } to edit, { staffId, day } to add,
    // { staffId, day, request } to accept a shift request, or null
    const [shiftDialog, setShiftDialog] = useState(null);
    const [dialogKey, setDialogKey] = useState(0);
    const [showPublish, setShowPublish] = useState(false);
    const [showStaffing, setShowStaffing] = useState(false);
    const [filling, setFilling] = useState(false);
    const [fillError, setFillError] = useState('');
    const [thisWeek] = useState(() => mondayOf());   // read the clock once

    // Roster and everyone's availability: reload whenever the week changes
    useEffect(() => {
        let ignore = false;   // drops the answer for an old week if the arrows are clicked quickly
        Promise.all([apiJson(`/api/rosters?week=${weekStart}`), apiJson(`/api/availability?week=${weekStart}`)])
            .then(([roster, availability]) => { if (!ignore) setResult({ week: weekStart, roster, availability }); })
            .catch(err => { if (!ignore) setResult({ week: weekStart, error: err.message }); });
        return () => { ignore = true; };
    }, [weekStart]);

    // Still loading until we have an answer for the week on screen
    const loading = result?.week !== weekStart;
    const roster = loading ? null : result.roster;
    const availability = loading ? [] : (result.availability ?? []);
    const error = staffError || (loading ? '' : result.error);
    const canPublish = roster && roster.shifts.length > 0 &&
        (roster.status === 'draft' || roster.has_unpublished_changes);

    function changeWeek(week) {
        setNotice('');
        setFillError('');
        setWeekStart(week);
    }

    function openShiftDialog(target) {
        setDialogKey(k => k + 1);   // fresh form each time
        setShiftDialog(target);
    }

    /** Apply a change to the roster's shift list. Editing a published roster marks it as changed. */
    function updateShifts(change) {
        setResult(r => ({
            ...r,
            roster: {
                ...r.roster,
                shifts: change(r.roster.shifts).sort(byStart),
                has_unpublished_changes: r.roster.status === 'published',
            },
        }));
    }

    /**
     * Rebuilds the Unfilled row from the staffing needs: adds what nobody covers, removes the rest.
     * `prefix` goes before the result message (e.g. "Staffing needs saved.").
     */
    async function fillWeek(prefix = '') {
        setNotice('');
        setFillError('');
        setFilling(true);
        try {
            const { added, removed, shifts } = await apiJson(`/api/rosters/${roster.roster_id}/fill`, { method: 'POST' });
            if (added > 0 || removed > 0) updateShifts(() => shifts);
            const count = n => `${n} unfilled ${n === 1 ? 'shift' : 'shifts'}`;
            const parts = [
                added > 0 && `Added ${count(added)}`,
                removed > 0 && `${added > 0 ? 'removed' : 'Removed'} ${count(removed)} that aren't needed any more`,
            ].filter(Boolean);
            const result = parts.length > 0
                ? `${parts.join(' and ')}.`
                : 'The unfilled shifts already match the staffing needs.';
            setNotice(`${prefix} ${result}`.trim());
        } catch (err) {
            setFillError(err.message);
        } finally {
            setFilling(false);
        }
    }

    return (
        <Box component="section" aria-labelledby="roster-heading" sx={{ mt: 4 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Typography id="roster-heading" variant="h5" component="h2">Roster</Typography>
                    {roster && <StatusChip roster={roster} />}
                </Box>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
                    <WeekPicker value={weekStart} onChange={changeWeek} />
                    <Button variant="outlined" onClick={() => setShowStaffing(true)}>Staffing needs</Button>
                    <Button variant="outlined" disabled={!roster} loading={filling} onClick={() => fillWeek()}>
                        Fill from staffing needs
                    </Button>
                    <Button variant="contained" disabled={!canPublish} onClick={() => setShowPublish(true)}>
                        Publish
                    </Button>
                </Box>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            {fillError && <Alert severity="error" onClose={() => setFillError('')} sx={{ mb: 2 }}>{fillError}</Alert>}
            {notice && <Alert severity="success" onClose={() => setNotice('')} sx={{ mb: 2 }}>{notice}</Alert>}

            {loading ? (
                <Box sx={{ py: 4, textAlign: 'center' }}><CircularProgress /></Box>
            ) : roster && (
                <RosterGrid
                    weekStart={weekStart}
                    shifts={roster.shifts}
                    staff={staff}
                    roleOptions={roleOptions}
                    showHours
                    availability={availability}
                    onAddShift={(staffId, day) => openShiftDialog({ staffId, day })}
                    onRequestClick={(staffId, day, request) => openShiftDialog({ staffId, day, request })}
                    onShiftClick={shift => openShiftDialog({ shift })}
                />
            )}

            {shiftDialog && roster && (
                <ShiftDialog
                    key={dialogKey}
                    roster={roster}
                    shift={shiftDialog.shift}
                    staffId={shiftDialog.staffId}
                    day={shiftDialog.day}
                    request={shiftDialog.request}
                    staff={staff}
                    roleOptions={roleOptions}
                    availability={availability}
                    onClose={() => setShiftDialog(null)}
                    // Both give back the whole week: the Unfilled row may have changed too
                    onSaved={shifts => {
                        updateShifts(() => shifts);
                        setShiftDialog(null);
                    }}
                    onDeleted={shifts => {
                        updateShifts(() => shifts);
                        setShiftDialog(null);
                    }}
                />
            )}

            {showStaffing && (
                <StaffingDialog
                    roleOptions={roleOptions}
                    onClose={() => setShowStaffing(false)}
                    onSaved={() => {
                        setShowStaffing(false);
                        // Apply the new needs to the week on screen, unless it's in the past
                        if (roster && weekStart >= thisWeek) fillWeek('Staffing needs saved.');
                        else setNotice('Staffing needs saved. They apply to new weeks from now on.');
                    }}
                />
            )}

            {showPublish && roster && (
                <PublishDialog
                    roster={roster}
                    onClose={() => setShowPublish(false)}
                    onPublished={updated => {
                        // The publish response has the roster's new status but not its shifts
                        setResult(r => ({ ...r, roster: { ...r.roster, ...updated } }));
                        setShowPublish(false);
                        setNotice('Roster published. Staff can now see it.');
                    }}
                />
            )}
        </Box>
    )
}

export default RosterWeek
