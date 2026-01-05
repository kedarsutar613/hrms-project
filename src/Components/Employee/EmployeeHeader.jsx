import { useState, useEffect } from 'react';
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
import { AuthService } from '../../API/Auth.service';
import { useNavigate } from 'react-router-dom';
import RevoLogo from '../../assets/revo-logo.png';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
export default function AppHeader() {
  const [anchorEl, setAnchorEl] = useState(null);
  const [userName, setUserName] = useState('');
  const authService = new AuthService();
  const navigate = useNavigate();

  useEffect(() => {
    try {
      // Get user info from localStorage
      const userStr = localStorage.getItem('user');
      if (userStr) {
        const userObj = JSON.parse(userStr);

        // Handle if full response stored instead of user only
        if (userObj.user) {
          setUserName(userObj.user.name);
        } else {
          setUserName(userObj.name);
        }
      }
    } catch (err) {
      console.error('Error reading user from localStorage:', err);
    }
  }, []);

  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const clearAllStorage = () => {
    localStorage.clear();
    sessionStorage.clear();
    document.cookie.split(';').forEach((c) => {
      document.cookie = c
        .replace(/^ +/, '')
        .replace(/=.*/, `=;expires=${new Date().toUTCString()};path=/`);
    });
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      clearAllStorage();
      handleMenuClose();
      window.location.href = '/login';
    }
  };

  return (
    <AppBar
      position="fixed"
      sx={{
        background: 'linear-gradient(90deg, #fff)',
        zIndex: (theme) => theme.zIndex.drawer + 1,
        boxShadow: '0px 1px 4px rgba(0, 0, 0, 0.1)',
      }}
    >
      <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
        {/* Left Section */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {/* 🔵 Revo Logo */}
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

          <Typography
            variant="h6"
            noWrap
            sx={{
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            {userName ? `Welcome ${userName}` : 'Welcome'}
          </Typography>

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
        <Box
          sx={{ display: 'flex', alignItems: 'center', gap: 2, color: '#555' }}
        >
          <IconButton color="default" onClick={() => navigate('/emphelplist')}>
            <HelpOutlineIcon sx={{ color: '#555' }} />
          </IconButton>

          <IconButton
            color="inherit"
            onClick={() => navigate('/notificationsemp')}
          >
            <Badge variant="dot" color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>

          <IconButton onClick={handleMenuOpen}>
            <Avatar
              alt={userName || 'Profile'}
              sx={{ width: 35, height: 35 }}
            />
          </IconButton>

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
