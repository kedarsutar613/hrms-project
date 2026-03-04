import { useState } from "react";
import {
  AppBar,
  Toolbar,
  Box,
  IconButton,
  Avatar,
  Badge,
  InputBase,
  Menu,
  MenuItem,
  Divider,
  Typography,
} from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";
import NotificationsIcon from "@mui/icons-material/Notifications";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";

import { AuthService } from "../../API/Auth.service";
import { useNavigate } from "react-router-dom";
import RevoLogo from "../../assets/revo-logo.png";
import axios from "axios";

export default function AppHeader() {
  const [anchorEl, setAnchorEl] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [results, setResults] = useState([]);

  const authService = new AuthService();
  const navigate = useNavigate();

  const BASE_URL = import.meta.env.VITE_API_BASE_URL;

  const storedUser = JSON.parse(localStorage.getItem("user"));
  const companyName = storedUser?.company?.name || "Company";

  const user = JSON.parse(localStorage.getItem("user"));

  const finalLogo = user?.company?.logo
    ? `${BASE_URL}/${user.company.logo.replace("public/", "")}`
    : null;

  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const clearAllStorage = () => {
    localStorage.clear();
    sessionStorage.clear();
  };

  // SEARCH API
  const handleSearch = async (value) => {
    setSearchText(value);

    if (!value.trim()) {
      setResults([]);
      return;
    }

    try {
      const res = await axios.get(`${BASE_URL}/search`, {
        params: { q: value },
      });

      setResults(res.data || []);
    } catch (error) {
      console.error("Search error:", error);
      setResults([]);
    }
  };

  // NAVIGATION BASED ON TYPE
  const handleSelect = (item) => {
    console.log("Selected item:", item);

    switch (item.type) {
      case "employee":
        navigate("/employe");
        break;

      case "department":
        navigate("/department");
        break;

      case "designation":
        navigate("/designations");
        break;

      case "asset":
        navigate("/assets");
        break;

      default:
        break;
    }

    setSearchText("");
    setResults([]);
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
        boxShadow: "0px 1px 4px rgba(0,0,0,0.1)",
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
        {/* LEFT LOGO */}
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <Box component="img" src={RevoLogo} alt="logo" sx={{ height: 45 }} />
        </Box>

        {finalLogo && (
          <Box component="img" src={finalLogo} alt="company logo" sx={{ height: 40 }} />
        )}

        {/* SEARCH */}
        <Box
          sx={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            backgroundColor: "#f5f6fa",
            borderRadius: 2,
            px: 1.5,
            py: 0.5,
            width: "350px",
          }}
        >
          <SearchIcon sx={{ color: "#888", fontSize: 20 }} />

          <InputBase
            placeholder="Search employees, departments..."
            value={searchText}
            onChange={(e) => handleSearch(e.target.value)}
            sx={{ ml: 1, width: "100%" }}
          />

          {results.length > 0 && (
            <Box
              sx={{
                position: "absolute",
                top: 45,
                left: 0,
                width: "100%",
                background: "#fff",
                borderRadius: 2,
                boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                maxHeight: 300,
                overflow: "auto",
                zIndex: 999,
              }}
            >
              {results.map((item) => (
                <MenuItem key={item._id} onClick={() => handleSelect(item)}>
                  {item.type === "employee" && (
                    <>👤 {item.firstName} {item.lastName}</>
                  )}

                  {item.type === "department" && (
                    <>🏢 {item.departmentName}</>
                  )}

                  {item.type === "designation" && (
                    <>📌 {item.designationName}</>
                  )}

                  {item.type === "asset" && (
                    <>💻 {item.assetName}</>
                  )}
                </MenuItem>
              ))}
            </Box>
          )}
        </Box>

        {/* RIGHT */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <IconButton onClick={() => navigate("/helplist")}>
            <HelpOutlineIcon />
          </IconButton>

          <IconButton onClick={() => navigate("/notifications")}>
            <Badge variant="dot" color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>

          <Typography sx={{ fontSize: 14, fontWeight: 600 }}>
            {companyName}
          </Typography>

          <IconButton onClick={handleMenuOpen}>
            <Avatar sx={{ width: 35, height: 35, bgcolor: "#0a3672" }}>
              {companyName?.charAt(0).toUpperCase()}
            </Avatar>
          </IconButton>

          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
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
