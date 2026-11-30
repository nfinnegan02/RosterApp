import { useEffect, useState } from 'react'
import { Box, Alert, CircularProgress, Chip, Typography } from '@mui/material'
import { apiJson } from '../api.js'
import { mondayOf } from '../dates.js'
import WeekPicker from './WeekPicker.jsx'
import RosterGrid from './RosterGrid.jsx'

function StatusChip({ roster }) {
    if (roster.status === 'draft') return <Chip size="small" label="Draft" />;
    if (roster.has_unpublished_changes) return <Chip size="small" color="warning" label="Published, with changes" />;
    return <Chip size="small" color="success" label="Published" />;
}

/** Manager view of one week's draft roster. Read-only for now. */
function RosterWeek() {
    const [weekStart, setWeekStart] = useState(() => mondayOf());
    // The last answer from the API, tagged with the week it's for:
    // { week, roster } or { week, error }
    const [result, setResult] = useState(null);
    const [staff, setStaff] = useState([]);
    const [roleOptions, setRoleOptions] = useState([]);
    const [staffError, setStaffError] = useState('');

    // Staff and roles: load once
    useEffect(() => {
        Promise.all([apiJson('/api/staff'), apiJson('/api/roles')])
            .then(([staffList, roles]) => {
                setStaff(staffList);
                setRoleOptions(roles);
            })
            .catch(err => setStaffError(err.message));
    }, []);

    // Roster: reload whenever the week changes
    useEffect(() => {
        let ignore = false;   // drops the answer for an old week if the arrows are clicked quickly
        apiJson(`/api/rosters?week=${weekStart}`)
            .then(roster => { if (!ignore) setResult({ week: weekStart, roster }); })
            .catch(err => { if (!ignore) setResult({ week: weekStart, error: err.message }); });
        return () => { ignore = true; };
    }, [weekStart]);

    // Still loading until we have an answer for the week on screen
    const loading = result?.week !== weekStart;
    const roster = loading ? null : result.roster;
    const error = staffError || (loading ? '' : result.error);

    return (
        <Box component="section" aria-labelledby="roster-heading" sx={{ mt: 4 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Typography id="roster-heading" variant="h5" component="h2">Roster</Typography>
                    {roster && <StatusChip roster={roster} />}
                </Box>
                <WeekPicker value={weekStart} onChange={setWeekStart} />
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            {loading ? (
                <Box sx={{ py: 4, textAlign: 'center' }}><CircularProgress /></Box>
            ) : roster && (
                <RosterGrid weekStart={weekStart} shifts={roster.shifts} staff={staff} roleOptions={roleOptions} />
            )}
        </Box>
    )
}

export default RosterWeek
