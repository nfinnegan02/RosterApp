import { useMemo, useState } from 'react'
import {
    Table, TableHead, TableBody, TableRow, TableCell, TableContainer, Paper, Chip, Stack, IconButton, Typography,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import { DAY_SHORT, weekDays, dayOf, timeOf, toIso } from '../dates.js'
import { unavailableOn, availableOn, clashesWithShift, formatTimes } from '../availability.js'

const UNFILLED = 'unfilled';
const cellKey = (staffId, day) => `${staffId ?? UNFILLED}|${day}`;

// start_at/end_at are 'YYYY-MM-DDTHH:MM'; read both as UTC so clock changes don't skew the sum
const hoursOf = shift => (Date.parse(`${shift.end_at}:00Z`) - Date.parse(`${shift.start_at}:00Z`)) / 3_600_000;
const formatHours = hours => `${Math.round(hours * 10) / 10}h`;   // 7.5 -> '7.5h'

/** "32h this week", or "32h of 40h" when the person has a weekly limit (red if over it). */
function HoursTotal({ hours, limit, unfilled }) {
    const over = limit !== null && hours > limit;
    const text = unfilled
        ? `${formatHours(hours)} to fill`
        : limit !== null ? `${formatHours(hours)} of ${formatHours(limit)}` : `${formatHours(hours)} this week`;
    return (
        <Typography variant="caption" component="div" color={over ? 'error' : 'text.secondary'}
                    sx={{ fontWeight: 400 }}>
            {text}{over && ' (over limit)'}
        </Typography>
    );
}

// Keeps the name column visible when the table scrolls sideways on a phone
const stickyCol = { position: 'sticky', left: 0, bgcolor: 'background.paper', zIndex: 1, minWidth: 160 };

// The "+" button is faint until the cell is hovered or the button has keyboard focus
const addButtonSx = {
    opacity: 0.35,
    '&:focus-visible': { opacity: 1 },
    'td:hover &': { opacity: 1 },
};

/**
 * Week grid: one row per staff member (plus "Unfilled"), one column per day.
 * Only displays what it's given, so it can be reused for the published rota.
 * shifts: [{ shift_id, role, staff_id, start_at, end_at }]  (start_at/end_at 'YYYY-MM-DDTHH:MM')
 * Pass onAddShift(staffId, day) and onShiftClick(shift) to make it editable.
 * showUnfilled: include the "Unfilled" row. highlightStaffId: mark that person's row as "(you)".
 * availability: everyone's entries (with staff_id) to mark when people can't work. Optional.
 * onRequestClick(staffId, day, entry): when given, days people marked as available (shift requests)
 * show as dashed "ghost" shifts until a shift covers them; clicking one calls this.
 * showHours: show each row's total rostered hours for the week under the name
 * (against their weekly limit, if they have one).
 * Overnight shifts show on the day they start.
 */
function RosterGrid({
    weekStart, shifts, staff, roleOptions, onAddShift, onShiftClick, showUnfilled = true, highlightStaffId = null,
    availability = [], onRequestClick, showHours = false,
}) {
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

    // Total hours per row ("unfilled" for shifts nobody has yet)
    const hoursByRow = useMemo(() => {
        const map = new Map();
        for (const shift of shifts) {
            const key = shift.staff_id ?? UNFILLED;
            map.set(key, (map.get(key) ?? 0) + hoursOf(shift));
        }
        return map;
    }, [shifts]);

    // Active staff, plus inactive staff who still have shifts this week
    const rostered = new Set(shifts.map(s => s.staff_id));
    const rows = [
        ...(showUnfilled ? [{ staff_id: null, name: 'Unfilled' }] : []),
        ...staff
            .filter(s => s.is_active || rostered.has(s.staff_id))
            .map(s => ({
                staff_id: s.staff_id,
                name: `${s.first_name} ${s.last_name}${s.staff_id === highlightStaffId ? ' (you)' : ''}`,
                limit: s.max_weekly_hours ?? null,
            })),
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
                        <TableRow key={row.staff_id ?? UNFILLED}
                                  selected={row.staff_id !== null && row.staff_id === highlightStaffId}>
                            <TableCell component="th" scope="row"
                                       sx={{ ...stickyCol, fontWeight: row.staff_id === highlightStaffId ? 700 : undefined }}>
                                {row.name}
                                {showHours && <HoursTotal hours={hoursByRow.get(row.staff_id ?? UNFILLED) ?? 0}
                                                          limit={row.limit} unfilled={row.staff_id === null} />}
                            </TableCell>
                            {days.map((day, i) => {
                                const away = row.staff_id === null ? [] : unavailableOn(availability, row.staff_id, day, i);
                                const awayAllDay = away.some(e => !e.start_time);
                                const cellShifts = byCell.get(cellKey(row.staff_id, day)) ?? [];
                                // Requests nobody has turned into a shift yet
                                const requests = row.staff_id === null || !onRequestClick ? [] :
                                    availableOn(availability, row.staff_id, day, i).filter(entry =>
                                        !cellShifts.some(s => clashesWithShift(entry, timeOf(s.start_at), timeOf(s.end_at)))
                                    );
                                return (
                                <TableCell key={day}
                                           sx={{
                                               verticalAlign: 'top',
                                               // Hatched background when the person can't work at all that day
                                               ...(awayAllDay && {
                                                   backgroundImage: 'repeating-linear-gradient(135deg, transparent 0 6px, rgba(0,0,0,0.05) 6px 12px)',
                                               }),
                                           }}>
                                    <Stack spacing={0.5} sx={{ alignItems: 'flex-start' }}>
                                        {away.map(entry => (
                                            <Typography key={entry.availability_id} variant="caption" color="text.secondary"
                                                        title={entry.note ?? undefined}>
                                                Unavailable {entry.start_time ? formatTimes(entry) : 'all day'}
                                            </Typography>
                                        ))}
                                        {requests.map(entry => {
                                            const when = entry.start_time ? formatTimes(entry) : 'all day';
                                            return (
                                                <Chip key={`request-${entry.availability_id}`} size="small"
                                                      variant="outlined" color="primary"
                                                      label={`Available ${when}`}
                                                      title={entry.note ? `Request: ${entry.note}` : 'Shift request: click to accept'}
                                                      onClick={() => onRequestClick(row.staff_id, day, entry)}
                                                      aria-label={`Accept shift request from ${row.name}, ${DAY_SHORT[i]} ${Number(day.slice(8))}, ${when}`}
                                                      sx={{ borderStyle: 'dashed', opacity: 0.75, '&:hover, &:focus-visible': { opacity: 1 } }} />
                                            );
                                        })}
                                        {cellShifts.map(shift => {
                                            const label = `${roleLabel(shift.role)} ${timeOf(shift.start_at)}–${timeOf(shift.end_at)}`;
                                            return (
                                                <Chip key={shift.shift_id} size="small"
                                                      color={row.staff_id === null ? 'warning' : 'primary'}
                                                      variant={row.staff_id === null ? 'outlined' : 'filled'}
                                                      title={shift.notes ?? undefined}
                                                      label={label}
                                                      onClick={onShiftClick ? () => onShiftClick(shift) : undefined}
                                                      aria-label={onShiftClick ? `Edit ${label}, ${row.name}` : undefined} />
                                            );
                                        })}
                                        {onAddShift && (
                                            <IconButton size="small" sx={addButtonSx}
                                                        aria-label={`Add shift for ${row.name} on ${DAY_SHORT[i]} ${Number(day.slice(8))}`}
                                                        onClick={() => onAddShift(row.staff_id, day)}>
                                                <AddIcon fontSize="small" />
                                            </IconButton>
                                        )}
                                    </Stack>
                                </TableCell>
                                );
                            })}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    )
}

export default RosterGrid
