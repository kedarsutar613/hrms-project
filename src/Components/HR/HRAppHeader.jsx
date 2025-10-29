import { useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  IconButton,
  Avatar,
  Badge,
  InputBase,
  Menu,
  MenuItem,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import NotificationsIcon from "@mui/icons-material/Notifications";
import MailIcon from "@mui/icons-material/Mail";
import LanguageIcon from "@mui/icons-material/Language";
import { AuthService } from "../../API/Auth.service";
import { useNavigate } from "react-router-dom";


export default function AppHeader() {
  const [anchorEl, setAnchorEl] = useState(null);
  const authService = new AuthService();
  const navigate = useNavigate();

  // Open avatar menu
  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  // Close avatar menu
  const handleMenuClose = () => setAnchorEl(null);

  // Clear all storage and cookies
  const clearAllStorage = () => {
    localStorage.clear();
    sessionStorage.clear();
    document.cookie.split(";").forEach((c) => {
      document.cookie = c
        .replace(/^ +/, "")
        .replace(/=.*/, `=;expires=${new Date().toUTCString()};path=/`);
    });
  };

  // Logout handler
  const handleLogout = async () => {
    try {
      await authService.logout(); // call API
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      clearAllStorage();
      handleMenuClose();
      window.location.href = "/login"; // redirect to login
    }
  };

  return (
    <AppBar
      position="fixed"
      sx={{
        background: "linear-gradient(90deg, #4481eb, #04befe)",
        zIndex: (theme) => theme.zIndex.drawer + 1,
        boxShadow: "none",
      }}
    >
      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
        {/* Left Section */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Typography
            variant="h6"
            noWrap
            sx={{
              fontWeight: "bold",
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <Box
              component="span"
              sx={{
                display: "inline-flex",
                bgcolor: "white",
                color: "#4481eb",
                borderRadius: "50%",
                width: 30,
                height: 30,
                alignItems: "center",
                justifyContent: "center",
                fontSize: 16,
                fontWeight: "bold",
              }}
            >
              HR
            </Box>
            Welcome HR
          </Typography>

          {/* Search bar */}
          <Box
            sx={{
              position: "relative",
              borderRadius: 2,
              backgroundColor: "rgba(255,255,255,0.2)",
              "&:hover": { backgroundColor: "rgba(255,255,255,0.3)" },
              ml: 1,
              width: "400px",
              marginLeft: "250px",
              display: "flex",
              alignItems: "center",
              px: 1,
            }}
          >
            <SearchIcon sx={{ color: "#fff", fontSize: 20 }} />
            <InputBase
              placeholder="Search…"
              inputProps={{ "aria-label": "search" }}
              sx={{ color: "#fff", ml: 1, width: "100%" }}
            />
          </Box>
        </Box>

        {/* Right Section */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <IconButton color="inherit">
            <LanguageIcon />
          </IconButton>

          <IconButton color="inherit" onClick={() => navigate("/notifications")}>
            <Badge variant="dot" color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>


          <IconButton color="inherit">
            <Badge variant="dot" color="success">
              <MailIcon />
            </Badge>
          </IconButton>

          {/* Profile Avatar */}
          <IconButton onClick={handleMenuOpen}>
            <Avatar
              alt="Profile"
              src="https://randomuser.me/api/portraits/women/44.jpg"
              sx={{ width: 35, height: 35 }}
            />
          </IconButton>


          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
          >
            <MenuItem onClick={handleLogout}>Logout</MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
