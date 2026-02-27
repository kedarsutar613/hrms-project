import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Drawer,
  IconButton,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';

import SidebarHeader from './SidebarHeader';
import SidebarMenu from './SidebarMenu';
import AppHeader from '../HRAppHeader';
import { Toolbar } from '@mui/material';

const drawerWidth = 280; // INCREASED from 260 to 280

export default function HRSidebarLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [openSubMenu, setOpenSubMenu] = useState(null);

  const toggleMenu = (menu) => {
    setOpenMenu((prev) => (prev === menu ? null : menu));
    setOpenSubMenu(null);
  };

  const toggleSubMenu = (sub) => {
    setOpenSubMenu((prev) => (prev === sub ? null : sub));
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleNavigation = (path) => {
    navigate(path);
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  const drawerContent = (
    <>
      <SidebarHeader />
      <Toolbar />
      <Box sx={{ px: 1.5, mt: -6, overflowY: 'auto', pb: 2 }}>
        <SidebarMenu
          location={location}
          openMenu={openMenu}
          openSubMenu={openSubMenu}
          toggleMenu={toggleMenu}
          toggleSubMenu={toggleSubMenu}
          onNavigate={handleNavigation}
        />
      </Box>
    </>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      {/* Mobile Menu Toggle Button */}
      {isMobile && (
        <IconButton
          onClick={handleDrawerToggle}
          sx={{
            position: 'fixed',
            top: 16,
            left: 16,
            zIndex: (theme) => theme.zIndex.drawer + 2,
            backgroundColor: '#fff',
            border: '1px solid #e0e0e0',
            padding: '8px',
            marginRight: '8px',
            '&:hover': { backgroundColor: '#f5f5f5' },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',

          }}
        >
          {mobileOpen ? <CloseIcon /> : <MenuIcon />}
        </IconButton>
      )}

      {/* Desktop Drawer */}
      {!isMobile && (
        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
              background: '#fff',
              borderRight: '1px solid #e0e0e0',
              color: '#333',
            },
          }}
        >
          {drawerContent}
        </Drawer>
      )}

      {/* Mobile Drawer (Modal) */}
      {isMobile && (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
              background: '#fff',
              borderRight: '1px solid #e0e0e0',
              color: '#333',
            },
          }}
        >
          {drawerContent}
        </Drawer>
      )}

      {/* Mobile Overlay Backdrop */}
      {isMobile && mobileOpen && (
        <Box
          onClick={handleDrawerToggle}
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            zIndex: (theme) => theme.zIndex.drawer - 1,
          }}
        />
      )}

      {/* PAGE CONTENT */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 'calc(60px + 16px) 16px 16px', sm: 3 },
          bgcolor: '#f8f9fa',
          minHeight: '100vh',
          width: '100%',
        }}
      >
        <AppHeader />
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}