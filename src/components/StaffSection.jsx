import { useState } from 'react'
import {
    Box, Button, Alert, CircularProgress, Chip, Typography, Paper,
    TableContainer, Table, TableHead, TableBody, TableRow, TableCell,
} from '@mui/material'
import { visuallyHidden } from '@mui/utils'
import { useAuth } from '../auth/AuthContext.jsx'
import AddStaffModal from './AddStaffModal.jsx'
import EditRolesModal from './EditRolesModal.jsx'
import StaffStatusModal from './StaffStatusModal.jsx'
import RoleBadges from './RoleBadges.jsx'

/**
 * Manager view of all staff: add people, edit roles and hours, deactivate/reactivate.
 * The staff list is owned by the page (RosterManagement) so the roster sees changes too.
 */
function StaffSection({ staff, setStaff, roleOptions, loading, loadError, onRetry }) {
    const { user } = useAuth();
    const [notice, setNotice] = useState('');

    const [showAdd, setShowAdd] = useState(false);
    const [editingRoles, setEditingRoles] = useState(null);   // staff member or null
    const [changingStatus, setChangingStatus] = useState(null);

    /** Swap the updated person into the list without refetching everything. */
    function replace(updated) {
        setStaff(list => list.map(s => (s.staff_id === updated.staff_id ? updated : s)));
    }

    return (
        <Box component="section" aria-labelledby="staff-heading" sx={{ mt: 4 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 2 }}>
                <Typography id="staff-heading" variant="h5" component="h2">Staff</Typography>
                <Button variant="contained" onClick={() => setShowAdd(true)} disabled={loading || !!loadError}>
                    Add staff member
                </Button>
            </Box>

            {notice && <Alert severity="success" onClose={() => setNotice('')} sx={{ mb: 2 }}>{notice}</Alert>}

            {loading ? (
                <Box sx={{ py: 4, textAlign: 'center' }}><CircularProgress /></Box>
            ) : loadError ? (
                <Alert severity="error" action={<Button color="inherit" size="small" onClick={onRetry}>Try again</Button>}>
                    Couldn't load staff: {loadError}
                </Alert>
            ) : staff.length === 0 ? (
                <Typography color="text.secondary">No staff yet. Add your first staff member to get started.</Typography>
            ) : (
                <TableContainer component={Paper} variant="outlined">
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Name</TableCell>
                                <TableCell>Email</TableCell>
                                <TableCell>Roles</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell><Box component="span" sx={visuallyHidden}>Actions</Box></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {staff.map(s => {
                                const isMe = s.staff_id === user.staff_id;
                                return (
                                    <TableRow key={s.staff_id} hover
                                              sx={s.is_active ? undefined : { '& td': { color: 'text.secondary' } }}>
                                        <TableCell>
                                            {s.first_name} {s.last_name}
                                            {s.access_level === 'manager' && <Chip size="small" label="Manager" sx={{ ml: 1 }} />}
                                            {isMe && (
                                                <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                                                    (you)
                                                </Typography>
                                            )}
                                        </TableCell>
                                        <TableCell>{s.email}</TableCell>
                                        <TableCell>
                                            <RoleBadges roles={s.roles} primaryRole={s.primary_role} roleOptions={roleOptions} />
                                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                                                {s.min_rest_hours}h rest between shifts
                                                {s.max_weekly_hours !== null && ` · max ${s.max_weekly_hours}h a week`}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            {s.is_active
                                                ? <Chip size="small" color="success" label="Active" />
                                                : <Chip size="small" label="Inactive" />}
                                            {s.is_active && s.must_change_password && (
                                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                                                    Hasn't signed in yet
                                                </Typography>
                                            )}
                                        </TableCell>
                                        <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                                            <Button size="small" variant="outlined" sx={{ mr: 1 }}
                                                    onClick={() => setEditingRoles(s)}
                                                    aria-label={`Edit roles and hours for ${s.first_name} ${s.last_name}`}>
                                                Roles &amp; hours
                                            </Button>
                                            {!isMe && (
                                                <Button size="small" variant="outlined" color={s.is_active ? 'error' : 'success'}
                                                        onClick={() => setChangingStatus(s)}
                                                        aria-label={`${s.is_active ? 'Deactivate' : 'Reactivate'} ${s.first_name} ${s.last_name}`}>
                                                    {s.is_active ? 'Deactivate' : 'Reactivate'}
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            <AddStaffModal
                show={showAdd}
                roleOptions={roleOptions}
                onClose={() => setShowAdd(false)}
                onCreated={created => {
                    setStaff(list => [...list, created]);
                    setNotice(`Added ${created.first_name} ${created.last_name}.`);
                }}
            />

            {editingRoles && (
                <EditRolesModal
                    key={editingRoles.staff_id}
                    staff={editingRoles}
                    roleOptions={roleOptions}
                    onClose={() => setEditingRoles(null)}
                    onSaved={updated => {
                        replace(updated);
                        setEditingRoles(null);
                        setNotice(`Updated ${updated.first_name} ${updated.last_name}.`);
                    }}
                />
            )}

            {changingStatus && (
                <StaffStatusModal
                    key={changingStatus.staff_id}
                    staff={changingStatus}
                    onClose={() => setChangingStatus(null)}
                    onSaved={updated => {
                        replace(updated);
                        setChangingStatus(null);
                        setNotice(`${updated.first_name} ${updated.last_name} is now ${updated.is_active ? 'active' : 'inactive'}.`);
                    }}
                />
            )}
        </Box>
    )
}

export default StaffSection
