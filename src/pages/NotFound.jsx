import { Link as RouterLink } from 'react-router'
import { Link, Typography } from '@mui/material'

function NotFound() {
  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>Page not found</Typography>
      <Link component={RouterLink} to="/">Back to the weekly rota</Link>
    </>
  )
}

export default NotFound
