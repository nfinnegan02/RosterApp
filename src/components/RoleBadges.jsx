import { Chip, Stack, Typography } from '@mui/material'

/** Shows a staff member's roles as chips, primary role first and highlighted. */
function RoleBadges({ roles, primaryRole, roleOptions }) {
    if (roles.length === 0) {
        return <Typography component="span" variant="body2" color="text.secondary">None</Typography>;
    }

    const label = role => roleOptions.find(o => o.value === role)?.label ?? role;
    const sorted = [...roles].sort((a, b) => (a === primaryRole ? -1 : b === primaryRole ? 1 : 0));

    return (
        <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 0.5 }}>
            {sorted.map(role => (
                <Chip key={role} size="small" label={label(role)}
                      color={role === primaryRole ? 'primary' : 'default'}
                      variant={role === primaryRole ? 'filled' : 'outlined'}
                      title={role === primaryRole ? 'Primary role' : undefined} />
            ))}
        </Stack>
    )
}

export default RoleBadges
