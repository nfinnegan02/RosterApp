import { useState } from 'react'
import { Dialog, DialogContent, DialogActions, Button, Alert, Typography } from '@mui/material'
import { apiJson } from '../api.js'
import DialogHeader from './DialogHeader.jsx'

/** Confirms deactivating or reactivating a staff member. */
function StaffStatusModal({ staff, onClose, onSaved }) {
    const deactivating = staff.is_active;
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    async function confirm() {
        setError('');
        setSaving(true);
        try {
            const updated = await apiJson(`/api/staff/${staff.staff_id}/status`, {
                method: 'PATCH',
                body: { is_active: !deactivating },
            });
            onSaved(updated);
        } catch (err) {
            setError(err.message);
            setSaving(false);
        }
    }

    const name = `${staff.first_name} ${staff.last_name}`;
    // Can't be dismissed while saving
    const close = saving ? undefined : onClose;

    return (
        <Dialog open onClose={close} fullWidth maxWidth="xs">
            <DialogHeader onClose={close}>
                {deactivating ? `Deactivate ${name}?` : `Reactivate ${name}?`}
            </DialogHeader>
            <DialogContent>
                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                <Typography>
                    {deactivating
                        ? "They'll be signed out straight away and won't be able to sign in or be given new shifts. " +
                          'Their past shifts and history are kept, and you can reactivate them at any time.'
                        : "They'll be able to sign in again with their existing password."}
                </Typography>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button variant="outlined" color="inherit" onClick={onClose} disabled={saving}>Cancel</Button>
                <Button variant="contained" color={deactivating ? 'error' : 'primary'} onClick={confirm} loading={saving}>
                    {deactivating ? 'Deactivate' : 'Reactivate'}
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default StaffStatusModal
