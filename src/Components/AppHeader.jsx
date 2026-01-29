import { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  IconButton,
  Avatar,
  Badge,
  InputBase,
  Menu,
  MenuItem,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import NotificationsIcon from '@mui/icons-material/Notifications';
import MailIcon from '@mui/icons-material/Mail';
import LanguageIcon from '@mui/icons-material/Language';
import { AuthService } from '../API/Auth.service';
import RevoLogo from '../assets/revo-logo.png';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { useNavigate } from 'react-router-dom';
export default function AppHeader() {
  const [anchorEl, setAnchorEl] = useState(null);
  const authService = new AuthService();
  const navigate = useNavigate();
  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);
  const user = JSON.parse(localStorage.getItem("user"));
  const fullName = user?.name || "Admin";
  const firstLetter = fullName.charAt(0).toUpperCase();

  const clearAllStorage = () => {
    // Clear localStorage
    localStorage.clear();

    // Clear sessionStorage
    sessionStorage.clear();

    // Clear all cookies
    document.cookie.split(';').forEach((c) => {
      document.cookie = c
        .replace(/^ +/, '')
        .replace(/=.*/, `=;expires=${new Date().toUTCString()};path=/`);
    });
  };

  const handleLogout = async () => {
    try {
      await authService.logout(); // call logout API
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      clearAllStorage(); // remove cookies and storage
      handleMenuClose();
      window.location.href = '/login'; // redirect to login page
    }
  };

  return (
    <AppBar
      position="fixed"
      sx={{
        backgroundColor: '#fff',
        color: '#333',
        zIndex: (theme) => theme.zIndex.drawer + 1,
        boxShadow: '0px 1px 4px rgba(0, 0, 0, 0.1)',
      }}
    >
      <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
        {/* Left Section */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              component="img"
              src={RevoLogo}
              alt="Revo Logo"
              sx={{
                height: 45,
                ml: 3,
                width: 'auto',
                objectFit: 'contain',
              }}
            />
          </Box>

          {/* Search bar */}
          <Box
            sx={{
              position: 'relative',
              borderRadius: 2,
              backgroundColor: 'rgba(255,255,255,0.2)',
              '&:hover': { backgroundColor: 'rgba(255,255,255,0.3)' },
              ml: 1,
              width: '400px',
              marginLeft: '250px',
              display: 'flex',
              alignItems: 'center',
              px: 1,
            }}
          >
            <SearchIcon sx={{ color: '#fff', fontSize: 20 }} />
            <InputBase
              placeholder="Search…"
              inputProps={{ 'aria-label': 'search' }}
              sx={{ color: '#fff', ml: 1, width: '100%' }}
            />
          </Box>
        </Box>

        {/* Right Section */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton
            color="default"
            onClick={() => navigate('/adminhelplist')}
          >
            <HelpOutlineIcon sx={{ color: '#555' }} />
          </IconButton>
          <IconButton color="inherit">
            <Badge variant="dot" color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>
          <Typography sx={{ mr: -2 }}>
            {fullName}
          </Typography>

          <IconButton onClick={handleMenuOpen}>
            <Avatar
              sx={{
                width: 35,
                height: 35,
                bgcolor: "#1976d2",
                fontSize: "14px"
              }}
            >
              {firstLetter}
            </Avatar>
          </IconButton>

          {/* Dropdown Menu */}
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          >
            <MenuItem onClick={handleLogout}>Logout</MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
