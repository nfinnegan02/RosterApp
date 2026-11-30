import { useState } from 'react'
import { Stack, Button, IconButton, Typography } from '@mui/material'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import { addDays, mondayOf } from '../dates.js'
import { formatDate } from '../availability.js'

/** Previous / next / this week. value: the week's Monday ('YYYY-MM-DD'); onChange(newMonday). */
function WeekPicker({ value, onChange }) {
    const [thisWeek] = useState(() => mondayOf());   // read the clock once, not on every render

    return (
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <IconButton aria-label="Previous week" onClick={() => onChange(addDays(value, -7))}>
                <ChevronLeftIcon />
            </IconButton>
            <Typography aria-live="polite" sx={{ minWidth: 230, textAlign: 'center' }}>
                {formatDate(value)} – {formatDate(addDays(value, 6))}
            </Typography>
            <IconButton aria-label="Next week" onClick={() => onChange(addDays(value, 7))}>
                <ChevronRightIcon />
            </IconButton>
            <Button onClick={() => onChange(thisWeek)} disabled={value === thisWeek}>This week</Button>
        </Stack>
    )
}

export default WeekPicker
