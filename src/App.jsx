import { Routes, Route, Navigate } from 'react-router'
import { Box, CircularProgress, Container } from '@mui/material'
import AppNavbar from './components/AppNavbar.jsx'
import LoginModal from './components/LoginModal.jsx'
import ChangePasswordModal from './components/ChangePasswordModal.jsx'
import Home from './pages/Home.jsx'
import RosterManagement from './pages/RosterManagement.jsx'
import NotFound from './pages/NotFound.jsx'
import { useAuth } from './auth/AuthContext.jsx'

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }
  if (!user) return <LoginModal />;
  // Pages don't mount (so fetch nothing) until a temporary password is replaced
  if (user.must_change_password) return <ChangePasswordModal />;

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
