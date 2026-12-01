import { Routes, Route, Navigate } from 'react-router'
import { Alert, Box, Button, CircularProgress, Container } from '@mui/material'
import AppNavbar from './components/AppNavbar.jsx'
import SignInPage from './components/SignInPage.jsx'
import Home from './pages/Home.jsx'
import RosterManagement from './pages/RosterManagement.jsx'
import NotFound from './pages/NotFound.jsx'
import { useAuth } from './auth/AuthContext.jsx'

function App() {
  const { authStatus, user, error, loading, logout } = useAuth();

  if (authStatus === 'unauthenticated') return <SignInPage />;
  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }
  // Signed in to Cognito, but no active staff record here (e.g. deactivated)
  if (!user) {
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <Alert severity="error" action={<Button color="inherit" onClick={logout}>Sign out</Button>}>
          {error || 'Could not load your account.'}
        </Alert>
      </Container>
    );
  }

  const isManager = user.access_level === 'manager';

  return (
    <>
      <AppNavbar />
      <Container component="main" sx={{ py: 4 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/roster" element={isManager ? <RosterManagement /> : <Navigate to="/" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Container>
    </>
  )
}

export default App
