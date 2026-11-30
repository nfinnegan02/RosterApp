import { useState } from 'react'
import {
    Dialog, DialogContent, DialogActions, TextField, MenuItem, Button, Alert, Stack, Grid,
    FormControl, FormLabel, FormControlLabel, RadioGroup, Radio, Switch, ToggleButtonGroup, ToggleButton,
} from '@mui/material'
import { apiJson } from '../api.js'
import { DAYS, todayIso } from '../availability.js'
import DialogHeader from './DialogHeader.jsx'

const INITIAL = {
    repeat: 'weekly',
    day_of_week: 0,
    specific_date: '',
    is_available: false,
    all_day: true,
    start_time: '09:00',
    end_time: '17:00',
    note: '',
};

// Date/time inputs always show their own placeholder, so keep the label above it
const SHRINK_LABEL = { inputLabel: { shrink: true } };

/** Lets the signed-in user log when they can or can't work. Render with a `key` to reset between uses. */
function AvailabilityModal({ onClose, onSaved }) {
    const [form, setForm] = useState(INITIAL);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    function set(field, value) {
        setForm(f => ({ ...f, [field]: value }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');

        if (form.repeat === 'date' && !form.specific_date) {
            setError('Choose a date.');
            return;
        }
        if (!form.all_day && form.end_time <= form.start_time) {
            setError('End time must be after start time.');
            return;
        }

        setSaving(true);
        try {
            const saved = await apiJson('/api/availability', {
                method: 'POST',
                body: {
                    repeat: form.repeat,
                    day_of_week: form.repeat === 'weekly' ? Number(form.day_of_week) : undefined,
                    specific_date: form.repeat === 'date' ? form.specific_date : undefined,
                    all_day: form.all_day,
                    start_time: form.all_day ? undefined : form.start_time,
                    end_time: form.all_day ? undefined : form.end_time,
                    is_available: form.is_available,
                    note: form.note,
                },
            });
            onSaved(saved);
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
            <DialogHeader onClose={close}>Log availability</DialogHeader>
            <DialogContent>
                <Stack spacing={2.5} sx={{ pt: 1 }}>
                    {error && <Alert severity="error">{error}</Alert>}

                    <FormControl component="fieldset">
                        <FormLabel component="legend" sx={{ mb: 1 }}>I am</FormLabel>
                        <ToggleButtonGroup exclusive fullWidth
                                           value={form.is_available ? 'yes' : 'no'}
                                           // MUI passes null when the selected button is clicked again: ignore that
                                           onChange={(e, v) => v && set('is_available', v === 'yes')}>
                            <ToggleButton value="no" color="error">Unavailable</ToggleButton>
                            <ToggleButton value="yes" color="success">Available</ToggleButton>
                        </ToggleButtonGroup>
                    </FormControl>

                    <FormControl component="fieldset">
                        <FormLabel component="legend">When</FormLabel>
                        <RadioGroup row name="repeat" value={form.repeat} onChange={e => set('repeat', e.target.value)}>
                            <FormControlLabel value="weekly" control={<Radio />} label="Every week" />
                            <FormControlLabel value="date" control={<Radio />} label="A specific date" />
                        </RadioGroup>
                    </FormControl>

                    {form.repeat === 'weekly' ? (
                        <TextField id="day_of_week" label="Day" select fullWidth
                                   value={form.day_of_week} onChange={e => set('day_of_week', e.target.value)}>
                            {DAYS.map((day, i) => <MenuItem key={day} value={i}>Every {day}</MenuItem>)}
                        </TextField>
                    ) : (
                        <TextField id="specific_date" label="Date" type="date" required fullWidth
                                   slotProps={{ ...SHRINK_LABEL, htmlInput: { min: todayIso() } }}
                                   value={form.specific_date} onChange={e => set('specific_date', e.target.value)} />
                    )}

                    <FormControlLabel label="All day"
                                      control={<Switch id="all_day" checked={form.all_day}
                                                       onChange={e => set('all_day', e.target.checked)} />} />

                    {!form.all_day && (
                        <Grid container spacing={2}>
                            <Grid size={6}>
                                <TextField id="start_time" label="From" type="time" required fullWidth
                                           slotProps={SHRINK_LABEL}
                                           value={form.start_time} onChange={e => set('start_time', e.target.value)} />
                            </Grid>
                            <Grid size={6}>
                                <TextField id="end_time" label="Until" type="time" required fullWidth
                                           slotProps={SHRINK_LABEL}
                                           value={form.end_time} onChange={e => set('end_time', e.target.value)} />
                            </Grid>
                        </Grid>
                    )}

                    <TextField id="note" label="Note (optional)" multiline rows={2} fullWidth
                               placeholder="e.g. college lectures" slotProps={{ htmlInput: { maxLength: 255 } }}
                               value={form.note} onChange={e => set('note', e.target.value)} />
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button variant="outlined" color="inherit" onClick={onClose} disabled={saving}>Cancel</Button>
                <Button type="submit" variant="contained" loading={saving}>Save</Button>
            </DialogActions>
        </Dialog>
    )
}

export default AvailabilityModal
