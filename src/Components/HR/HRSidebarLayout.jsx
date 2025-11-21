import { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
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
} from "@mui/material";

// 🧭 Modern and Meaningful Icons
import SpaceDashboardIcon from "@mui/icons-material/SpaceDashboard"; // Dashboard
import SettingsSuggestIcon from "@mui/icons-material/SettingsSuggest"; 
import GroupIcon from "@mui/icons-material/Group"; // Employee
import DevicesIcon from "@mui/icons-material/Devices"; // Assets
import WorkIcon from "@mui/icons-material/Work"; // Designations
import AccountTreeIcon from "@mui/icons-material/AccountTree"; 
import TuneIcon from "@mui/icons-material/Tune"; 
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import PaymentsIcon from "@mui/icons-material/Payments"; // Payroll Section
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn"; // Salary Component
import DescriptionIcon from "@mui/icons-material/Description"; // Salary Template
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong"; // Generate Payroll
import SummarizeIcon from "@mui/icons-material/Summarize"; // PaySlip
import BeachAccessIcon from "@mui/icons-material/BeachAccess";
import BadgeIcon from "@mui/icons-material/Badge"; // HR Module Section
import AssignmentTurnedInIcon from "@mui/icons-material/AssignmentTurnedIn"; // Document Verification
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import RequestQuoteIcon from "@mui/icons-material/RequestQuote";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet"; // Finance Section
import FolderIcon from "@mui/icons-material/Folder";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";

import AppHeader from "./HRAppHeader";

const drawerWidth = 240;

