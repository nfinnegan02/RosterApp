import { useState } from 'react'
import { Dialog, DialogContent, DialogActions, TextField, Button, Alert, Stack, Typography } from '@mui/material'
import { useAuth } from '../auth/AuthContext.jsx'
import DialogHeader from './DialogHeader.jsx'

const MIN_LENGTH = 8;

/** Shown after sign-in when the account still has a temporary password. Can't be dismissed. */
function ChangePasswordModal() {
    const { user, changePassword, logout } = useAuth();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');

        if (!currentPassword || !newPassword || !confirmPassword) {
            setError('Please fill in all three fields.');
            return;
        }
        if (newPassword.length < MIN_LENGTH) {
            setError(`New password must be at least ${MIN_LENGTH} characters.`);
            return;
        }
        if (newPassword !== confirmPassword) {
            setError('New passwords do not match.');
            return;
        }

        setSubmitting(true);
        try {
            await changePassword(currentPassword, newPassword);
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        // No onClose + disableEscapeKeyDown: can't be closed until the password is changed
        <Dialog open fullWidth maxWidth="xs" disableEscapeKeyDown
                slotProps={{ paper: { component: 'form', onSubmit: handleSubmit, noValidate: true } }}>
            <DialogHeader>Set a new password</DialogHeader>
            <DialogContent>
                <Typography color="text.secondary" sx={{ mb: 2 }}>
                    Welcome, {user.first_name}. You signed in with a temporary password,
                    so please choose your own before continuing.
                </Typography>
                <Stack spacing={2} sx={{ pt: 1 }}>
                    {error && <Alert severity="error">{error}</Alert>}
                    <TextField id="currentPassword" label="Current (temporary) password" type="password"
                               autoComplete="current-password" autoFocus required fullWidth
                               value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} />
                    <TextField id="newPassword" label="New password" type="password"
                               autoComplete="new-password" required fullWidth
                               helperText={`At least ${MIN_LENGTH} characters.`}
                               slotProps={{ htmlInput: { minLength: MIN_LENGTH } }}
                               value={newPassword} onChange={e => setNewPassword(e.target.value)} />
                    <TextField id="confirmPassword" label="Confirm new password" type="password"
                               autoComplete="new-password" required fullWidth
                               value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 3, justifyContent: 'space-between' }}>
                <Button onClick={logout} disabled={submitting}>Sign out</Button>
                <Button type="submit" variant="contained" loading={submitting}>Save password</Button>
            </DialogActions>
        </Dialog>
    )
}

export default ChangePasswordModal
