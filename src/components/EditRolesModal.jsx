import { useState } from 'react'
import { Dialog, DialogContent, DialogActions, Button, Alert, Grid, TextField, Divider } from '@mui/material'
import { apiJson } from '../api.js'
import DialogHeader from './DialogHeader.jsx'
import RolePicker from './RolePicker.jsx'

/**
 * Change which job roles a staff member can work and their working-time limits.
 * Render with a `key` so it resets per person.
 */
function EditRolesModal({ staff, onClose, onSaved, roleOptions }) {
    const [selection, setSelection] = useState({ roles: staff.roles, primary_role: staff.primary_role });
    // Kept as text while typing; empty max = no limit
    const [restHours, setRestHours] = useState(String(staff.min_rest_hours));
    const [maxHours, setMaxHours] = useState(staff.max_weekly_hours === null ? '' : String(staff.max_weekly_hours));
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');

        const rest = Number(restHours);
        const max = maxHours.trim() === '' ? null : Number(maxHours);
        if (restHours.trim() === '' || !Number.isInteger(rest) || rest < 0 || rest > 24) {
            setError('Rest between shifts must be a whole number of hours from 0 to 24.');
            return;
        }
        if (max !== null && (!Number.isInteger(max) || max < 1 || max > 100)) {
            setError('Weekly limit must be a whole number from 1 to 100, or empty for no limit.');
            return;
        }

        setSaving(true);
        try {
            let updated = await apiJson(`/api/staff/${staff.staff_id}/roles`, { method: 'PUT', body: selection });
            if (rest !== staff.min_rest_hours || max !== staff.max_weekly_hours) {
                updated = await apiJson(`/api/staff/${staff.staff_id}/limits`, {
                    method: 'PATCH',
                    body: { min_rest_hours: rest, max_weekly_hours: max },
                });
            }
            onSaved(updated);
        } catch (err) {
            setError(err.message);
            setSaving(false);
        }
    }

    // Can't be dismissed while saving
    const close = saving ? undefined : onClose;

    return (
        <Dialog open onClose={close} fullWidth maxWidth="sm"
                slotProps={{ paper: { component: 'form', onSubmit: handleSubmit, noValidate: true } }}>
            <DialogHeader onClose={close}>{staff.first_name} {staff.last_name}: roles and hours</DialogHeader>
            <DialogContent>
                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                <RolePicker idPrefix="edit-role" roleOptions={roleOptions} value={selection} onChange={setSelection} />

                <Divider sx={{ my: 3 }} />

                <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField id="min_rest_hours" label="Rest between shifts (hours)" type="number" fullWidth
                                   helperText="Minimum time off between one shift and the next."
                                   slotProps={{ htmlInput: { min: 0, max: 24, step: 1 } }}
                                   value={restHours} onChange={e => setRestHours(e.target.value)} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField id="max_weekly_hours" label="Max hours a week" type="number" fullWidth
                                   helperText="Leave empty for no limit."
                                   slotProps={{ htmlInput: { min: 1, max: 100, step: 1 } }}
                                   value={maxHours} onChange={e => setMaxHours(e.target.value)} />
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button variant="outlined" color="inherit" onClick={onClose} disabled={saving}>Cancel</Button>
                <Button type="submit" variant="contained" loading={saving}>Save</Button>
            </DialogActions>
        </Dialog>
    )
}

export default EditRolesModal
