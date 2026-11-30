import { useState } from 'react'
import { useAuth } from '../auth/AuthContext.jsx'
import { Dialog, DialogContent, DialogActions, TextField, Button, Alert, Stack } from '@mui/material'
import DialogHeader from './DialogHeader.jsx'

function LoginModal() {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        if (!email || !password) {
            setError('Please enter both email and password.');
            return;
        }
        setSubmitting(true);
        try {
            await login(email, password);
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        // No onClose + disableEscapeKeyDown: the dialog can't be dismissed
        <Dialog open fullWidth maxWidth="xs" disableEscapeKeyDown
                slotProps={{ paper: { component: 'form', onSubmit: handleSubmit, noValidate: true } }}>
            <DialogHeader>Sign In to RosterApp</DialogHeader>
            <DialogContent>
                <Stack spacing={2} sx={{ pt: 1 }}>
                    {error && <Alert severity="error">{error}</Alert>}
                    <TextField id="email" label="Email" type="email" autoComplete="email" required fullWidth
                               value={email} onChange={e => setEmail(e.target.value)} />
                    <TextField id="password" label="Password" type="password" autoComplete="current-password"
                               required fullWidth value={password} onChange={e => setPassword(e.target.value)} />
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 3 }}>
                <Button type="submit" variant="contained" fullWidth loading={submitting}>Sign in</Button>
            </DialogActions>
        </Dialog>
    )
}

export default LoginModal
