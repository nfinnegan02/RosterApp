import { useEffect, useState } from 'react'
import {
    Box, Button, Alert, CircularProgress, Chip, Typography, Paper,
    TableContainer, Table, TableHead, TableBody, TableRow, TableCell,
} from '@mui/material'
import { visuallyHidden } from '@mui/utils'
import { apiJson } from '../api.js'
import { useAuth } from '../auth/AuthContext.jsx'
import AddStaffModal from './AddStaffModal.jsx'
import EditRolesModal from './EditRolesModal.jsx'
import StaffStatusModal from './StaffStatusModal.jsx'
import RoleBadges from './RoleBadges.jsx'

/** Manager view of all staff: add people, edit roles, deactivate/reactivate. */
function StaffSection() {
    const { user } = useAuth();
    const [staff, setStaff] = useState([]);
    const [roleOptions, setRoleOptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [notice, setNotice] = useState('');

    const [showAdd, setShowAdd] = useState(false);
    const [editingRoles, setEditingRoles] = useState(null);   // staff member or null
    const [changingStatus, setChangingStatus] = useState(null);

    /** Fetches staff and the role list together; the caller stores the results. */
    function fetchStaffAndRoles() {
        return Promise.all([apiJson('/api/staff'), apiJson('/api/roles')]);
    }

    function showLoaded([staffList, roles]) {
        setStaff(staffList);
        setRoleOptions(roles);
    }

    useEffect(() => {
        fetchStaffAndRoles()
            .then(showLoaded)
            .catch(err => setLoadError(err.message))
            .finally(() => setLoading(false));
    }, []);

    function retry() {
        setLoadError('');
        setLoading(true);
        fetchStaffAndRoles()
            .then(showLoaded)
            .catch(err => setLoadError(err.message))
            .finally(() => setLoading(false));
    }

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
                <Alert severity="error" action={<Button color="inherit" size="small" onClick={retry}>Try again</Button>}>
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
                                        <TableCell><RoleBadges roles={s.roles} primaryRole={s.primary_role} roleOptions={roleOptions} /></TableCell>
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
                                                    aria-label={`Edit roles for ${s.first_name} ${s.last_name}`}>
                                                Edit roles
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
                        setNotice(`Updated roles for ${updated.first_name} ${updated.last_name}.`);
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
