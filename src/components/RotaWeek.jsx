import { useEffect, useState } from 'react'
import { Box, Alert, CircularProgress, Typography, ToggleButtonGroup, ToggleButton } from '@mui/material'
import { apiJson } from '../api.js'
import { mondayOf } from '../dates.js'
import { useAuth } from '../auth/AuthContext.jsx'
import WeekPicker from './WeekPicker.jsx'
import RosterGrid from './RosterGrid.jsx'

/**
 * The published rota for everyone (read-only), from GET /api/rota.
 * Staff can't load the staff list, so the grid's rows come from the names on the shifts.
 */
function RotaWeek() {
    const { user } = useAuth();
    const [weekStart, setWeekStart] = useState(() => mondayOf());
    const [result, setResult] = useState(null);      // { week, rota } or { week, error }
    const [roleOptions, setRoleOptions] = useState([]);
    const [show, setShow] = useState('mine');        // 'mine' | 'everyone'

    useEffect(() => {
        apiJson('/api/roles').then(setRoleOptions).catch(() => {});   // labels only: raw role names are a fine fallback
    }, []);

    useEffect(() => {
        let ignore = false;   // drops the answer for an old week if the arrows are clicked quickly
        apiJson(`/api/rota?week=${weekStart}`)
            .then(rota => { if (!ignore) setResult({ week: weekStart, rota }); })
            .catch(err => { if (!ignore) setResult({ week: weekStart, error: err.message }); });
        return () => { ignore = true; };
    }, [weekStart]);

    const loading = result?.week !== weekStart;
    const rota = loading ? null : result.rota;
    const error = loading ? '' : result.error;

    const allShifts = rota?.shifts ?? [];
    // Unfilled shifts aren't useful to staff, so only show assigned ones
    const assigned = allShifts.filter(s => s.staff_id !== null);
    const shifts = show === 'mine' ? assigned.filter(s => s.staff_id === user.staff_id) : assigned;

    // One row per person on the rota, you first, then by surname
    const people = new Map();
    for (const s of shifts) {
        people.set(s.staff_id, { staff_id: s.staff_id, first_name: s.first_name, last_name: s.last_name, is_active: true });
    }
    if (show === 'mine') {
        people.set(user.staff_id, { staff_id: user.staff_id, first_name: user.first_name, last_name: user.last_name, is_active: true });
    }
    const staff = [...people.values()].sort((a, b) =>
        (b.staff_id === user.staff_id) - (a.staff_id === user.staff_id) ||
        a.last_name.localeCompare(b.last_name) || a.first_name.localeCompare(b.first_name)
    );

    const myCount = assigned.filter(s => s.staff_id === user.staff_id).length;

    return (
        <Box component="section" aria-labelledby="rota-heading">
            <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 2 }}>
                <Typography id="rota-heading" variant="h4" component="h1">Weekly Rota</Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
                    <WeekPicker value={weekStart} onChange={setWeekStart} />
                    <ToggleButtonGroup exclusive size="small" value={show} aria-label="Whose shifts to show"
                                       onChange={(e, v) => v && setShow(v)}>
                        <ToggleButton value="mine">My shifts</ToggleButton>
                        <ToggleButton value="everyone">Everyone</ToggleButton>
                    </ToggleButtonGroup>
                </Box>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            {loading ? (
                <Box sx={{ py: 4, textAlign: 'center' }}><CircularProgress /></Box>
            ) : rota && !rota.published_at ? (
                <Alert severity="info">The rota for this week hasn't been published yet.</Alert>
            ) : rota && (
                <>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        {myCount === 0
                            ? "You're not rostered this week."
                            : `You have ${myCount} ${myCount === 1 ? 'shift' : 'shifts'} this week.`}
                    </Typography>
                    {shifts.length > 0 || show === 'mine' ? (
                        <RosterGrid
                            weekStart={weekStart}
                            shifts={shifts}
                            staff={staff}
                            roleOptions={roleOptions}
                            showUnfilled={false}
                            highlightStaffId={user.staff_id}
                        />
                    ) : (
                        <Typography color="text.secondary">No one is rostered this week.</Typography>
                    )}
                </>
            )}
        </Box>
    )
}

export default RotaWeek
