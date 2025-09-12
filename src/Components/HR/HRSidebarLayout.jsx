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
  Divider,
  Collapse,
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import AssessmentIcon from "@mui/icons-material/Assessment";
import BarChartIcon from "@mui/icons-material/BarChart";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import WidgetsIcon from "@mui/icons-material/Widgets";
import PeopleIcon from "@mui/icons-material/People";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import BusinessIcon from "@mui/icons-material/Business";
import AppHeader from "./HRAppHeader";

const drawerWidth = 240;

export default function HRSidebarLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [openMaster, setOpenMaster] = useState(false);
  const [openBilling, setOpenBilling] = useState(false);

  // Get user role safely
  let role;
  try {
    const userStr = localStorage.getItem("user");
    role = userStr ? JSON.parse(userStr)?.role : undefined;
  } catch {
    role = undefined;
  }

  return (
    <Box sx={{ display: "flex" }}>
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
            background: "#fff",
            borderRight: "1px solid #eee",
          },
        }}
      >
        {/* App Title */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            py: 2,
            background: "linear-gradient(90deg, #4481eb, #04befe)",
            color: "#fff",
          }}
        >
          <Typography variant="h6" fontWeight="bold">
            Gradient able
          </Typography>
        </Box>

        <Toolbar />

        {/* Navigation */}
        <Box sx={{ px: 2, py: 1 }}>
          <Typography
            variant="caption"
            fontWeight="bold"
            marginTop="-55px"
            sx={{ color: "#888", mb: 1, display: "block" }}
          >
            Navigation  HR
          </Typography>

          <ListItemButton
            onClick={() => navigate("/hr-dashboard")}
            selected={location.pathname === "/hr-dashboard"}
          >
            <ListItemIcon sx={{ minWidth: 35 }}>
              <WidgetsIcon />
            </ListItemIcon>
            <ListItemText primary="Dashboard" />
          </ListItemButton>

          {/* Masters Menu */}
         
            <>
              <ListItemButton onClick={() => navigate("/employe")}
                selected={location.pathname === "/employe"}>
                <ListItemIcon sx={{ minWidth: 35 }}>
                  <DashboardIcon />
                </ListItemIcon>
                <ListItemText primary="Masters" />
                {/* {openMaster ? <ExpandLess /> : <ExpandMore />} */}
              </ListItemButton>

              {/* <Collapse in={openMaster} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  <ListItemButton
                    sx={{ pl: 6 }}
                    selected={location.pathname === "/role"}
                    onClick={() => navigate("/role")}
                  >
                    <ListItemIcon sx={{ minWidth: 30 }}>
                      <AssessmentIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="Role" />
                  </ListItemButton>

                  <ListItemButton
                    sx={{ pl: 6 }}
                    selected={location.pathname === "/plan-subscription"}
                    onClick={() => navigate("/plan-subscription")}
                  >
                    <ListItemIcon sx={{ minWidth: 30 }}>
                      <BarChartIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="Plans / Subscription" />
                  </ListItemButton>

                  <ListItemButton
                    sx={{ pl: 6 }}
                    selected={location.pathname === "/company"}
                    onClick={() => navigate("/company")}
                  >
                    <ListItemIcon sx={{ minWidth: 30 }}>
                      <BarChartIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="Company" />
                  </ListItemButton>

                  <ListItemButton
                    sx={{ pl: 6 }}
                    selected={location.pathname === "/sales"}
                    onClick={() => navigate("/sales")}
                  >
                    <ListItemIcon sx={{ minWidth: 30 }}>
                      <BarChartIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="Allowed Roles" />
                  </ListItemButton>
                </List>
              </Collapse> */}
            </>
        

          {/* Billing Menu */}
          {/* {role === "SUPER-ADMIN" && (
            <>
              <ListItemButton onClick={() => setOpenBilling(!openBilling)}>
                <ListItemIcon sx={{ minWidth: 35 }}>
                  <DashboardIcon />
                </ListItemIcon>
                <ListItemText primary="Billing" />
                {openBilling ? <ExpandLess /> : <ExpandMore />}
              </ListItemButton>

              <Collapse in={openBilling} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  <ListItemButton
                    sx={{ pl: 6 }}
                    selected={location.pathname.startsWith("/firm")}
                    onClick={() => navigate("/firm")}
                  >
                    <ListItemIcon sx={{ minWidth: 30 }}>
                      <AssessmentIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="Firm / Client" />
                  </ListItemButton>

                  <ListItemButton
                    sx={{ pl: 6 }}
                    selected={location.pathname.startsWith("/quatation")}
                    onClick={() => navigate("/quatation")}
                  >
                    <ListItemIcon sx={{ minWidth: 30 }}>
                      <AssessmentIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="Quotation" />
                  </ListItemButton>

                  <ListItemButton
                    sx={{ pl: 6 }}
                    selected={location.pathname.startsWith("/invoicemasterpage")}
                    onClick={() => navigate("/invoicemasterpage")}
                  >
                    <ListItemIcon sx={{ minWidth: 30 }}>
                      <AssessmentIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="Invoices" />
                  </ListItemButton>

                  <ListItemButton
                    sx={{ pl: 6 }}
                    selected={location.pathname.startsWith("/expenses")}
                    onClick={() => navigate("/expenses")}
                  >
                    <ListItemIcon sx={{ minWidth: 30 }}>
                      <AssessmentIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="Expenses" />
                  </ListItemButton>
                </List>
              </Collapse>
            </>
          )} */}

          {/* Reports - visible to all */}
          {/* <ListItemButton
            onClick={() => navigate("/users")}
            selected={location.pathname === "/users"}
          >
            <ListItemIcon sx={{ minWidth: 35 }}>
              <PeopleIcon />
            </ListItemIcon>
            <ListItemText primary="Reports" />
          </ListItemButton> */}
        </Box>

        <Divider />

        {/* Admin Panel */}
        {/* {role === "SUPER-ADMIN" && (
          <Box sx={{ px: 2, py: 1 }}>
            <Typography variant="caption" fontWeight="bold" sx={{ color: "#888", mb: 1, display: "block" }}>
              Admin Panel
            </Typography>
            <List>
              <ListItemButton
                onClick={() => navigate("/hospital")}
                selected={location.pathname === "/hospital"}
              >
                <ListItemIcon sx={{ minWidth: 35 }}>
                  <LocalHospitalIcon />
                </ListItemIcon>
                <ListItemText primary="Hospital" />
              </ListItemButton>

              <ListItemButton
                onClick={() => navigate("/helpdesk")}
                selected={location.pathname === "/helpdesk"}
              >
                <ListItemIcon sx={{ minWidth: 35 }}>
                  <HelpOutlineIcon />
                </ListItemIcon>
                <ListItemText primary="Helpdesk" />
              </ListItemButton>

              <ListItemButton
                onClick={() => navigate("/crm")}
                selected={location.pathname === "/crm"}
              >
                <ListItemIcon sx={{ minWidth: 35 }}>
                  <BusinessIcon />
                </ListItemIcon>
                <ListItemText primary="Project & CRM" />
              </ListItemButton>
            </List>
          </Box>
        )} */}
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
