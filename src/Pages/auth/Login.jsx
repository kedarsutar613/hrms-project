import { useState } from "react";
import {
  Box,
  Paper,
  TextField,
  Typography,
  Button,
  Stack,
  InputAdornment,
  IconButton,
} from "@mui/material";
import { Visibility, VisibilityOff, Email } from "@mui/icons-material";
import { AuthService } from "../../API/Auth.service"; 
import { useNavigate } from "react-router-dom";

const authService = new AuthService();

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const res = await authService.login(form.email, form.password);
    console.log("✅ API Response:", res);

    const token = res?.accessToken;
    const user = res?.user;

    if (token && user) {
      
      localStorage.setItem("token", token);

    
      localStorage.setItem("user", JSON.stringify(user));

      setMessage("Login successful!");

      if (user.role.toUpperCase() === "HR") {
        navigate("/hr-dashboard");
      } else if (user.role.toUpperCase() === "SUPER-ADMIN") {
        navigate("/dashboard");
      } else {
        navigate("/unauthorized");
      }
    } else {
      setMessage("Login failed: no token or user returned");
    }
  } catch (err) {
    console.error("❌ Login error:", err);
    setMessage("Login failed. Please check credentials.");
  }
};



  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        bgcolor: "background.default",
      }}
    >
      <Paper elevation={4} sx={{ p: 4, width: 360, borderRadius: 3 }}>
        <Typography variant="h5" align="center" gutterBottom>
          Astart HRMS Login
        </Typography>

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={2}>
            <TextField
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={handleChange}
              required
              fullWidth
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <Button type="submit" variant="contained" size="large" fullWidth>
              Login
            </Button>
            {message && (
              <Typography
                variant="body2"
                align="center"
                color="text.secondary"
              >
                {message}
              </Typography>
            )}
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
}