export default function HRSidebarLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [openMaster, setOpenMaster] = useState(false);
  const [openOrg, setOpenOrg] = useState(false);
  const [openPayroll, setOpenPayroll] = useState(false);
  const [openFinance, setOpenFinance] = useState(false);
  const [openHR, setOpenHR] = useState(false);

  const handleOrgClick = () => setOpenOrg(!openOrg);
  const handlePayrollClick = () => setOpenPayroll(!openPayroll);
  const handleMasterClick = () => setOpenMaster(!openMaster);
  const handleFinanceClick = () => setOpenFinance(!openFinance);
  const handleHRClick = () => setOpenHR(!openHR);
  

  return (
    <Box sx={{ display: "flex" }}>
      {/* Sidebar Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
            background: "#fff",
            borderRight: "1px solid #e0e0e0",
            color: "#333",
          },
        }}
      >
        
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            py: 2,
            backgroundColor: "#f8f9fa",
            borderBottom: "1px solid #e0e0e0",
          }}
        >
          <Typography variant="h6" fontWeight="bold" color="#111">
            HRMS
          </Typography>
        </Box>

        <Toolbar />

        {/* Navigation */}
        <Box sx={{ px: 1.5, mt: -6 }}>
          {/* Dashboard */}
          <ListItemButton
            onClick={() => navigate("/hr-dashboard")}
            selected={location.pathname === "/hr-dashboard"}
            sx={{
              borderRadius: 1.5,
              mb: 0.5,
              ...(location.pathname === "/hr-dashboard"
                ? {
                    backgroundColor: "#a8e06330",
                    "& .MuiListItemIcon-root, & .MuiListItemText-primary": {
                      color: "prmarly",
                      fontWeight: 600,
                    },
                  }
                : { "&:hover": { backgroundColor: "#f5f5f5" } }),
            }}
          >
            <ListItemIcon sx={{ minWidth: 35, color: "#555" }}>
              <SpaceDashboardIcon />
            </ListItemIcon>
            <ListItemText primary="Dashboard" />
          </ListItemButton>

          {/* Configurations */}
          <List>
            <ListItemButton onClick={handleOrgClick} sx={{ borderRadius: 1.5 }}>
              <ListItemIcon sx={{ minWidth: 35, color: "#666" }}>
                <SettingsSuggestIcon />
              </ListItemIcon>
              <ListItemText
                primary={<Typography sx={{ fontWeight: 500, fontSize: 15 }}>Configurations</Typography>}
              />
              {openOrg ? <ExpandLess /> : <ExpandMore />}
            </ListItemButton>

            <Collapse in={openOrg} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                {[
                  { name: "Employee", path: "/employe", icon: <GroupIcon /> },
                  { name: "Assets Allocation", path: "/assets", icon: <DevicesIcon /> },
                  { name: "Designations", path: "/designations", icon: <WorkIcon /> },
                  { name: "Department", path: "/department", icon: <AccountTreeIcon /> },
                  { name: "Configurations", path: "/configuration", icon: <TuneIcon /> },
                 {name: "Bulk upload", path: "/bulkupload", icon: <CloudUploadIcon />},
                ].map((item) => (
                  <ListItemButton
                    key={item.path}
                    sx={{
                      pl: 4,
                      borderRadius: 1,
                      ...(location.pathname === item.path
                        ? {
                            backgroundColor: "#a8e06330",
                            "& .MuiListItemIcon-root, & .MuiListItemText-primary": {
                                 color: (theme) => theme.palette.primary.main,
                              fontWeight: 600,
                            },
                          }
                        : { "&:hover": { backgroundColor: "#f5f5f5" } }),
                    }}
                    onClick={() => navigate(item.path)}
                  >
                    <ListItemIcon sx={{ minWidth: 35, color: "#666" }}>
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText primary={item.name} />
                  </ListItemButton>
                ))}
              </List>
            </Collapse>
          </List>

          {/* Payroll */}
          <List>
            <ListItemButton onClick={handlePayrollClick} sx={{ borderRadius: 1.5 }}>
              <ListItemIcon sx={{ minWidth: 35, color: "#666" }}>
                <PaymentsIcon />
              </ListItemIcon>
              <ListItemText
                primary={<Typography sx={{ fontWeight: 500, fontSize: 15 }}>Payroll</Typography>}
              />
              {openPayroll ? <ExpandLess /> : <ExpandMore />}
            </ListItemButton>

            <Collapse in={openPayroll} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                {/* Master Nested */}
                <ListItemButton onClick={handleMasterClick} sx={{ pl: 4, borderRadius: 1 }}>
                  <ListItemText
                    primary={<Typography variant="subtitle2">Master</Typography>}
                  />
                  {openMaster ? <ExpandLess /> : <ExpandMore />}
                </ListItemButton>

                <Collapse in={openMaster} timeout="auto" unmountOnExit>
                  <List component="div" disablePadding>
                    {[
                      { name: "Salary Component", path: "/salary", icon: <MonetizationOnIcon /> },
                      { name: "Salary Template", path: "/salary-template", icon: <DescriptionIcon /> },
                    ].map((item) => (
                      <ListItemButton
                        key={item.path}
                        sx={{
                          pl: 8,
                          borderRadius: 1,
                          ...(location.pathname === item.path
                            ? {
                                backgroundColor: "#a8e06330",
                                "& .MuiListItemIcon-root, & .MuiListItemText-primary": {
                                  color: "primary",
                                  fontWeight: 600,
                                },
                              }
                            : { "&:hover": { backgroundColor: "#f5f5f5" } }),
                        }}
                        onClick={() => navigate(item.path)}
                      >
                        <ListItemIcon sx={{ minWidth: 35, color: "#666" }}>
                          {item.icon}
                        </ListItemIcon>
                        <ListItemText primary={item.name} />
                      </ListItemButton>
                    ))}
                  </List>
                </Collapse>
                {[
                  { name: "Generate Payroll", path: "/genrate-payroll", icon: <ReceiptLongIcon /> },
                  // { name: "PaySlip", path: "/payslip", icon: <SummarizeIcon /> },
                ].map((item) => (
                  <ListItemButton
                    key={item.path}
                    sx={{
                      pl: 4,
                      borderRadius: 1,
                      ...(location.pathname === item.path
                        ? {
                            backgroundColor: "#a8e06330",
                            "& .MuiListItemIcon-root, & .MuiListItemText-primary": {
                              color: "primary",
                              fontWeight: 600,
                            },
                          }
                        : { "&:hover": { backgroundColor: "#f5f5f5" } }),
                    }}
                    onClick={() => navigate(item.path)}
                  >
                    <ListItemIcon sx={{ minWidth: 35, color: "#666" }}>
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText primary={item.name} />
                  </ListItemButton>
                ))}
              </List>
            </Collapse>
          </List>

          {/* HR Module */}
          <List>
            <ListItemButton onClick={handleHRClick} sx={{ borderRadius: 1.5 }}>
              <ListItemIcon sx={{ minWidth: 35, color: "#666" }}>
                <BadgeIcon />
              </ListItemIcon>
              <ListItemText
                primary={<Typography sx={{ fontWeight: 500, fontSize: 15 }}>HR</Typography>}
              />
              {openHR ? <ExpandLess /> : <ExpandMore />}
            </ListItemButton>

            <Collapse in={openHR} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                {[
                  { name: "Document Master", path: "/document-master", icon: <FolderIcon /> },
                     { name: "Leave Master", path: "/leave", icon: <BeachAccessIcon /> },
                  { name: "Document", path: "/document-verification", icon: <AssignmentTurnedInIcon /> },
               
                  
                ].map((item) => (
                  <ListItemButton
                    key={item.path}
                    sx={{
                      pl: 4,
                      borderRadius: 1,
                      ...(location.pathname === item.path
                        ? {
                            backgroundColor: "#a8e06330",
                            "& .MuiListItemIcon-root, & .MuiListItemText-primary": {
                              color: "primary",
                              fontWeight: 600,
                            },
                          }
                        : { "&:hover": { backgroundColor: "#f5f5f5" } }),
                    }}
                    onClick={() => navigate(item.path)}
                  >
                    <ListItemIcon sx={{ minWidth: 35, color: "#666" }}>
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText primary={item.name} />
                  </ListItemButton>
                ))}
              </List>
            </Collapse>
          </List>

          {/* Finance */}
{/* FINANCE Module */}
<List>
  <ListItemButton onClick={handleFinanceClick} sx={{ borderRadius: 1.5 }}>
    <ListItemIcon sx={{ minWidth: 35, color: "#666" }}>
      <AccountBalanceWalletIcon />
    </ListItemIcon>
    <ListItemText
      primary={<Typography sx={{ fontWeight: 500, fontSize: 15 }}>Finance</Typography>}
    />
    {openFinance ? <ExpandLess /> : <ExpandMore />}
  </ListItemButton>

  <Collapse in={openFinance} timeout="auto" unmountOnExit>
    <List component="div" disablePadding>
      {[
        {
          name: "Advance Requests",
          path: "/hr-advancerequest",
          icon: <RequestQuoteIcon />,
        },
        // you can add more submenu items here
      ].map((item) => (
        <ListItemButton
          key={item.path}
          sx={{
            pl: 4,
            borderRadius: 1,
            ...(location.pathname === item.path
              ? {
                  backgroundColor: "#a8e06330",
                  "& .MuiListItemIcon-root, & .MuiListItemText-primary": {
                    color: "primary.main",
                    fontWeight: 600,
                  },
                }
              : {
                  "&:hover": { backgroundColor: "#f5f5f5" },
                }),
          }}
          onClick={() => navigate(item.path)}
        >
          <ListItemIcon sx={{ minWidth: 35, color: "#666" }}>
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

      {/* Main Content */}
      <Box
        component="main"
        sx={{ flexGrow: 1, p: 3, bgcolor: "#f8f9fa", minHeight: "100vh" }}
      >
        <AppHeader />
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}
