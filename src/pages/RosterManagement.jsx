import { Typography } from '@mui/material'
import StaffSection from '../components/StaffSection.jsx'

function RosterManagement() {
  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>Roster Management</Typography>
      <Typography color="text.secondary">Manage staff, availability and shifts here.</Typography>

      <StaffSection />
    </>
  )
}

export default RosterManagement
