import { useEffect, useState } from 'react'
import {
    Dialog, DialogContent, DialogActions, Button, Alert, Box, Typography, TextField, MenuItem, IconButton,
    CircularProgress, Divider, Stack,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined'
import { apiJson } from '../api.js'
import { DAYS } from '../availability.js'
import DialogHeader from './DialogHeader.jsx'

// Each row gets a local key so React can track rows while they're edited
const withKey = requirement => ({ ...requirement, key: crypto.randomUUID() });

/**
 * Edit the weekly staffing needs: for each day, which roles are needed, when, and how many.
 * New roster weeks start with these as unfilled shifts.
 */
function StaffingDialog({ roleOptions, onClose, onSaved }) {
    const [rows, setRows] = useState(null);   // null while loading
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        let ignore = false;
        apiJson('/api/staffing')
            .then(list => { if (!ignore) setRows(list.map(withKey)); })
            .catch(err => { if (!ignore) { setError(err.message); setRows([]); } });
        return () => { ignore = true; };
    }, []);

    function addRow(day) {
        setRows(list => [...list, withKey({
            day_of_week: day, role: roleOptions[0]?.value ?? '', start_time: '09:00', end_time: '17:00', quantity: 1,
        })]);
    }

    function updateRow(key, field, value) {
        setRows(list => list.map(r => (r.key === key ? { ...r, [field]: value } : r)));
    }

    function removeRow(key) {
        setRows(list => list.filter(r => r.key !== key));
    }

    /** Copy one day's needs onto every other day, replacing what they had. */
    function copyToAllDays(day) {
        setRows(list => {
            const source = list.filter(r => r.day_of_week === day);
            return [0, 1, 2, 3, 4, 5, 6].flatMap(d =>
                d === day ? source : source.map(r => withKey({ ...r, day_of_week: d })));
        });
    }

    async function save() {
        setError('');
        const requirements = rows.map(({ day_of_week, role, start_time, end_time, quantity }) => ({
            day_of_week, role, start_time, end_time, quantity: Number(quantity),
        }));
        setSaving(true);
        try {
            onSaved(await apiJson('/api/staffing', { method: 'PUT', body: { requirements } }));
        } catch (err) {
            setError(err.message);
            setSaving(false);
        }
    }

    const close = saving ? undefined : onClose;

    return (
        <Dialog open onClose={close} fullWidth maxWidth="md" scroll="paper">
            <DialogHeader onClose={close}>Staffing needs</DialogHeader>
            <DialogContent dividers>
                <Typography color="text.secondary" sx={{ mb: 2 }}>
                    How many people of each role you need on each day. New roster weeks start with these
                    as unfilled shifts. Saving (or "Fill from staffing needs") rebuilds the week's Unfilled row
                    from these: anyone already working a role for the whole time counts, and unfilled shifts
                    that aren't needed any more are removed.
                </Typography>
                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                {rows === null ? (
                    <Box sx={{ py: 4, textAlign: 'center' }}><CircularProgress /></Box>
                ) : DAYS.map((dayName, day) => {
                    const dayRows = rows.filter(r => r.day_of_week === day);
                    return (
                        <Box key={dayName} component="section" aria-label={dayName} sx={{ mb: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 500, flexGrow: 1 }}>
                                    {dayName}
                                </Typography>
                                {dayRows.length > 0 && (
                                    <Button size="small" onClick={() => copyToAllDays(day)}>Copy to every day</Button>
                                )}
                                <Button size="small" startIcon={<AddIcon />} onClick={() => addRow(day)}
                                        aria-label={`Add a role on ${dayName}`}>
                                    Add role
                                </Button>
                            </Box>
                            {dayRows.length === 0 ? (
                                <Typography variant="body2" color="text.secondary">Nothing needed.</Typography>
                            ) : (
                                <Stack spacing={1.5}>
                                    {dayRows.map(r => (
                                        <Box key={r.key} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
                                            <TextField select size="small" label="Role" sx={{ minWidth: 170, flexGrow: 1 }}
                                                       value={r.role} onChange={e => updateRow(r.key, 'role', e.target.value)}>
                                                {roleOptions.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
                                            </TextField>
                                            <TextField type="time" size="small" label="Start" sx={{ width: 130 }}
                                                       slotProps={{ inputLabel: { shrink: true } }}
                                                       value={r.start_time} onChange={e => updateRow(r.key, 'start_time', e.target.value)} />
                                            <TextField type="time" size="small" label="End" sx={{ width: 130 }}
                                                       slotProps={{ inputLabel: { shrink: true } }}
                                                       helperText={r.end_time && r.end_time <= r.start_time ? 'Next day' : undefined}
                                                       value={r.end_time} onChange={e => updateRow(r.key, 'end_time', e.target.value)} />
                                            <TextField type="number" size="small" label="How many" sx={{ width: 100 }}
                                                       slotProps={{ htmlInput: { min: 1, max: 50 } }}
                                                       value={r.quantity} onChange={e => updateRow(r.key, 'quantity', e.target.value)} />
                                            <IconButton aria-label={`Remove ${dayName} line`} onClick={() => removeRow(r.key)}>
                                                <DeleteOutlineIcon />
                                            </IconButton>
                                        </Box>
                                    ))}
                                </Stack>
                            )}
                            {day < 6 && <Divider sx={{ mt: 2 }} />}
                        </Box>
                    );
                })}
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button variant="outlined" color="inherit" onClick={onClose} disabled={saving}>Cancel</Button>
                <Button variant="contained" onClick={save} loading={saving} disabled={rows === null}>Save</Button>
            </DialogActions>
        </Dialog>
    )
}

export default StaffingDialog
