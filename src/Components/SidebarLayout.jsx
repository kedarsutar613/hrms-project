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

import DashboardIcon from '@mui/icons-material/Dashboard';
import AssessmentIcon from '@mui/icons-material/Assessment';
import BarChartIcon from '@mui/icons-material/BarChart';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import PeopleIcon from '@mui/icons-material/People';
import AppHeader from '../Components/AppHeader';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import ShieldIcon from '@mui/icons-material/Shield';  
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium'; // Plans
import DomainIcon from '@mui/icons-material/Domain';   
import PaymentsIcon from '@mui/icons-material/Payments';
import BusinessIcon from '@mui/icons-material/Business';                 // Firm
import RequestQuoteIcon from '@mui/icons-material/RequestQuote';         // Quotation
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';           // Invoices
import MoneyOffIcon from '@mui/icons-material/MoneyOff';                 // Expenses
import CreditCardIcon from '@mui/icons-material/CreditCard';

const drawerWidth = 260; // Increased from 240 to accommodate full text

export default function SidebarLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  // 🔥 NEW SINGLE STATE FOR ALL MENUS
  const [openMenu, setOpenMenu] = useState(null);

  // 🔥 NEW FUNCTION TO OPEN + AUTO CLOSE OTHER MENUS
  const toggleMenu = (menuName) => {
    setOpenMenu((prev) => (prev === menuName ? null : menuName));
  };

 let user = null;
let role;

