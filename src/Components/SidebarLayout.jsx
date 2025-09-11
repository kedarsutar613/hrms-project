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
  Chip,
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

import AppHeader from "../Components/AppHeader";

const drawerWidth = 240;

export default function SidebarLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [openDashboard, setOpenDashboard] = useState(true);
 const [openMaster, setOpenMaster] = useState(false);
    const handleMasterClick = () => {
    setOpenMaster(!openMaster);
  }
  const handleClick = () => {
    navigate("/quatation");
  }
const handleinvoiceClick = () => {
    navigate("/invoicemasterpage");
  }
  const handleexpensesClick = () => {
    navigate("/expenses");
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
            Navigation
          </Typography>
            <ListItemButton
              onClick={() => navigate("/dashboard")}
              selected={location.pathname === "/dashboard"}
            >
              <ListItemIcon sx={{ minWidth: 35 }}>
                <WidgetsIcon />
              </ListItemIcon>
              <ListItemText primary="Dashoboard" />
               
            </ListItemButton>

          <List>
            {/* Dashboard with submenu */}
            <ListItemButton onClick={() => setOpenDashboard(!openDashboard)}>
              <ListItemIcon sx={{ minWidth: 35 }}>
                <DashboardIcon />
              </ListItemIcon>
              <ListItemText primary="Masters" />
              {openDashboard ? <ExpandLess /> : <ExpandMore />}
            </ListItemButton>
            <Collapse in={openDashboard} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
               
                <ListItemButton
                  sx={{ pl: 6 }}
                  selected={location.pathname === "/analytics"}
                  onClick={() => navigate("/analytics")}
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
                  <ListItemText primary="Plans/Subcription" />
                 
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
            </Collapse>

            {/* Other menu items */}
            <ListItemButton
              onClick={() => navigate("/widget")}
              selected={location.pathname === "/widget"}
            >
              <ListItemIcon sx={{ minWidth: 35 }}>
                <WidgetsIcon />
              </ListItemIcon>
              <ListItemText primary="Billing" />
           
            </ListItemButton>
             
                  <ListItemButton
        sx={{ pl: 6 }}
        onClick={handleMasterClick}
        selected={location.pathname.startsWith("/master")}
      >
        <ListItemIcon sx={{ minWidth: 30 }}>
          <AssessmentIcon fontSize="small" />
        </ListItemIcon>
        <ListItemText primary="Master" />
        {openMaster ? <ExpandLess /> : <ExpandMore />}
      </ListItemButton>

      {/* Child: Firm Master */}
      <Collapse in={openMaster} timeout="auto" unmountOnExit>
        <ListItemButton
          sx={{ pl: 12 }}
          selected={location.pathname === "/firm"}
          onClick={() => navigate("/firm")}
        >
          <ListItemText primary="Firm Master" />
        </ListItemButton>
      </Collapse>
       <Collapse in={openMaster} timeout="auto" unmountOnExit>
        <ListItemButton
          sx={{ pl: 12 }}
          selected={location.pathname === "/analytics"}
          onClick={() => navigate("/analytics")}
        >
          <ListItemText primary="Client Master" />
        </ListItemButton>
      </Collapse>
      <ListItemButton
        sx={{ pl: 6 }}
        onClick={handleClick}
        selected={location.pathname.startsWith("/quatation")}
      >
        <ListItemIcon sx={{ minWidth: 30 }}>
          <AssessmentIcon fontSize="small" />
        </ListItemIcon>
        <ListItemText primary="Quotation" />
        
      </ListItemButton>
      <ListItemButton
        sx={{ pl: 6 }}
        onClick={handleinvoiceClick}
        selected={location.pathname.startsWith("/invoicemasterpage")}
      >
        <ListItemIcon sx={{ minWidth: 30 }}>
          <AssessmentIcon fontSize="small" />
        </ListItemIcon>
        <ListItemText primary="Invoices" />
          
      </ListItemButton>
      <ListItemButton
        sx={{ pl: 6 }}
        onClick={handleexpensesClick}
        selected={location.pathname.startsWith("/expenses")}
      >
        <ListItemIcon sx={{ minWidth: 30 }}>
          <AssessmentIcon fontSize="small" />
        </ListItemIcon>
        <ListItemText primary="Expenses" />
       
      </ListItemButton>

            <ListItemButton
              onClick={() => navigate("/users")}
              selected={location.pathname === "/users"}
            >
              <ListItemIcon sx={{ minWidth: 35 }}>
                <PeopleIcon />
              </ListItemIcon>
              <ListItemText primary="Reports" />
          
            </ListItemButton>
          </List>
        </Box>

        <Divider />

        {/* Admin Panel */}
        <Box sx={{ px: 2, py: 1 }}>
          <Typography
            variant="caption"
            fontWeight="bold"
            sx={{ color: "#888", mb: 1, display: "block" }}
          >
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
      </Drawer>

      {/* ✅ Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <AppHeader />
        <Toolbar />
        <Outlet /> {/* child pages will load here */}
      </Box>
    </Box>
  );
}
