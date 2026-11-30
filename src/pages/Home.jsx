import { Typography } from '@mui/material'
import MyAvailability from '../components/MyAvailability.jsx'

function Home() {
  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>Weekly Rota</Typography>
      <Typography color="text.secondary">Published shifts for this week will appear here.</Typography>

      <MyAvailability />
    </>
  )
}

export default Home
