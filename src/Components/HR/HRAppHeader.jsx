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
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import SearchIcon from "@mui/icons-material/Search";
import NotificationsIcon from "@mui/icons-material/Notifications";
import MailIcon from "@mui/icons-material/Mail";
import LanguageIcon from "@mui/icons-material/Language";

export default function AppHeader() {
  const [anchorEl, setAnchorEl] = useState(null);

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
          {/* Logo */}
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
           Wellcome HR
          </Typography>

          {/* Sidebar toggle */}
          {/* <IconButton color="inherit">
            <MenuIcon />
          </IconButton> */}

          {/* Search bar */}
          <Box
            sx={{
              position: "relative",
              borderRadius: 2,
              backgroundColor: "rgba(255,255,255,0.2)",
              "&:hover": { backgroundColor: "rgba(255,255,255,0.3)" },
              ml: 1,
              width: "400px",
              marginLeft:"250px",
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

          <IconButton color="inherit">
            <Badge variant="dot" color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>

          <IconButton color="inherit">
            <Badge variant="dot" color="success">
              <MailIcon />
            </Badge>
          </IconButton>

          <Avatar
            alt="Profile"
            src="https://randomuser.me/api/portraits/women/44.jpg"
            sx={{ width: 35, height: 35 }}
          />
        </Box>
      </Toolbar>
    </AppBar>
  );
}