try {
  const userStr = localStorage.getItem('user');
  user = userStr ? JSON.parse(userStr) : null;
  role = user?.role;
} catch {
  user = null;
  role = undefined;
}

  return (
    <Box sx={{ display: 'flex' }}>
      {/* Sidebar */}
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
            height: '100vh',
            top: 0,
          },
        }}
      >
        <Toolbar />

        {/* Navigation List */}
        <Box sx={{ px: 2, py: 1 }}>
          {/* Dashboard */}
          <ListItemButton
            onClick={() => navigate('/dashboard')}
            selected={location.pathname === '/dashboard'}
          >
            <ListItemIcon sx={{ minWidth: 35 }}>
              <AdminPanelSettingsIcon/>
            </ListItemIcon>
            <ListItemText 
              primary="Dashboard" 
              primaryTypographyProps={{ 
                style: { whiteSpace: 'nowrap' }
              }}
            />
          </ListItemButton>

          {/* 🔵 Masters Menu */}
          {role === 'SUPER-ADMIN' && (
            <>
              <ListItemButton onClick={() => toggleMenu('master')}>
                <ListItemIcon sx={{ minWidth: 35 }}>
                  <DashboardIcon />
                </ListItemIcon>
                <ListItemText 
                  primary="Masters" 
                  primaryTypographyProps={{ 
                    style: { whiteSpace: 'nowrap' }
                  }}
                />
                {openMenu === 'master' ? <ExpandLess /> : <ExpandMore />}
              </ListItemButton>

              <Collapse in={openMenu === 'master'} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  <ListItemButton
                    sx={{ pl: 6 }}
                    selected={location.pathname === '/role'}
                    onClick={() => navigate('/role')}
                  >
                    <ListItemIcon sx={{ minWidth: 30 }}>
                      <ShieldIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Role" 
                      primaryTypographyProps={{ 
                        style: { whiteSpace: 'nowrap' }
                      }}
                    />
                  </ListItemButton>

                  <ListItemButton
                    sx={{ pl: 6 }}
                    selected={location.pathname === '/plan-subscription'}
                    onClick={() => navigate('/plan-subscription')}
                  >
                    <ListItemIcon sx={{ minWidth: 30 }}>
                      <WorkspacePremiumIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Plans / Subscription" 
                      primaryTypographyProps={{ 
                        style: { whiteSpace: 'nowrap' }
                      }}
                    />
                  </ListItemButton>

                  <ListItemButton
                    sx={{ pl: 6 }}
                    selected={location.pathname === '/company'}
                    onClick={() => navigate('/company')}
                  >
                    <ListItemIcon sx={{ minWidth: 30 }}>
                      <DomainIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Company" 
                      primaryTypographyProps={{ 
                        style: { whiteSpace: 'nowrap' }
                      }}
                    />
                  </ListItemButton>
                </List>
              </Collapse>
            </>
          )}

          {/* 🔵 Billing Menu */}
          {role === 'SUPER-ADMIN' && (
            <>
              <ListItemButton onClick={() => toggleMenu('billing')}>
                <ListItemIcon sx={{ minWidth: 35 }}>
                 <PaymentsIcon />
                </ListItemIcon>
                <ListItemText 
                  primary="Billing" 
                  primaryTypographyProps={{ 
                    style: { whiteSpace: 'nowrap' }
                  }}
                />
                {openMenu === 'billing' ? <ExpandLess /> : <ExpandMore />}
              </ListItemButton>

              <Collapse
                in={openMenu === 'billing'}
                timeout="auto"
                unmountOnExit
              >
                <List component="div" disablePadding>
                  <ListItemButton
                    sx={{ pl: 6 }}
                    selected={location.pathname.startsWith('/firm')}
                    onClick={() => navigate('/firm')}
                  >
                    <ListItemIcon sx={{ minWidth: 30 }}>
                       <BusinessIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Firm" 
                      primaryTypographyProps={{ 
                        style: { whiteSpace: 'nowrap' }
                      }}
                    />
                  </ListItemButton>

                  <ListItemButton
                    sx={{ pl: 6 }}
                    selected={location.pathname.startsWith('/quotation')}
                    onClick={() => navigate('/quotation')}
                  >
                    <ListItemIcon sx={{ minWidth: 30 }}>
                      <RequestQuoteIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Quotation" 
                      primaryTypographyProps={{ 
                        style: { whiteSpace: 'nowrap' }
                      }}
                    />
                  </ListItemButton>

                  <ListItemButton
                    sx={{ pl: 6 }}
                    selected={location.pathname.startsWith('/invoicemasterpage')}
                    onClick={() => navigate('/invoicemasterpage')}
                  >
                    <ListItemIcon sx={{ minWidth: 30 }}>
                       <ReceiptLongIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Invoices" 
                      primaryTypographyProps={{ 
                        style: { whiteSpace: 'nowrap' }
                      }}
                    />
                  </ListItemButton>

                  <ListItemButton
                    sx={{ pl: 6 }}
                    selected={location.pathname.startsWith('/expenses')}
                    onClick={() => navigate('/expenses')}
                  >
                    <ListItemIcon sx={{ minWidth: 30 }}>
                     <MoneyOffIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Expenses" 
                      primaryTypographyProps={{ 
                        style: { whiteSpace: 'nowrap' }
                      }}
                    />
                  </ListItemButton>

                  <ListItemButton
                    sx={{ pl: 6 }}
                    selected={location.pathname.startsWith('/payment')}
                    onClick={() => navigate('/payment')}
                  >
                    <ListItemIcon sx={{ minWidth: 30 }}>
                      <CreditCardIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Payment" 
                      primaryTypographyProps={{ 
                        style: { whiteSpace: 'nowrap' }
                      }}
                    />
                  </ListItemButton>
                </List>
              </Collapse>
            </>
          )}

          {/* Reports */}
          <ListItemButton
            onClick={() => navigate('/report')}
            selected={location.pathname === '/report'}
          >
            <ListItemIcon sx={{ minWidth: 35 }}>
               <AssessmentIcon />
            </ListItemIcon>
            <ListItemText 
              primary="Reports" 
              primaryTypographyProps={{ 
                style: { whiteSpace: 'nowrap' }
              }}
            />
          </ListItemButton>
        </Box>
      </Drawer>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          minHeight: '100vh',
          backgroundColor: '#f5f5f5',
        }}
      >
        <AppHeader />
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}