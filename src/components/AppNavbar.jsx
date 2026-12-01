import { useState } from 'react'
import { NavLink } from 'react-router'
import {
  AppBar, Toolbar, Container, Typography, Button, Box, Chip, IconButton, Menu, MenuItem, Divider,
} from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import { useAuth } from '../auth/AuthContext.jsx'
import ChangePasswordDialog from './ChangePasswordDialog.jsx'

// NavLink adds the "active" class to the link for the current page
const navLinkSx = {
  '&.active': { color: 'primary.main', bgcolor: 'action.selected' },
};

function AppNavbar() {
  const { user, logout } = useAuth();
  const isManager = user.access_level === 'manager';
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [changingPassword, setChangingPassword] = useState(false);
  const closeMenu = () => setMenuAnchor(null);

  const links = [
    { to: '/', label: 'Home', end: true },
    ...(isManager ? [{ to: '/roster', label: 'Roster Management' }] : []),
  ];

  return (
    <AppBar position="static" color="default" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
      <Container>
        <Toolbar disableGutters sx={{ gap: 2 }}>
          <Typography variant="h6" component={NavLink} to="/"
                      sx={{ color: 'inherit', textDecoration: 'none', mr: 1 }}>
            Staff Rostering
          </Typography>

          {/* Wide screens: links inline */}
          <Box component="nav" aria-label="Main" sx={{ display: { xs: 'none', md: 'flex' }, gap: 1, flexGrow: 1 }}>
            {links.map(link => (
              <Button key={link.to} component={NavLink} to={link.to} end={link.end} color="inherit" sx={navLinkSx}>
                {link.label}
              </Button>
            ))}
          </Box>
          <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 2 }}>
            <Typography variant="body2">
              {user.first_name} {user.last_name}
            </Typography>
            {isManager && <Chip size="small" label="Manager" />}
            <Button color="inherit" size="small" onClick={() => setChangingPassword(true)}>Change password</Button>
            <Button variant="outlined" color="inherit" size="small" onClick={logout}>Sign out</Button>
          </Box>

          {/* Narrow screens: hamburger menu */}
          <IconButton sx={{ display: { md: 'none' }, ml: 'auto' }} aria-label="Open menu"
                      aria-controls={menuAnchor ? 'main-menu' : undefined} aria-haspopup="true"
                      onClick={e => setMenuAnchor(e.currentTarget)}>
            <MenuIcon />
          </IconButton>
          <Menu id="main-menu" anchorEl={menuAnchor} open={!!menuAnchor} onClose={closeMenu}>
            <Box sx={{ px: 2, py: 1 }}>
              <Typography variant="body2" color="text.secondary">
                {user.first_name} {user.last_name}{isManager && ' · Manager'}
              </Typography>
            </Box>
            {links.map(link => (
              <MenuItem key={link.to} component={NavLink} to={link.to} end={link.end} onClick={closeMenu}
                        sx={navLinkSx}>
                {link.label}
              </MenuItem>
            ))}
            <Divider />
            <MenuItem onClick={() => { closeMenu(); setChangingPassword(true); }}>Change password</MenuItem>
            <MenuItem onClick={() => { closeMenu(); logout(); }}>Sign out</MenuItem>
          </Menu>
          {changingPassword && <ChangePasswordDialog onClose={() => setChangingPassword(false)} />}
        </Toolbar>
      </Container>
    </AppBar>
  )
}

export default AppNavbar
