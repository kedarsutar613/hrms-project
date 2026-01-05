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

// Icons
import SpaceDashboardIcon from '@mui/icons-material/SpaceDashboard';
import SettingsSuggestIcon from '@mui/icons-material/SettingsSuggest';
import GroupIcon from '@mui/icons-material/Group';
import DevicesIcon from '@mui/icons-material/Devices';
import WorkIcon from '@mui/icons-material/Work';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import TuneIcon from '@mui/icons-material/Tune';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import PaymentsIcon from '@mui/icons-material/Payments';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import DescriptionIcon from '@mui/icons-material/Description';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import BadgeIcon from '@mui/icons-material/Badge';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import BeachAccessIcon from '@mui/icons-material/BeachAccess';
import FolderIcon from '@mui/icons-material/Folder';
import RequestQuoteIcon from '@mui/icons-material/RequestQuote';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import AssessmentIcon from '@mui/icons-material/Assessment';
import AppHeader from './HRAppHeader';
import EventAvailableIcon from '@mui/icons-material/EventAvailable'; // Leave            // Salary
import FingerprintIcon from '@mui/icons-material/Fingerprint'; // Attendance
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
import GroupsIcon from '@mui/icons-material/Groups';
import PostAddIcon from '@mui/icons-material/PostAdd';
import AccessTimeFilledIcon from '@mui/icons-material/AccessTimeFilled';
import DashboardCustomizeIcon from '@mui/icons-material/DashboardCustomize';
import BuildIcon from '@mui/icons-material/Build';
import InsightsIcon from '@mui/icons-material/Insights';
import PersonSearchIcon from '@mui/icons-material/PersonSearch';
import RecordVoiceOverIcon from '@mui/icons-material/RecordVoiceOver';
import AddBoxIcon from '@mui/icons-material/AddBox';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import ChecklistRtlIcon from '@mui/icons-material/ChecklistRtl';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

const drawerWidth = 240;

