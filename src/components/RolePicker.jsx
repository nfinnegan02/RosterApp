import {
    FormControl, FormLabel, FormControlLabel, FormHelperText, Checkbox, Grid, TextField, MenuItem,
} from '@mui/material'

/**
 * Checkboxes for job roles, plus a "primary" choice once 2+ are ticked.
 * value: { roles: string[], primary_role: string | null }
 * roleOptions: [{ value, label }] from GET /api/roles
 */
function RolePicker({ value, onChange, roleOptions, idPrefix = 'role' }) {
    const { roles, primary_role } = value;

    function toggle(role) {
        const next = roles.includes(role) ? roles.filter(r => r !== role) : [...roles, role];
        // Keep the primary valid: drop it if unticked, default to the first ticked role
        const primary = next.includes(primary_role) ? primary_role : (next[0] ?? null);
        onChange({ roles: next, primary_role: primary });
    }

    return (
        <FormControl component="fieldset" fullWidth>
            <FormLabel component="legend">Job roles</FormLabel>
            <Grid container columnSpacing={2}>
                {roleOptions.map(option => (
                    <Grid key={option.value} size={{ xs: 12, sm: 6 }}>
                        <FormControlLabel
                            label={option.label}
                            control={
                                <Checkbox
                                    id={`${idPrefix}-${option.value}`}
                                    checked={roles.includes(option.value)}
                                    onChange={() => toggle(option.value)}
                                />
                            }
                        />
                    </Grid>
                ))}
            </Grid>

            {roles.length > 1 && (
                <TextField
                    select
                    fullWidth
                    id={`${idPrefix}-primary`}
                    label="Primary role"
                    sx={{ mt: 2 }}
                    value={primary_role ?? ''}
                    onChange={e => onChange({ roles, primary_role: e.target.value })}
                >
                    {roles.map(role => (
                        <MenuItem key={role} value={role}>
                            {roleOptions.find(o => o.value === role)?.label ?? role}
                        </MenuItem>
                    ))}
                </TextField>
            )}
            {roles.length === 0 && (
                <FormHelperText sx={{ mx: 0 }}>
                    No roles selected: they can't be assigned to shifts until they have one.
                </FormHelperText>
            )}
        </FormControl>
    )
}

export default RolePicker
