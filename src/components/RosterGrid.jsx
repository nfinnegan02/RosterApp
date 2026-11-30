import { useMemo, useState } from 'react'
import {
    Table, TableHead, TableBody, TableRow, TableCell, TableContainer, Paper, Chip, Stack,
} from '@mui/material'
import { DAY_SHORT, weekDays, dayOf, timeOf, toIso } from '../dates.js'

const UNFILLED = 'unfilled';
const cellKey = (staffId, day) => `${staffId ?? UNFILLED}|${day}`;

// Keeps the name column visible when the table scrolls sideways on a phone
const stickyCol = { position: 'sticky', left: 0, bgcolor: 'background.paper', zIndex: 1, minWidth: 160 };

/**
 * Read-only week grid: one row per staff member (plus "Unfilled"), one column per day.
 * Only displays what it's given, so it can be reused for the published rota.
 * shifts: [{ shift_id, role, staff_id, start_at, end_at }]  (start_at/end_at 'YYYY-MM-DDTHH:MM')
 * Overnight shifts show on the day they start.
 */
function RosterGrid({ weekStart, shifts, staff, roleOptions }) {
    const days = weekDays(weekStart);
    const [today] = useState(() => toIso(new Date()));   // read the clock once, not on every render
    const roleLabel = role => roleOptions.find(o => o.value === role)?.label ?? role;

    // Group shifts by "staffId|day" once, so each cell is a quick lookup
    const byCell = useMemo(() => {
        const map = new Map();
        for (const shift of shifts) {
            const key = cellKey(shift.staff_id, dayOf(shift.start_at));
            map.set(key, [...(map.get(key) ?? []), shift]);
        }
        return map;
    }, [shifts]);

    // Active staff, plus inactive staff who still have shifts this week
    const rostered = new Set(shifts.map(s => s.staff_id));
    const rows = [
        { staff_id: null, name: 'Unfilled' },
        ...staff
            .filter(s => s.is_active || rostered.has(s.staff_id))
            .map(s => ({ staff_id: s.staff_id, name: `${s.first_name} ${s.last_name}` })),
    ];

    return (
        <TableContainer component={Paper} variant="outlined">
            <Table size="small">
                <TableHead>
                    <TableRow>
                        <TableCell sx={stickyCol}>Staff</TableCell>
                        {days.map((day, i) => (
                            <TableCell key={day}
                                       aria-current={day === today ? 'date' : undefined}
                                       sx={{
                                           minWidth: 130,
                                           fontWeight: day === today ? 700 : undefined,
                                           color: day === today ? 'primary.main' : undefined,
                                       }}>
                                {DAY_SHORT[i]} {Number(day.slice(8))}
                            </TableCell>
                        ))}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {rows.map(row => (
                        <TableRow key={row.staff_id ?? UNFILLED}>
                            <TableCell component="th" scope="row" sx={stickyCol}>{row.name}</TableCell>
                            {days.map(day => (
                                <TableCell key={day} sx={{ verticalAlign: 'top' }}>
                                    <Stack spacing={0.5} sx={{ alignItems: 'flex-start' }}>
                                        {(byCell.get(cellKey(row.staff_id, day)) ?? []).map(shift => (
                                            <Chip key={shift.shift_id} size="small"
                                                  color={row.staff_id === null ? 'warning' : 'primary'}
                                                  variant={row.staff_id === null ? 'outlined' : 'filled'}
                                                  title={shift.notes ?? undefined}
                                                  label={`${roleLabel(shift.role)} ${timeOf(shift.start_at)}–${timeOf(shift.end_at)}`} />
                                        ))}
                                    </Stack>
                                </TableCell>
                            ))}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    )
}

export default RosterGrid
