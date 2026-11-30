import { useState } from 'react'
import {
    Dialog, DialogContent, DialogActions, TextField, MenuItem, Button, Alert, Grid, InputAdornment, Typography,
} from '@mui/material'
import { apiJson } from '../api.js'
import DialogHeader from './DialogHeader.jsx'
import RolePicker from './RolePicker.jsx'

const EMPTY_FORM = { first_name: '', last_name: '', email: '', access_level: 'staff', roles: [], primary_role: null };

/**
 * Lets a manager create a staff account. The server generates a temporary
 * password, which is shown once so the manager can pass it on.
 */
function AddStaffModal({ show, onClose, onCreated, roleOptions }) {
    const [form, setForm] = useState(EMPTY_FORM);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [created, setCreated] = useState(null); // { staff, temporaryPassword }
    const [copied, setCopied] = useState(false);

    function update(field) {
        return e => setForm({ ...form, [field]: e.target.value });
    }

    function handleClose() {
        setForm(EMPTY_FORM);
        setError('');
        setCreated(null);
        setCopied(false);
        onClose();
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        if (!form.first_name.trim() || !form.last_name.trim() || !form.email.trim()) {
            setError('Please fill in first name, last name and email.');
            return;
        }

        setSubmitting(true);
        try {
            const result = await apiJson('/api/staff', { method: 'POST', body: form });
            setCreated(result);
            onCreated?.(result.staff);
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    }

    async function copyPassword() {
        await navigator.clipboard.writeText(created.temporaryPassword);
        setCopied(true);
    }

    // Can't be dismissed while submitting
    const close = submitting ? undefined : handleClose;

    return (
        <Dialog open={show} onClose={close} fullWidth maxWidth="sm"
                slotProps={{
                    // The form view is a <form>; the "created" view is a plain dialog
                    paper: created ? {} : { component: 'form', onSubmit: handleSubmit, noValidate: true },
                }}>
            {created ? (
                <>
                    <DialogHeader onClose={handleClose}>Staff member added</DialogHeader>
                    <DialogContent>
                        <Typography sx={{ mb: 2 }}>
                            <strong>{created.staff.first_name} {created.staff.last_name}</strong> can now sign in
                            as <strong>{created.staff.email}</strong> with this temporary password:
                        </Typography>
                        <TextField
                            fullWidth
                            value={created.temporaryPassword}
                            slotProps={{
                                htmlInput: { readOnly: true, 'aria-label': 'Temporary password' },
                                input: {
                                    sx: { fontFamily: 'monospace' },
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <Button size="small" onClick={copyPassword}>
                                                {copied ? 'Copied' : 'Copy'}
                                            </Button>
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />
                        <Alert severity="warning" sx={{ mt: 2 }}>
                            This password is only shown once. They will be asked to change it when they first sign in.
                        </Alert>
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 2 }}>
                        <Button variant="contained" onClick={handleClose}>Done</Button>
                    </DialogActions>
                </>
            ) : (
                <>
                    <DialogHeader onClose={close}>Add staff member</DialogHeader>
                    <DialogContent>
                        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                        <Grid container spacing={2} sx={{ pt: 1 }}>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField id="first_name" label="First name" autoFocus required fullWidth
                                           autoComplete="off" slotProps={{ htmlInput: { maxLength: 50 } }}
                                           value={form.first_name} onChange={update('first_name')} />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField id="last_name" label="Last name" required fullWidth
                                           autoComplete="off" slotProps={{ htmlInput: { maxLength: 50 } }}
                                           value={form.last_name} onChange={update('last_name')} />
                            </Grid>
                            <Grid size={12}>
                                <TextField id="email" label="Email" type="email" required fullWidth
                                           autoComplete="off" slotProps={{ htmlInput: { maxLength: 255 } }}
                                           value={form.email} onChange={update('email')} />
                            </Grid>
                            <Grid size={12}>
                                <TextField id="access_level" label="Access level" select fullWidth
                                           value={form.access_level} onChange={update('access_level')}>
                                    <MenuItem value="staff">Staff: can view the published rota</MenuItem>
                                    <MenuItem value="manager">Manager: can edit rosters and add staff</MenuItem>
                                </TextField>
                            </Grid>
                            <Grid size={12}>
                                <RolePicker
                                    idPrefix="add-role"
                                    roleOptions={roleOptions}
                                    value={{ roles: form.roles, primary_role: form.primary_role }}
                                    onChange={selection => setForm({ ...form, ...selection })}
                                />
                            </Grid>
                        </Grid>
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 2 }}>
                        <Button variant="outlined" color="inherit" onClick={handleClose} disabled={submitting}>Cancel</Button>
                        <Button type="submit" variant="contained" loading={submitting}>Add staff member</Button>
                    </DialogActions>
                </>
            )}
        </Dialog>
    )
}

export default AddStaffModal
