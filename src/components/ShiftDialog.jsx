import { useState } from 'react'
import {
    Dialog, DialogContent, DialogActions, TextField, MenuItem, Button, Alert, Stack, Grid, Box,
} from '@mui/material'
import { apiJson } from '../api.js'
import { DAY_SHORT, addDays, dayOf, timeOf, weekDays } from '../dates.js'
import { unavailableOn, clashesWithShift, formatTimes } from '../availability.js'
import DialogHeader from './DialogHeader.jsx'

const UNFILLED = '';   // value used in the staff <select> for "no one yet"

/** Staff who can be picked for a role: active people with that role, plus whoever is already on the shift. */
function eligibleStaff(staff, role, currentStaffId) {
    return staff.filter(s =>
        s.staff_id === currentStaffId || (s.is_active && s.roles.includes(role))
    );
}

/** Starting values for the form, from an existing shift or from the cell that was clicked. */
function initialForm({ shift, staffId, day, staff, roleOptions, request }) {
    if (shift) {
        return {
            day: dayOf(shift.start_at),
            start: timeOf(shift.start_at),
            end: timeOf(shift.end_at),
            role: shift.role,
            staff_id: shift.staff_id ?? UNFILLED,
            notes: shift.notes ?? '',
        };
    }
    const person = staff.find(s => s.staff_id === staffId);
    return {
        day,
        // From a shift request: use the hours they said they're free (all day -> usual 9 to 5)
        start: request?.start_time ?? '09:00',
        end: request?.end_time ?? '17:00',
        // Default to the person's main role, or the first role in the list
        role: person?.primary_role ?? person?.roles[0] ?? roleOptions[0]?.value ?? '',
        staff_id: staffId ?? UNFILLED,
        notes: '',
    };
}

/**
 * Add or edit one shift. Render with a `key` so it resets each time it opens.
 * Pass `shift` to edit, or `staffId` (null = unfilled) + `day` to add.
 * Pass `request` (an "available" entry) too when accepting a shift request.
 */
