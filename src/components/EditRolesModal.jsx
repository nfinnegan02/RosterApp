import { useState } from 'react'
import { Dialog, DialogContent, DialogActions, Button, Alert } from '@mui/material'
import { apiJson } from '../api.js'
import DialogHeader from './DialogHeader.jsx'
import RolePicker from './RolePicker.jsx'

/** Change which job roles a staff member can work. Render with a `key` so it resets per person. */
function EditRolesModal({ staff, onClose, onSaved, roleOptions }) {
    const [selection, setSelection] = useState({ roles: staff.roles, primary_role: staff.primary_role });
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            const updated = await apiJson(`/api/staff/${staff.staff_id}/roles`, { method: 'PUT', body: selection });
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
            <DialogHeader onClose={close}>Roles for {staff.first_name} {staff.last_name}</DialogHeader>
            <DialogContent>
                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                <RolePicker idPrefix="edit-role" roleOptions={roleOptions} value={selection} onChange={setSelection} />
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button variant="outlined" color="inherit" onClick={onClose} disabled={saving}>Cancel</Button>
                <Button type="submit" variant="contained" loading={saving}>Save roles</Button>
            </DialogActions>
        </Dialog>
    )
}

export default EditRolesModal
