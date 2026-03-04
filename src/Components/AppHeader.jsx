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
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { AuthService } from '../API/Auth.service';
import RevoLogo from '../assets/revo-logo.png';
import { useNavigate } from 'react-router-dom';

export default function AppHeader() {
  const [anchorEl, setAnchorEl] = useState(null);
  const authService = new AuthService();
  const navigate = useNavigate();

  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  /**
   * ✅ SAFE USER PARSE
   */
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  const fullName = user?.name || "Admin";
  const firstLetter = fullName.charAt(0).toUpperCase();

  /**
   * ✅ COMPANY LOGO URL BUILD
   * DB → public/temp/logo.png
   * Browser → http://localhost:3000/temp/logo.png
   */
  const companyLogo = user?.company?.logo
    ? `http://localhost:3000/${user.company.logo.replace("public/", "")}`
    : RevoLogo;

    console.log({companyLogo})

  /**
   * ✅ CLEAR STORAGE
   */
  const clearAllStorage = () => {
    localStorage.clear();
    sessionStorage.clear();

    document.cookie.split(';').forEach((c) => {
      document.cookie = c
        .replace(/^ +/, '')
        .replace(/=.*/, `=;expires=${new Date().toUTCString()};path=/`);
    });
  };

  
  /**
   * ✅ LOGOUT
   */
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
        backgroundColor: '#fff',
        color: '#333',
        zIndex: (theme) => theme.zIndex.drawer + 1,
        boxShadow: '0px 1px 4px rgba(0, 0, 0, 0.1)',
      }}
    >
      <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>

        {/* LEFT SECTION */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>

          {/* ✅ COMPANY LOGO */}
          <Box
            component="img"
            src={companyLogo}
            alt="Company Logo"
            onError={(e) => (e.target.src = RevoLogo)}
            sx={{
              height: 45,
              ml: 3,
              width: 'auto',
              objectFit: 'contain',
            }}
          />

          {/* SEARCH */}
          <Box
            sx={{
              position: 'relative',
              borderRadius: 2,
              backgroundColor: 'rgba(255,255,255,0.2)',
              ml: 1,
              width: '400px',
              marginLeft: '250px',
              display: 'flex',
              alignItems: 'center',
              px: 1,
            }}
          >
            <SearchIcon sx={{ color: '#999', fontSize: 20 }} />
            <InputBase
              placeholder="Search…"
              inputProps={{ 'aria-label': 'search' }}
              sx={{ color: '#333', ml: 1, width: '100%' }}
            />
          </Box>
        </Box>

        {/* RIGHT SECTION */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>

          <IconButton color="default" onClick={() => navigate('/adminhelplist')}>
            <HelpOutlineIcon sx={{ color: '#555' }} />
          </IconButton>

          <IconButton color="inherit">
            <Badge variant="dot" color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>

          <Typography sx={{ mr: -2 }}>{fullName}</Typography>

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

          {/* MENU */}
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