function ShiftDialog({
    roster, shift, staffId, day, request, staff, roleOptions, availability = [], onClose, onSaved, onDeleted,
}) {
    const [form, setForm] = useState(() => initialForm({ shift, staffId, day, staff, roleOptions, request }));
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [confirmingDelete, setConfirmingDelete] = useState(false);

    const editing = Boolean(shift);
    const days = weekDays(roster.week_start);
    const currentStaffId = form.staff_id === UNFILLED ? null : form.staff_id;
    const people = eligibleStaff(staff, form.role, shift?.staff_id ?? null);
    const overnight = form.end <= form.start;

    /** The "unavailable" entries a person has that clash with the shift as currently entered. */
    const dayIndex = days.indexOf(form.day);
    const clashesFor = personId =>
        unavailableOn(availability, personId, form.day, dayIndex).filter(e => clashesWithShift(e, form.start, form.end));
    const clashes = currentStaffId === null ? [] : clashesFor(currentStaffId);
    const chosenPerson = staff.find(s => s.staff_id === currentStaffId);

    function set(field, value) {
        setForm(f => ({ ...f, [field]: value }));
    }

    function changeRole(role) {
        // Unassign the person if they can't work the new role
        const stillEligible = eligibleStaff(staff, role, shift?.staff_id ?? null)
            .some(s => s.staff_id === currentStaffId);
        setForm(f => ({ ...f, role, staff_id: stillEligible ? f.staff_id : UNFILLED }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        if (!form.role) {
            setError('Choose a role.');
            return;
        }
        if (form.start === form.end) {
            setError('Start and end times are the same.');
            return;
        }

        const body = {
            role: form.role,
            staff_id: currentStaffId,
            start_at: `${form.day}T${form.start}`,
            // An end time before the start time means the shift runs past midnight
            end_at: `${overnight ? addDays(form.day, 1) : form.day}T${form.end}`,
            notes: form.notes,
        };

        setSaving(true);
        try {
            const result = editing
                ? await apiJson(`/api/shifts/${shift.shift_id}`, { method: 'PUT', body })
                : await apiJson(`/api/rosters/${roster.roster_id}/shifts`, { method: 'POST', body });
            onSaved(result.shifts);
        } catch (err) {
            setError(err.message);
            setSaving(false);
        }
    }

    async function handleDelete() {
        if (!confirmingDelete) {
            setConfirmingDelete(true);
            return;
        }
        setError('');
        setSaving(true);
        try {
            const result = await apiJson(`/api/shifts/${shift.shift_id}`, { method: 'DELETE' });
            onDeleted(result.shifts);
        } catch (err) {
            setError(err.message);
            setSaving(false);
            setConfirmingDelete(false);
        }
    }

    // Can't be dismissed while saving
    const close = saving ? undefined : onClose;

    return (
        <Dialog open onClose={close} fullWidth maxWidth="sm"
                slotProps={{ paper: { component: 'form', onSubmit: handleSubmit, noValidate: true } }}>
            <DialogHeader onClose={close}>
                {editing ? 'Edit shift' : request ? 'Accept shift request' : 'Add shift'}
            </DialogHeader>
            <DialogContent>
                <Stack spacing={2} sx={{ pt: 1 }}>
                    {error && <Alert severity="error">{error}</Alert>}
                    {request && (
                        <Alert severity="info">
                            {staff.find(s => s.staff_id === staffId)?.first_name} said they're available{' '}
                            {request.start_time ? formatTimes(request) : 'all day'}
                            {request.note && ` (${request.note})`}. Check the details, then add the shift.
                        </Alert>
                    )}

                    <TextField id="shift-day" label="Day" select fullWidth
                               value={form.day} onChange={e => set('day', e.target.value)}>
                        {days.map((d, i) => (
                            <MenuItem key={d} value={d}>{DAY_SHORT[i]} {Number(d.slice(8))}</MenuItem>
                        ))}
                    </TextField>

                    <Grid container spacing={2}>
                        <Grid size={6}>
                            <TextField id="shift-start" label="Start" type="time" required fullWidth
                                       slotProps={{ inputLabel: { shrink: true } }}
                                       value={form.start} onChange={e => set('start', e.target.value)} />
                        </Grid>
                        <Grid size={6}>
                            <TextField id="shift-end" label="End" type="time" required fullWidth
                                       slotProps={{ inputLabel: { shrink: true } }}
                                       helperText={overnight && form.start !== form.end ? 'Ends the next day' : ' '}
                                       value={form.end} onChange={e => set('end', e.target.value)} />
                        </Grid>
                    </Grid>

                    <TextField id="shift-role" label="Role" select required fullWidth
                               value={form.role} onChange={e => changeRole(e.target.value)}>
                        {roleOptions.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
                    </TextField>

                    <TextField id="shift-staff" label="Staff member" select fullWidth
                               // displayEmpty + shrink: show "Unfilled" for the empty value instead of a blank box
                               slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
                               helperText={people.length === 0 ? 'No active staff have this role yet.' : 'Only staff with this role are listed.'}
                               value={form.staff_id} onChange={e => set('staff_id', e.target.value)}>
                        <MenuItem value={UNFILLED}><em>Unfilled</em></MenuItem>
                        {people.map(s => (
                            <MenuItem key={s.staff_id} value={s.staff_id}>
                                {s.first_name} {s.last_name}
                                {!s.is_active && ' (inactive)'}
                                {clashesFor(s.staff_id).length > 0 && ' (unavailable)'}
                            </MenuItem>
                        ))}
                    </TextField>

                    {clashes.length > 0 && (
                        // A warning, not a block: the manager may have agreed it with them
                        <Alert severity="warning">
                            {chosenPerson?.first_name} marked themselves unavailable{' '}
                            {clashes.map(e => (e.start_time ? formatTimes(e) : 'all day')).join(', ')} on this day
                            {clashes.some(e => e.note) && ` (${clashes.filter(e => e.note).map(e => e.note).join('; ')})`}.
                        </Alert>
                    )}

                    <TextField id="shift-notes" label="Notes (optional)" fullWidth multiline rows={2}
                               slotProps={{ htmlInput: { maxLength: 255 } }}
                               value={form.notes} onChange={e => set('notes', e.target.value)} />
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
                {editing && (
                    <Box sx={{ mr: 'auto' }}>
                        <Button color="error" variant={confirmingDelete ? 'contained' : 'text'}
                                onClick={handleDelete} disabled={saving}>
                            {confirmingDelete ? 'Click again to delete' : 'Delete shift'}
                        </Button>
                    </Box>
                )}
                <Button variant="outlined" color="inherit" onClick={onClose} disabled={saving}>Cancel</Button>
                <Button type="submit" variant="contained" loading={saving && !confirmingDelete}>
                    {editing ? 'Save shift' : request ? 'Accept and add shift' : 'Add shift'}
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default ShiftDialog
