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
        <Box sx={{ px: 2, py: 1,marginTop:"-60px" }}>
            {/* <Typography
              variant="caption"
              fontWeight="bold"
              marginTop="-55px"
              sx={{ color: "#888", mb: 1, display: "block" }}
            >
              Navigation HR
            </Typography> */}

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
            <ListItemButton
              onClick={() => navigate("/employe")}
              selected={location.pathname === "/employe"}
            >
              <ListItemIcon sx={{ minWidth: 35 }}>
                <DashboardIcon />
              </ListItemIcon>
              <ListItemText primary="Masters" />
              {/* {openMaster ? <ExpandLess /> : <ExpandMore />} */}
            </ListItemButton>
          </>

          <ListItemButton
            onClick={() => navigate("/assets")}
            selected={location.pathname === "/assets"}
          >
            <ListItemIcon sx={{ minWidth: 35 }}>
              <AssessmentIcon />
            </ListItemIcon>
            <ListItemText primary="Assets" />
          </ListItemButton>

          <ListItemButton
            onClick={() => navigate("/designations")}
            selected={location.pathname === "/designations"}
          >
            <ListItemIcon sx={{ minWidth: 35 }}>
              <DashboardIcon />
            </ListItemIcon>
            <ListItemText primary="Designations" />
          </ListItemButton>

          <ListItemButton
            onClick={() => navigate("/payroll")}
            selected={location.pathname === "/payroll"}
          >
            <ListItemIcon sx={{ minWidth: 35 }}>
              <DashboardIcon />
            </ListItemIcon>
            <ListItemText primary="Payroll" />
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
