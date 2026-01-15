import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Collapse,
} from '@mui/material';
import WidgetsIcon from '@mui/icons-material/Widgets';
import AssessmentIcon from '@mui/icons-material/Assessment';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import AppHeader from './EmployeeHeader';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import AccessTimeFilledIcon from '@mui/icons-material/AccessTimeFilled';
import RequestQuoteIcon from '@mui/icons-material/RequestQuote';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import NoteAddIcon from '@mui/icons-material/NoteAdd';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import EventNoteIcon from '@mui/icons-material/EventNote';
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PersonSearchIcon from '@mui/icons-material/PersonSearch';
import HowToRegIcon from '@mui/icons-material/HowToReg';


const drawerWidth = 240;

export default function EmployeeSidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  // SINGLE accordion state (only one open at a time)
  const [openMenu, setOpenMenu] = useState(null);
  const toggleMenu = (menuName) => {
    setOpenMenu((prev) => (prev === menuName ? null : menuName));
  };

  // Safely get user and permissions
  let user = null;
  let hasClaimPermission = false;
  let hasLeavePermission = false;

  try {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      user = JSON.parse(userStr);
      const permissions = Array.isArray(user.permissions)
        ? user.permissions
        : [];
      hasClaimPermission = permissions.includes('Claim');
      hasLeavePermission = permissions.includes('Leave');
    }
  } catch (error) {
    console.error('Error parsing user data:', error);
  }

  return (
    <Box sx={{ display: 'flex', fontFamily: 'Montserrat, sans-serif' }}>
      {/* Sidebar Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            background: '#fff',
            borderRight: '1px solid #eee',
          },
        }}
      >
        {/* Sidebar Header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            py: 2,
            background: '#fff',
            color: '#111',
          }}
        >
          <Typography variant="h6" fontWeight="bold">
            Employee Panel
          </Typography>
        </Box>

        <Toolbar />

        {/* Sidebar Navigation */}
        <Box sx={{ px: 2, py: 1, mt: '-70px' }}>
          {/* Dashboard */}
          <ListItemButton
            onClick={() => navigate('/employee-dashboard')}
            selected={location.pathname === '/employee-dashboard'}
          >
            <ListItemIcon sx={{ minWidth: 35 }}>
               <AccountCircleIcon />
            </ListItemIcon>
            <ListItemText primary="Dashboard" />
          </ListItemButton>

          {/* Timesheet */}
          <ListItemButton
            sx={{ pl: 2 }}
            onClick={() => navigate('/timesheet')}
            selected={location.pathname === '/timesheet'}
          >
            <ListItemIcon sx={{ minWidth: 35 }}>
              <AccessTimeFilledIcon />
            </ListItemIcon>
            <ListItemText primary="Timesheet" />
          </ListItemButton>

          {/* CLAIM section (collapsible). click header -> toggleMenu('claim') */}
          <ListItemButton onClick={() => toggleMenu('claim')}>
            <ListItemIcon sx={{ minWidth: 35 }}>
                <RequestQuoteIcon />
            </ListItemIcon>
            <ListItemText primary="Claim" />
            {openMenu === 'claim' ? <ExpandLess /> : <ExpandMore />}
          </ListItemButton>

          <Collapse in={openMenu === 'claim'} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              {/* Claim (always visible as submenu) */}
              <ListItemButton
                sx={{ pl: 6 }}
                onClick={() => navigate('/finance')}
                selected={location.pathname === '/finance'}
              >
                <ListItemIcon sx={{ minWidth: 30 }}>
                   <ReceiptLongIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary="Claim" />
              </ListItemButton>

              {/* Claim Request (permission guarded) */}
              {hasClaimPermission && (
                <ListItemButton
                  sx={{ pl: 6 }}
                  onClick={() => navigate('/claim-request')}
                  selected={location.pathname === '/claim-request'}
                >
                  <ListItemIcon sx={{ minWidth: 30 }}>
                    <NoteAddIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary="Claim Request" />
                </ListItemButton>
              )}
            </List>
          </Collapse>

          {/* LEAVE section (collapsible). click header -> toggleMenu('leave') */}
          <ListItemButton onClick={() => toggleMenu('leave')}>
            <ListItemIcon sx={{ minWidth: 35 }}>
              <EventAvailableIcon />
            </ListItemIcon>
            <ListItemText primary="Leave" />
            {openMenu === 'leave' ? <ExpandLess /> : <ExpandMore />}
          </ListItemButton>

          <Collapse in={openMenu === 'leave'} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              <ListItemButton
                sx={{ pl: 6 }}
                onClick={() => navigate('/leave-request')}
                selected={location.pathname === '/leave-request'}
              >
                <ListItemIcon sx={{ minWidth: 30 }}>
                   <EventNoteIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary="Leave Request" />
              </ListItemButton>

              {hasLeavePermission && (
                <ListItemButton
                  sx={{ pl: 6 }}
                  onClick={() => navigate('/manageleave')}
                  selected={location.pathname === '/manageleave'}
                >
                  <ListItemIcon sx={{ minWidth: 30 }}>
                    <AssessmentIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary="Manage Leave" />
                </ListItemButton>
              )}
            </List>
          </Collapse>

          {/* Payroll */}
          <ListItemButton
            sx={{ pl: 2 }}
            onClick={() => navigate('/payrolladvance')}
            selected={location.pathname === '/payrolladvance'}
          >
            <ListItemIcon sx={{ minWidth: 35 }}>
               <CurrencyRupeeIcon />
            </ListItemIcon>
            <ListItemText primary="Advance Request" />
          </ListItemButton>

          {/* Advance Request */}
          <ListItemButton
            sx={{ pl: 2 }}
            onClick={() => navigate('/advancerequest')}
            selected={location.pathname === '/advancerequest'}
          >
            <ListItemIcon sx={{ minWidth: 35 }}>
              <CheckCircleIcon />
            </ListItemIcon>
            <ListItemText primary="Advance Approve" />
          </ListItemButton>

          <ListItemButton
            sx={{ pl: 2 }}
            onClick={() => navigate('/interview')}
            selected={location.pathname === '/interview'}
          >
            <ListItemIcon sx={{ minWidth: 35 }}>
             <PersonSearchIcon />

            </ListItemIcon>
            <ListItemText primary="Interview Request" />
          </ListItemButton>

          <ListItemButton
            sx={{ pl: 2 }}
            onClick={() => navigate('/attendence-my')}
            selected={location.pathname === '/attendence-my'}
          >
            <ListItemIcon sx={{ minWidth: 35 }}>
               <HowToRegIcon />
            </ListItemIcon>
            <ListItemText primary="My Attendance" />
          </ListItemButton>
        </Box>
      </Drawer>

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <AppHeader />
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}
