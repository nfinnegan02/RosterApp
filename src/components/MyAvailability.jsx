import { useEffect, useState } from 'react'
import {
    Box, Button, Alert, CircularProgress, List, ListItem, Paper, Chip, Typography, Grid,
} from '@mui/material'
import { apiFetch, apiJson } from '../api.js'
import { DAYS, formatDate, formatTimes } from '../availability.js'
import AvailabilityModal from './AvailabilityModal.jsx'

function fetchMine() {
    return apiJson('/api/availability/me');
}

/** Sort: weekly entries Monday→Sunday, then dates soonest first; times within each. */
function sortEntries(list) {
    return [...list].sort((a, b) => {
        const keyA = a.specific_date ? `1${a.specific_date}` : `0${a.day_of_week}`;
        const keyB = b.specific_date ? `1${b.specific_date}` : `0${b.day_of_week}`;
        return keyA.localeCompare(keyB) || (a.start_time ?? '').localeCompare(b.start_time ?? '');
    });
}

function EntryRow({ entry, onRemove, removing, divider }) {
    const when = entry.specific_date ? formatDate(entry.specific_date) : `Every ${DAYS[entry.day_of_week]}`;
    return (
        <ListItem
            divider={divider}
            alignItems="flex-start"
            sx={{ pr: 14 }}
            secondaryAction={
                <Button size="small" variant="outlined" color="inherit" onClick={() => onRemove(entry)}
                        loading={removing} aria-label={`Remove ${when}, ${formatTimes(entry)}`}>
                    Remove
                </Button>
            }
        >
            <Box>
                <Typography sx={{ fontWeight: 600 }}>{when}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                    <Chip size="small" color={entry.is_available ? 'success' : 'error'}
                          label={entry.is_available ? 'Available' : 'Unavailable'} />
                    <Typography variant="body2">{formatTimes(entry)}</Typography>
                </Box>
                {entry.note && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{entry.note}</Typography>
                )}
            </Box>
        </ListItem>
    )
}

function EntryList({ title, empty, entries, onRemove, removingId }) {
    return (
        <>
            <Typography variant="subtitle2" component="h3" color="text.secondary" gutterBottom>{title}</Typography>
            {entries.length === 0 ? (
                <Typography variant="body2" color="text.secondary">{empty}</Typography>
            ) : (
                <Paper variant="outlined">
                    <List disablePadding>
                        {entries.map((e, i) => (
                            <EntryRow key={e.availability_id} entry={e} onRemove={onRemove}
                                      removing={removingId === e.availability_id}
                                      divider={i < entries.length - 1} />
                        ))}
                    </List>
                </Paper>
            )}
        </>
    )
}

/** The signed-in user's availability: list, add (modal) and remove. */
function MyAvailability() {
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [modalKey, setModalKey] = useState(0);
    const [removingId, setRemovingId] = useState(null);

    useEffect(() => {
        fetchMine()
            .then(list => setEntries(sortEntries(list)))
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    function openModal() {
        setModalKey(k => k + 1); // fresh, empty form each time
        setShowModal(true);
    }

    async function remove(entry) {
        setError('');
        setRemovingId(entry.availability_id);
        try {
            const response = await apiFetch(`/api/availability/${entry.availability_id}`, { method: 'DELETE' });
            if (!response.ok && response.status !== 404) throw new Error('Could not remove that entry');
            setEntries(list => list.filter(e => e.availability_id !== entry.availability_id));
        } catch (err) {
            setError(err.message);
        } finally {
            setRemovingId(null);
        }
    }

    const weekly = entries.filter(e => !e.specific_date);
    const dated = entries.filter(e => e.specific_date);

    return (
        <Box component="section" aria-labelledby="availability-heading" sx={{ mt: 4 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 1 }}>
                <Typography id="availability-heading" variant="h5" component="h2">My availability</Typography>
                <Button variant="contained" onClick={openModal}>Log availability</Button>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                You're treated as available on any day you haven't marked as unavailable.
                Days you mark as available are taken as your preferred days to work.
            </Typography>

            {error && <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>{error}</Alert>}

            {loading ? (
                <Box sx={{ py: 4, textAlign: 'center' }}><CircularProgress /></Box>
            ) : entries.length === 0 ? (
                <Typography color="text.secondary">
                    You haven't logged any availability yet. Let your manager know when you can't work
                    before the rota is made.
                </Typography>
            ) : (
                <Grid container spacing={4}>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <EntryList title="Every week" empty="No weekly pattern set."
                                   entries={weekly} onRemove={remove} removingId={removingId} />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <EntryList title="Specific dates" empty="No upcoming dates."
                                   entries={dated} onRemove={remove} removingId={removingId} />
                    </Grid>
                </Grid>
            )}

            {showModal && (
                <AvailabilityModal
                    key={modalKey}
                    onClose={() => setShowModal(false)}
                    onSaved={saved => {
                        setEntries(list => sortEntries([...list, saved]));
                        setShowModal(false);
                    }}
                />
            )}
        </Box>
    )
}

export default MyAvailability