export default function HRSidebarLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  // Single state to control ALL menus
  const [openMenu, setOpenMenu] = useState(null);
  const [openSubMenu, setOpenSubMenu] = useState(null);

  const toggleMenu = (menu) => {
    setOpenMenu((prev) => (prev === menu ? null : menu));
    setOpenSubMenu(null); // when switching menu, close submenus
  };

  const toggleSubMenu = (sub) => {
    setOpenSubMenu((prev) => (prev === sub ? null : sub));
  };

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
            borderRight: '1px solid #e0e0e0',
            color: '#333',
          },
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            py: 2,
            backgroundColor: '#f8f9fa',
            borderBottom: '1px solid #e0e0e0',
          }}
        >
          <Typography variant="h6" fontWeight="bold">
            HRMS
          </Typography>
        </Box>

        <Toolbar />

        {/* Menu */}
        <Box sx={{ px: 1.5, mt: -6 }}>
          {/* Dashboard */}
          <ListItemButton
            onClick={() => navigate('/hr-dashboard')}
            selected={location.pathname === '/hr-dashboard'}
            sx={{
              borderRadius: 1.5,
              mb: 0.5,
              ...(location.pathname === '/hr-dashboard'
                ? {
                    backgroundColor: '#a8e06330',
                    '& .MuiListItemIcon-root, & .MuiListItemText-primary': {
                      color: 'primary.main',
                      fontWeight: 600,
                    },
                  }
                : { '&:hover': { backgroundColor: '#f5f5f5' } }),
            }}
          >
            <ListItemIcon sx={{ minWidth: 35, color: '#555' }}>
              <SpaceDashboardIcon />
            </ListItemIcon>
            <ListItemText primary="Dashboard" />
          </ListItemButton>

          {/* CONFIGURATION MENU */}
          <List>
            <ListItemButton
              onClick={() => toggleMenu('org')}
              sx={{ borderRadius: 1.5 }}
            >
              <ListItemIcon sx={{ minWidth: 35, color: '#666' }}>
                <SettingsSuggestIcon />
              </ListItemIcon>
              <ListItemText primary="Configurations" />
              {openMenu === 'org' ? <ExpandLess /> : <ExpandMore />}
            </ListItemButton>

            <Collapse in={openMenu === 'org'} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                {[
                  { name: 'Employee', path: '/employe', icon: <GroupIcon /> },
                  {
                    name: 'Timesheet',
                    path: '/hrtimesheet',
                    icon: <AccessTimeIcon />,
                  },
                  {
                    name: 'Assets Allocation',
                    path: '/assets',
                    icon: <DevicesIcon />,
                  },
                  {
                    name: 'Repair Assets',
                    path: '/repair-asset',
                    icon: <BuildIcon />,
                  },
                  {
                    name: 'Designations',
                    path: '/designations',
                    icon: <WorkIcon />,
                  },
                  {
                    name: 'Department',
                    path: '/department',
                    icon: <AccountTreeIcon />,
                  },
                  {
                    name: 'Configurations',
                    path: '/configuration',
                    icon: <TuneIcon />,
                  },
                  {
                    name: 'Bulk upload',
                    path: '/bulkupload',
                    icon: <CloudUploadIcon />,
                  },
                ].map((item) => (
                  <ListItemButton
                    key={item.path}
                    sx={{
                      pl: 4,
                      borderRadius: 1,
                      ...(location.pathname === item.path
                        ? {
                            backgroundColor: '#a8e06330',
                            '& .MuiListItemText-primary': {
                              color: 'primary.main',
                              fontWeight: 600,
                            },
                          }
                        : {
                            '&:hover': { backgroundColor: '#f5f5f5' },
                          }),
                    }}
                    onClick={() => navigate(item.path)}
                  >
                    <ListItemIcon sx={{ minWidth: 35, color: '#666' }}>
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText primary={item.name} />
                  </ListItemButton>
                ))}
              </List>
            </Collapse>
          </List>

          {/* PAYROLL MENU */}
          <List>
            {/* PAYROLL MAIN MENU */}
            <ListItemButton
              onClick={() => toggleMenu('payroll')}
              sx={{ borderRadius: 1.5 }}
            >
              <ListItemIcon sx={{ minWidth: 35, color: '#666' }}>
                <PaymentsIcon />
              </ListItemIcon>
              <ListItemText primary="Payroll" />
              {openMenu === 'payroll' ? <ExpandLess /> : <ExpandMore />}
            </ListItemButton>

            {/* PAYROLL COLLAPSE */}
            <Collapse in={openMenu === 'payroll'} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                {/* MASTER SUBMENU */}
                <ListItemButton
                  onClick={() => toggleSubMenu('master')}
                  sx={{ pl: 4, borderRadius: 1 }}
                >
                  <ListItemText primary="Master" />
                  {openSubMenu === 'master' ? <ExpandLess /> : <ExpandMore />}
                </ListItemButton>

                {/* MASTER ITEMS */}
                <Collapse
                  in={openSubMenu === 'master'}
                  timeout="auto"
                  unmountOnExit
                >
                  <List component="div" disablePadding>
                    {[
                      {
                        name: 'Salary Component',
                        path: '/salary',
                        icon: <MonetizationOnIcon />,
                      },
                      {
                        name: 'Salary Template',
                        path: '/salary-template',
                        icon: <DescriptionIcon />,
                      },
                    ].map((item) => (
                      <ListItemButton
                        key={item.path}
                        sx={{
                          pl: 8,
                          borderRadius: 1,
                          ...(location.pathname === item.path
                            ? {
                                backgroundColor: '#a8e06330',
                                '& .MuiListItemText-primary': {
                                  color: 'primary.main',
                                  fontWeight: 600,
                                },
                              }
                            : { '&:hover': { backgroundColor: '#f5f5f5' } }),
                        }}
                        onClick={() => navigate(item.path)}
                      >
                        <ListItemIcon sx={{ minWidth: 35, color: '#666' }}>
                          {item.icon}
                        </ListItemIcon>
                        <ListItemText primary={item.name} />
                      </ListItemButton>
                    ))}
                  </List>
                </Collapse>

                {/* NON-MASTER PAYROLL ITEMS */}
                {[
                  {
                    name: 'Generate Payroll',
                    path: '/genrate-payroll',
                    icon: <ReceiptLongIcon />,
                  },
                ].map((item) => (
                  <ListItemButton
                    key={item.path}
                    sx={{
                      pl: 4,
                      borderRadius: 1,
                      ...(location.pathname === item.path
                        ? {
                            backgroundColor: '#a8e06330',
                            '& .MuiListItemText-primary': {
                              color: 'primary.main',
                              fontWeight: 600,
                            },
                          }
                        : { '&:hover': { backgroundColor: '#f5f5f5' } }),
                    }}
                    onClick={() => navigate(item.path)}
                  >
                    <ListItemIcon sx={{ minWidth: 35, color: '#666' }}>
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText primary={item.name} />
                  </ListItemButton>
                ))}

                {[
                  {
                    name: 'Report Payroll',
                    path: '/payrollreport',
                    icon: <AssessmentIcon />,
                  },
                ].map((item) => (
                  <ListItemButton
                    key={item.path}
                    sx={{
                      pl: 4,
                      borderRadius: 1,
                      ...(location.pathname === item.path
                        ? {
                            backgroundColor: '#a8e06330',
                            '& .MuiListItemText-primary': {
                              color: 'primary.main',
                              fontWeight: 600,
                            },
                          }
                        : { '&:hover': { backgroundColor: '#f5f5f5' } }),
                    }}
                    onClick={() => navigate(item.path)}
                  >
                    <ListItemIcon sx={{ minWidth: 35, color: '#666' }}>
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText primary={item.name} />
                  </ListItemButton>
                ))}
              </List>
            </Collapse>
          </List>

          {/* HR MODULE */}
          <List>
            <ListItemButton
              onClick={() => toggleMenu('hr')}
              sx={{ borderRadius: 1.5 }}
            >
              <ListItemIcon sx={{ minWidth: 35, color: '#666' }}>
                <BadgeIcon />
              </ListItemIcon>
              <ListItemText primary="HR" />
              {openMenu === 'hr' ? <ExpandLess /> : <ExpandMore />}
            </ListItemButton>

            <Collapse in={openMenu === 'hr'} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                {[
                  {
                    name: 'Document Master',
                    path: '/document-master',
                    icon: <FolderIcon />,
                  },
                  {
                    name: 'Leave Master',
                    path: '/leave',
                    icon: <BeachAccessIcon />,
                  },
                  {
                    name: 'Asset Master',
                    path: '/asset-categories',
                    icon: <Inventory2Icon />,
                  },
                  {
                    name: 'Document',
                    path: '/document-verification',
                    icon: <AssignmentTurnedInIcon />,
                  },
                ].map((item) => (
                  <ListItemButton
                    key={item.path}
                    sx={{
                      pl: 4,
                      borderRadius: 1,
                      ...(location.pathname === item.path
                        ? {
                            backgroundColor: '#a8e06330',
                            '& .MuiListItemText-primary': {
                              color: 'primary.main',
                              fontWeight: 600,
                            },
                          }
                        : {
                            '&:hover': { backgroundColor: '#f5f5f5' },
                          }),
                    }}
                    onClick={() => navigate(item.path)}
                  >
                    <ListItemIcon sx={{ minWidth: 35, color: '#666' }}>
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText primary={item.name} />
                  </ListItemButton>
                ))}
              </List>
            </Collapse>
          </List>

          {/* FINANCE */}
          <List>
            <ListItemButton
              onClick={() => toggleMenu('finance')}
              sx={{ borderRadius: 1.5 }}
            >
              <ListItemIcon sx={{ minWidth: 35, color: '#666' }}>
                <AccountBalanceWalletIcon />
              </ListItemIcon>
              <ListItemText primary="Finance" />
              {openMenu === 'finance' ? <ExpandLess /> : <ExpandMore />}
            </ListItemButton>

            <Collapse in={openMenu === 'finance'} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                {[
                  {
                    name: 'Advance Requests',
                    path: '/hr-advancerequest',
                    icon: <RequestQuoteIcon />,
                  },
                ].map((item) => (
                  <ListItemButton
                    key={item.path}
                    sx={{
                      pl: 4,
                      borderRadius: 1,
                      ...(location.pathname === item.path
                        ? {
                            backgroundColor: '#a8e06330',
                            '& .MuiListItemText-primary': {
                              color: 'primary.main',
                              fontWeight: 600,
                            },
                          }
                        : {
                            '&:hover': { backgroundColor: '#f5f5f5' },
                          }),
                    }}
                    onClick={() => navigate(item.path)}
                  >
                    <ListItemIcon sx={{ minWidth: 35, color: '#666' }}>
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText primary={item.name} />
                  </ListItemButton>
                ))}
              </List>
            </Collapse>
          </List>

          <List>
            <ListItemButton
              onClick={() => toggleMenu('report')} // ✅ SAME KEY USED EVERYWHERE
              sx={{ borderRadius: 1.5 }}
            >
              <ListItemIcon sx={{ minWidth: 35, color: '#666' }}>
                <DashboardCustomizeIcon />
              </ListItemIcon>

              <ListItemText primary="Reports" />

              {openMenu === 'report' ? <ExpandLess /> : <ExpandMore />}
            </ListItemButton>

            <Collapse in={openMenu === 'report'} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                {[
                  {
                    name: 'Employee',
                    path: '/employee-report',
                    icon: <GroupsIcon />,
                  },

                  {
                    name: 'Leave',
                    path: '/leave-report',
                    icon: <EventAvailableIcon />,
                  },
                  {
                    name: 'Salary',
                    path: '/salary-report',
                    icon: <CurrencyRupeeIcon />,
                  },
                  {
                    name: 'Attendance',
                    path: '/attendance-report',
                    icon: <FingerprintIcon />,
                  },
                  {
                    name: 'Expense',
                    path: '/expensereport-report',
                    icon: <PostAddIcon />,
                  },
                  {
                    name: 'Timesheet',
                    path: '/timesheet-report',
                    icon: <AccessTimeFilledIcon />,
                  },
                  {
                    name: 'Asset',
                    path: '/asset-report',
                    icon: <InsightsIcon />,
                  },
                ].map((item) => (
                  <ListItemButton
                    key={item.path}
                    sx={{
                      pl: 4,
                      borderRadius: 1,
                      ...(location.pathname === item.path
                        ? {
                            backgroundColor: '#a8e06330',
                            '& .MuiListItemText-primary': {
                              color: 'primary.main',
                              fontWeight: 600,
                            },
                          }
                        : {
                            '&:hover': { backgroundColor: '#f5f5f5' },
                          }),
                    }}
                    onClick={() => navigate(item.path)} // ✅ OPENS REPORT PAGE
                  >
                    <ListItemIcon sx={{ minWidth: 35, color: '#666' }}>
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText primary={item.name} />
                  </ListItemButton>
                ))}
              </List>
            </Collapse>
          </List>

          <List>
            <ListItemButton
              onClick={() => toggleMenu('recruitment')} // ✅ UNIQUE KEY
              sx={{ borderRadius: 1.5 }}
            >
              <ListItemIcon sx={{ minWidth: 35, color: '#666' }}>
                <PersonSearchIcon />
              </ListItemIcon>

              <ListItemText primary="Recruitment" />

              {openMenu === 'recruitment' ? <ExpandLess /> : <ExpandMore />}
            </ListItemButton>

            <Collapse
              in={openMenu === 'recruitment'}
              timeout="auto"
              unmountOnExit
            >
              <List component="div" disablePadding>
                {[
                  {
                    name: 'Interview',
                    path: '/recruitment',
                    icon: <RecordVoiceOverIcon />,
                  },
                  {
                    name: 'Application',
                    path: '/application',
                    icon: <AddBoxIcon />,
                  },
                  //         {
                  //   name: "Job List",
                  //   path: "/joblist",
                  //   icon: <PeopleAltIcon />
                  // },
                  {
                    name: 'Candidate List',
                    path: '/candidatelist',
                    icon: <HowToRegIcon />,
                  },
                  {
                    name: 'Candidate Selection',
                    path: '/selectedcandidate',
                    icon: <ChecklistRtlIcon />,
                  },
                ].map((item) => (
                  <ListItemButton
                    key={item.path}
                    sx={{
                      pl: 4,
                      borderRadius: 1,
                      ...(location.pathname === item.path
                        ? {
                            backgroundColor: '#a8e06330',
                            '& .MuiListItemText-primary': {
                              color: 'primary.main',
                              fontWeight: 600,
                            },
                          }
                        : {
                            '&:hover': { backgroundColor: '#f5f5f5' },
                          }),
                    }}
                    onClick={() => navigate(item.path)} // ✅ OPENS PAGE
                  >
                    <ListItemIcon sx={{ minWidth: 35, color: '#666' }}>
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText primary={item.name} />
                  </ListItemButton>
                ))}
              </List>
            </Collapse>
          </List>
        </Box>
      </Drawer>

      {/* PAGE CONTENT */}
      <Box
        component="main"
        sx={{ flexGrow: 1, p: 3, bgcolor: '#f8f9fa', minHeight: '100vh' }}
      >
        <AppHeader />
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}
