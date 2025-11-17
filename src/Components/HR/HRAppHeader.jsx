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
  Divider,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import NotificationsIcon from "@mui/icons-material/Notifications";
import MailIcon from "@mui/icons-material/Mail";
import LanguageIcon from "@mui/icons-material/Language";
import { AuthService } from "../../API/Auth.service";
import { useNavigate } from "react-router-dom";
import RevoLogo from "../../assets/revo-logo.png";

export default function AppHeader() {
  const [anchorEl, setAnchorEl] = useState(null);
  const authService = new AuthService();
  const navigate = useNavigate();

  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const clearAllStorage = () => {
    localStorage.clear();
    sessionStorage.clear();
    document.cookie.split(";").forEach((c) => {
      document.cookie = c
        .replace(/^ +/, "")
        .replace(/=.*/, `=;expires=${new Date().toUTCString()};path=/`);
    });
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      clearAllStorage();
      handleMenuClose();
      navigate("/login");
    }
  };

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        backgroundColor: "#fff",
        color: "#333",
        zIndex: (theme) => theme.zIndex.drawer + 1,
        boxShadow: "0px 1px 4px rgba(0, 0, 0, 0.1)",
      }}
    >
      <Toolbar
        sx={{
          display: "flex",
          justifyContent: "space-between",
          px: 3,
          height: 70,
        }}
      >
        {/* LEFT — LOGO */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box
            component="img"
            src={RevoLogo}
            alt="Revo Logo"
            sx={{
              height: 45,   
              ml:3,
              width: "auto",
              objectFit: "contain",
            }}
          />
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            backgroundColor: "#f5f6fa",
            borderRadius: 2,
            px: 1.5,
            py: 0.5,
            width: "350px",
            maxWidth: "40%",
            boxShadow: "inset 0 1px 2px rgba(0,0,0,0.05)",
          }}
        >
          <SearchIcon sx={{ color: "#888", fontSize: 20 }} />
          <InputBase
            placeholder="Search…"
            inputProps={{ "aria-label": "search" }}
            sx={{ color: "#333", ml: 1, width: "100%", fontSize: 14 }}
          />
        </Box>

        {/* RIGHT — ICONS + PROFILE MENU */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <IconButton color="default">
            <LanguageIcon sx={{ color: "#555" }} />
          </IconButton>

          <IconButton color="default" onClick={() => navigate("/notifications")}>
            <Badge variant="dot" color="error">
              <NotificationsIcon sx={{ color: "#555" }} />
            </Badge>
          </IconButton>

          <IconButton color="default">
            <Badge variant="dot" color="success">
              <MailIcon sx={{ color: "#555" }} />
            </Badge>
          </IconButton>

          {/* PROFILE AVATAR */}
          <IconButton onClick={handleMenuOpen}>
            <Avatar
              sx={{
                width: 35,
                height: 35,
                bgcolor: "#0a3672",
                color: "white",
                fontWeight: "bold",
                fontSize: "1rem",
                border: "2px solid #0a3672",
              }}
            >
              R
            </Avatar>
          </IconButton>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
          >
            <MenuItem onClick={() => navigate("/profile")}>My Profile</MenuItem>
            <MenuItem onClick={() => navigate("/settings")}>Settings</MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout}>Logout</MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
