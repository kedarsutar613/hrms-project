import { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import {
  Box,
  Drawer,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
} from "@mui/material";
import WidgetsIcon from "@mui/icons-material/Widgets";
import AssessmentIcon from "@mui/icons-material/Assessment";
import AppHeader from "./EmployeeHeader";

const drawerWidth = 240;

export default function EmployeeSidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  // Safely get user and permissions
  let user = null;
  let hasClaimPermission = false;
  let hasLeavePermission = false; // ⚡ add this line

  try {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      user = JSON.parse(userStr);

      // ⚡ check for multiple permissions
      const permissions = Array.isArray(user.permissions) ? user.permissions : [];

      hasClaimPermission = permissions.includes("Claim");
      hasLeavePermission = permissions.includes("Leave"); // ⚡ check for Leave permission
    }
  } catch (error) {
    console.error("Error parsing user data:", error);
  }

  return (
    <Box sx={{ display: "flex",fontFamily: "Montserrat, sans-serif"  }}>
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
            borderRight: "1px solid #eee",
          },
        }}
      >
        {/* Sidebar Header */}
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

        {/* Sidebar Navigation */}
        <Box sx={{ px: 2, py: 1, mt: "-60px" }}>
          {/* Dashboard */}
          <ListItemButton
            onClick={() => navigate("/employee-dashboard")}
            selected={location.pathname === "/employee-dashboard"}
          >
            <ListItemIcon sx={{ minWidth: 35 }}>
              <WidgetsIcon />
            </ListItemIcon>
            <ListItemText primary="Dashboard" />
          </ListItemButton>

          {/* Timesheet */}
          <ListItemButton
            sx={{ pl: 2 }}
            onClick={() => navigate("/timesheet")}
            selected={location.pathname === "/timesheet"}
          >
            <ListItemIcon sx={{ minWidth: 35 }}>
              <AssessmentIcon />
            </ListItemIcon>
            <ListItemText primary="Timesheet" />
          </ListItemButton>

          {/* Claim */}
          {hasClaimPermission && ( // ⚡ show only if Claim permission
            <ListItemButton
              sx={{ pl: 2 }}
              onClick={() => navigate("/finance")}
              selected={location.pathname === "/finance"}
            >
              <ListItemIcon sx={{ minWidth: 35 }}>
                <AssessmentIcon />
              </ListItemIcon>
              <ListItemText primary="Claim" />
            </ListItemButton>
          )}

          {/* Claim Request */}
          {hasClaimPermission && ( // ⚡ show only if Claim permission
            <ListItemButton
              sx={{ pl: 2 }}
              onClick={() => navigate("/claim-request")}
              selected={location.pathname === "/claim-request"}
            >
              <ListItemIcon sx={{ minWidth: 35 }}>
                <AssessmentIcon />
              </ListItemIcon>
              <ListItemText primary="Claim Request" />
            </ListItemButton>
          )}

          {/* Leave Request - only if Leave permission */}
          {hasLeavePermission && ( // ⚡ show only if user has Leave permission
            <ListItemButton
              sx={{ pl: 2 }}
              onClick={() => navigate("/leave-request")}
              selected={location.pathname === "/leave-request"}
            >
              <ListItemIcon sx={{ minWidth: 35 }}>
                <AssessmentIcon />
              </ListItemIcon>
              <ListItemText primary="Leave Request" />
            </ListItemButton>
          )}

          {/* Manage Leave - only if Leave permission */}
          {hasLeavePermission && ( // ⚡ show only if user has Leave permission
            <ListItemButton
              sx={{ pl: 2 }}
              onClick={() => navigate("/manageleave")}
              selected={location.pathname === "/manageleave"}
            >
              <ListItemIcon sx={{ minWidth: 35 }}>
                <AssessmentIcon />
              </ListItemIcon>
              <ListItemText primary="Manage Leave" />
            </ListItemButton>
          )}

          {/* Attendance */}
          <ListItemButton
            sx={{ pl: 2 }}
            onClick={() => navigate("/attendance")}
            selected={location.pathname === "/attendance"}
          >
            <ListItemIcon sx={{ minWidth: 35 }}>
              <AssessmentIcon />
            </ListItemIcon>
            <ListItemText primary="Attendance" />
          </ListItemButton>

            <ListItemButton
            sx={{ pl: 2 }}
            onClick={() => navigate("/payrolladvance")}
            selected={location.pathname === "/payrolladvance"}
          >
            <ListItemIcon sx={{ minWidth: 35 }}>
              <AssessmentIcon />
            </ListItemIcon>
            <ListItemText primary="Payroll" />
          </ListItemButton>


           <ListItemButton
            sx={{ pl: 2 }}
            onClick={() => navigate("/advancerequest")}
            selected={location.pathname === "/advancerequest"}
          >
            <ListItemIcon sx={{ minWidth: 35 }}>
              <AssessmentIcon />
            </ListItemIcon>
            <ListItemText primary="Advance Request" />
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
