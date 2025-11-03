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
  const [openOrg, setOpenOrg] = useState(false);
  const [openPayroll, setOpenPayroll] = useState(false);
  const [openFinance, setOpenFinance] = useState(false);
  const [openHR, setOpenHR] = useState(false);
  const handleOrgClick = () => setOpenOrg(!openOrg);

  const handlePayrollClick = () => setOpenPayroll(!openPayroll);


  const handleMasterClick = () => {
    setOpenMaster(!openMaster);
  };
  const handleFinanceClick = () => {
    setOpenFinance(!openFinance);
  };
  const handleHRClick = () => {
    setOpenHR(!openHR);
  }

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
        <Box sx={{ px: 2, py: 1, marginTop: "-60px" }}>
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

          <List>
            <ListItemButton onClick={handleOrgClick}>
              <ListItemText
                primary={
                  <Typography >
                    Configurations
                  </Typography>
                }
              />
              {openOrg ? <ExpandLess /> : <ExpandMore />}
            </ListItemButton>

            <Collapse in={openOrg} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                <ListItemButton
                  sx={{ pl: 4 }}
                  onClick={() => navigate("/employe")}
                  selected={location.pathname === "/employe"}
                >
                  <ListItemIcon sx={{ minWidth: 35 }}>
                    <DashboardIcon />
                  </ListItemIcon>
                  <ListItemText primary="Employee" />
                </ListItemButton>

                <ListItemButton
                  sx={{ pl: 4 }}
                  onClick={() => navigate("/assets")}
                  selected={location.pathname === "/assets"}
                >
                  <ListItemIcon sx={{ minWidth: 35 }}>
                    <AssessmentIcon />
                  </ListItemIcon>
                  <ListItemText primary="Assets Allocation" />
                </ListItemButton>

                <ListItemButton
                  sx={{ pl: 4 }}
                  onClick={() => navigate("/designations")}
                  selected={location.pathname === "/designations"}
                >
                  <ListItemIcon sx={{ minWidth: 35 }}>
                    <DashboardIcon />
                  </ListItemIcon>
                  <ListItemText primary="Designations" />
                </ListItemButton>

                <ListItemButton
                  sx={{ pl: 4 }}
                  onClick={() => navigate("/department")}
                  selected={location.pathname === "/department"}
                >
                  <ListItemIcon sx={{ minWidth: 35 }}>
                    <DashboardIcon />
                  </ListItemIcon>
                  <ListItemText primary="Department" />
                </ListItemButton>

                  <ListItemButton
                  sx={{ pl: 4 }}
                  onClick={() => navigate("/configuration")}
                  selected={location.pathname === "/configuration"}
                >
                  <ListItemIcon sx={{ minWidth: 35 }}>
                    <DashboardIcon />
                  </ListItemIcon>
                  <ListItemText primary="Configurations" />
                </ListItemButton>
              </List>
            </Collapse>
          </List>




          <List>
            {/* Top-level Payroll */}
            <ListItemButton onClick={handlePayrollClick}>
              <ListItemText
                primary={
                  <Typography >
                    Payroll
                  </Typography>
                }
              />
              {openPayroll ? <ExpandLess /> : <ExpandMore />}
            </ListItemButton>
            <Collapse in={openPayroll} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                {/* Master Item */}
                <ListItemButton onClick={handleMasterClick} sx={{ pl: 4 }}>
                  <ListItemText
                    primary={
                      <Typography variant="subtitle1" >
                        Master
                      </Typography>
                    }
                  />
                  {openMaster ? <ExpandLess /> : <ExpandMore />}
                </ListItemButton>

                {/* Sub-items under Master */}
                <Collapse in={openMaster} timeout="auto" unmountOnExit>
                  <List component="div" disablePadding>
                    {/* <ListItemButton
                      sx={{ pl: 8 }}
                      onClick={() => navigate("/payroll")}
                      selected={location.pathname === "/payroll"}
                    >
                      <ListItemIcon sx={{ minWidth: 35 }}>
                        <DashboardIcon />
                      </ListItemIcon>
                      <ListItemText primary="Payroll" />
                    </ListItemButton> */}

                    <ListItemButton
                      sx={{ pl: 8 }}
                      onClick={() => navigate("/salary")}
                      selected={location.pathname === "/salary"}
                    >
                      <ListItemIcon sx={{ minWidth: 35 }}>
                        <DashboardIcon />
                      </ListItemIcon>
                      <ListItemText primary="Salary Component" />
                    </ListItemButton>

                    <ListItemButton
                      sx={{ pl: 8 }}
                      onClick={() => navigate("/salary-template")}
                      selected={location.pathname === "/salary-template"}
                    >
                      <ListItemIcon sx={{ minWidth: 35 }}>
                        <DashboardIcon />
                      </ListItemIcon>
                      <ListItemText primary="Salary-Template" />
                    </ListItemButton>
                  </List>
                </Collapse>
              </List>
            </Collapse>



            {/* Collapse: Sub-items directly under Payroll */}
            <Collapse in={openPayroll} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>


                <ListItemButton
                  sx={{ pl: 4 }}
                  onClick={() => navigate("/genrate-payroll")}
                  selected={location.pathname === "/genrate-payroll"}
                >
                  <ListItemIcon sx={{ minWidth: 35 }}>
                    <AssessmentIcon />
                  </ListItemIcon>
                  <ListItemText primary="Generate Payroll" />
                </ListItemButton>

                <ListItemButton
                  sx={{ pl: 4 }}
                  onClick={() => navigate("/payslip")}
                  selected={location.pathname === "/payslip"}
                >
                  <ListItemIcon sx={{ minWidth: 35 }}>
                    <AssessmentIcon />
                  </ListItemIcon>
                  <ListItemText primary="PaySlip" />
                </ListItemButton>
              </List>
            </Collapse>
          </List>


          <List>
            {/* Top-level Finance */}
            <ListItemButton onClick={handleHRClick}>
              <ListItemText
                primary={
                  <Typography >
                    HR Module
                  </Typography>
                }
              />
              {openFinance ? <ExpandLess /> : <ExpandMore />}
            </ListItemButton>

            {/* Collapse: Sub-items under Finance */}
            <Collapse in={openHR} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                <ListItemButton
                  sx={{ pl: 4 }}
                  onClick={() => navigate("/document-verification")}
                  selected={location.pathname === "/document-verification"}
                >
                  <ListItemIcon sx={{ minWidth: 35 }}>
                    <AssessmentIcon />
                  </ListItemIcon>
                  <ListItemText primary="Document" />
                </ListItemButton>
              </List>
            </Collapse>

             <Collapse in={openHR} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                <ListItemButton
                  sx={{ pl: 4 }}
                  onClick={() => navigate("/timesheet")}
                  selected={location.pathname === "/timesheet"}
                >
                  <ListItemIcon sx={{ minWidth: 35 }}>
                    <AssessmentIcon />
                  </ListItemIcon>
                  <ListItemText primary="Timesheet" />
                </ListItemButton>
              </List>
            </Collapse>

              <Collapse in={openHR} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                <ListItemButton
                  sx={{ pl: 4 }}
                  onClick={() => navigate("/leave")}
                  selected={location.pathname === "/leave"}
                >
                  <ListItemIcon sx={{ minWidth: 35 }}>
                    <AssessmentIcon />
                  </ListItemIcon>
                  <ListItemText primary="Leave" />
                </ListItemButton>
              </List>
            </Collapse>
          </List>




          <List>
            {/* Top-level Finance */}
            <ListItemButton onClick={handleFinanceClick}>
              <ListItemText
                primary={
                  <Typography >
                    Finance
                  </Typography>
                }
              />
              {openFinance ? <ExpandLess /> : <ExpandMore />}
            </ListItemButton>

            {/* Collapse: Sub-items under Finance */}
            <Collapse in={openFinance} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                <ListItemButton
                  sx={{ pl: 4 }}
                  onClick={() => navigate("/finance")}
                  selected={location.pathname === "/finance"}
                >
                  <ListItemIcon sx={{ minWidth: 35 }}>
                    <AssessmentIcon />
                  </ListItemIcon>
                  <ListItemText primary="Claim" />
                </ListItemButton>
              </List>
            </Collapse>

            <Collapse in={openFinance} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                <ListItemButton
                  sx={{ pl: 4 }}
                  onClick={() => navigate("/claim-request")}
                  selected={location.pathname === "/claim-request"}
                >
                  <ListItemIcon sx={{ minWidth: 35 }}>
                    <AssessmentIcon />
                  </ListItemIcon>
                  <ListItemText primary="Claim Request" />
                </ListItemButton>
              </List>
            </Collapse>
          </List>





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
