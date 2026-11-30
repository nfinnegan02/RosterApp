import { Typography } from '@mui/material'
import StaffSection from '../components/StaffSection.jsx'
import RosterWeek from '../components/RosterWeek.jsx'

function RosterManagement() {
  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>Roster Management</Typography>
      <Typography color="text.secondary">Manage staff, availability and shifts here.</Typography>

      <RosterWeek />
      <StaffSection />
    </>
  )
}

export default RosterManagement
