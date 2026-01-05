import { useState } from 'react';
import {
  Box,
  Paper,
  TextField,
  Typography,
  Button,
  Stack,
  InputAdornment,
  IconButton,
  Fade,
} from '@mui/material';
import { Visibility, VisibilityOff, Email } from '@mui/icons-material';
import { AuthService } from '../../API/Auth.service';
import { useNavigate } from 'react-router-dom';
import RevoLogo from '../../assets/revo-logo.png';

const authService = new AuthService();

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });
  const [message, setMessage] = useState({ text: '', type: '' }); // type = "error" | "success"
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });

    try {
      const res = await authService.login(form.email, form.password);
      console.log('✅ API Response:', res);

      const token = res?.accessToken;
      const user = res?.user;

      if (token && user) {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));

        // ✅ THIS IS THE IMPORTANT PART
        if (user.company) {
          localStorage.setItem('companyId', JSON.stringify(user.company));
          console.log('✅ Company ID saved:', user.company);
        } else {
          console.warn('⚠️ No company ID found in login response.');
        }

        // Redirect logic
        setTimeout(() => {
          const role = user.role?.toUpperCase();
          if (role === 'HR') navigate('/hr-dashboard');
          else if (role === 'SUPER-ADMIN') navigate('/dashboard');
          else if (role === 'EMPLOYEE') navigate('/employee-dashboard');
          else navigate('/unauthorized');
        }, 1000);
      } else {
        setMessage({ text: 'Login failed: Invalid response', type: 'error' });
      }
    } catch (err) {
      console.error('❌ Login error:', err);
      setMessage({
        text: 'Login failed. Please check credentials.',
        type: 'error',
      });
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #89bcf2ff 0%, #b6aab6ff 100%)',
        p: 2,
      }}
    >
      <Fade in timeout={800}>
        <Paper
          elevation={6}
          sx={{
            p: 4,
            width: '100%',
            maxWidth: 400,
            borderRadius: 4,
            textAlign: 'center',
            backdropFilter: 'blur(8px)',
            backgroundColor: 'rgba(255,255,255,0.9)',
            transition: '0.3s ease',
            '&:hover': {
              transform: 'translateY(-5px)',
              boxShadow: '0 10px 20px rgba(0,0,0,0.15)',
            },
          }}
        >
          <Box
            component="img"
            src={RevoLogo}
            alt="Revo Logo"
            sx={{
              width: 140,
              height: 'auto',
              objectFit: 'contain',
              mb: 2,
            }}
          />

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
                variant="outlined"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email sx={{ color: 'primary.main' }} />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={handleChange}
                required
                fullWidth
                variant="outlined"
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

              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                sx={{
                  mt: 1,
                  py: 1.2,
                  fontWeight: 'bold',
                  borderRadius: 2,
                  textTransform: 'none',
                  background:
                    'linear-gradient(135deg,primary.main,secondary.main)',
                }}
              >
                Login
              </Button>

              {message.text && (
                <Typography
                  variant="body2"
                  sx={{
                    mt: 1,
                    color:
                      message.type === 'error' ? 'error.main' : 'success.main',
                    fontWeight: 500,
                  }}
                >
                  {message.text}
                </Typography>
              )}
            </Stack>
          </Box>
        </Paper>
      </Fade>
    </Box>
  );
}
