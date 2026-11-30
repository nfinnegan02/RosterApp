import { useEffect, useState } from 'react'
import { Typography } from '@mui/material'
import { apiJson } from '../api.js'
import StaffSection from '../components/StaffSection.jsx'
import RosterWeek from '../components/RosterWeek.jsx'

function fetchStaffAndRoles() {
  return Promise.all([apiJson('/api/staff'), apiJson('/api/roles')]);
}

/**
 * The staff list lives here and is shared by the roster and the staff table,
 * so adding someone or changing their roles shows up in the roster straight away.
 */
function RosterManagement() {
  const [staff, setStaff] = useState([]);
  const [roleOptions, setRoleOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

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

  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>Roster Management</Typography>
      <Typography color="text.secondary">Manage staff, availability and shifts here.</Typography>

      <RosterWeek staff={staff} roleOptions={roleOptions} staffError={loadError} />
      <StaffSection
        staff={staff}
        setStaff={setStaff}
        roleOptions={roleOptions}
        loading={loading}
        loadError={loadError}
        onRetry={retry}
      />
    </>
  )
}

export default RosterManagement
