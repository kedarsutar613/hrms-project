import { useState, useEffect } from "react";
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
  Divider
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import NotificationsIcon from "@mui/icons-material/Notifications";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import { AuthService } from "../../API/Auth.service";
import { useNavigate } from "react-router-dom";
import RevoLogo from "../../assets/revo-logo.png";

export default function AppHeader() {

  const [anchorEl, setAnchorEl] = useState(null);
  const [email, setEmail] = useState("");

  const authService = new AuthService();
  const navigate = useNavigate();

  /**
   * GET USER EMAIL
   */
  useEffect(() => {

    try {

      const userStr = localStorage.getItem("user");

      if (userStr) {

        const userObj = JSON.parse(userStr);

        if (userObj?.user?.email) {
          setEmail(userObj.user.email);
        } 
        else if (userObj?.email) {
          setEmail(userObj.email);
        }

      }

    } catch (err) {
      console.error("User parse error:", err);
    }

  }, []);

  /**
   * AVATAR LETTER
   */
  const avatarLetter = email ? email.charAt(0).toUpperCase() : "U";

  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  /**
   * CLEAR STORAGE
   */
  const clearAllStorage = () => {

    localStorage.clear();
    sessionStorage.clear();

    document.cookie.split(";").forEach((c) => {
      document.cookie = c
        .replace(/^ +/, "")
        .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
    });

  };

  /**
   * LOGOUT
   */
  const handleLogout = async () => {

    try {
      await authService.logout();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {

      clearAllStorage();
      handleMenuClose();
      window.location.href = "/login";

    }

  };

  return (

    <AppBar
      position="fixed"
      sx={{
        background: "#fff",
        color: "#333",
        zIndex: (theme) => theme.zIndex.drawer + 1,
        boxShadow: "0px 1px 4px rgba(0,0,0,0.1)"
      }}
    >

      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>

        {/* LEFT SIDE */}

        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>

          <Box
            component="img"
            src={RevoLogo}
            alt="Logo"
            sx={{
              height: 45,
              ml: 3,
              objectFit: "contain"
            }}
          />

          {/* SEARCH BAR */}

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              width: 350,
              background: "#f5f5f5",
              px: 1,
              borderRadius: 2,
              ml: 10
            }}
          >
            <SearchIcon sx={{ color: "#888" }} />

            <InputBase
              placeholder="Search..."
              sx={{ ml: 1, flex: 1 }}
            />

          </Box>

        </Box>


        {/* RIGHT SIDE */}

        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>

          <IconButton onClick={() => navigate("/emphelplist")}>
            <HelpOutlineIcon />
          </IconButton>

          <IconButton onClick={() => navigate("/notificationsemp")}>
            <Badge variant="dot" color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>


          {/* AVATAR */}

          <IconButton onClick={handleMenuOpen}>

            <Avatar
              sx={{
                width: 35,
                height: 35,
                bgcolor: "#1976d2",
                fontSize: 14,
                fontWeight: "bold"
              }}
            >
              {avatarLetter}
            </Avatar>

          </IconButton>


          {/* DROPDOWN MENU */}

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
          >

            {/* EMAIL */}

            <MenuItem
              sx={{
                pointerEvents: "none",
                cursor: "default"
              }}
            >

              <Typography
                sx={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#000",
                  opacity: 1
                }}
              >
                {email}
              </Typography>

            </MenuItem>

            <Divider />

            {/* LOGOUT */}

            <MenuItem onClick={handleLogout}>
              Logout
            </MenuItem>

          </Menu>

        </Box>

      </Toolbar>

    </AppBar>

  );

}