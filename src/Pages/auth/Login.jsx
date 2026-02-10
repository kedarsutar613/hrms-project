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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email,
  LockReset,
  VpnKey
} from '@mui/icons-material';

import { AuthService } from '../../API/Auth.service';
import { useNavigate } from 'react-router-dom';
import RevoLogo from '../../assets/revo-logo.png';

const authService = new AuthService();

export default function Login() {

  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [openForgot, setOpenForgot] = useState(false);

  const [form, setForm] = useState({ email: '', password: '' });

  // OTP FLOW STATES
  const [step, setStep] = useState(1);

  const [resetForm, setResetForm] = useState({
    email: '',
    otp: '',
    newPassword: ''
  });

  const [message, setMessage] = useState('');
  const [resetMsg, setResetMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // ---------------- HANDLERS ----------------

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleResetChange = (e) => {
    setResetForm({ ...resetForm, [e.target.name]: e.target.value });
  };

  // ---------------- LOGIN ----------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await authService.login(form.email, form.password);
  console.log("sff",res);
      const token = res?.accessToken;
      const user = res?.user;

      if (token && user) {

        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));

        const role = user.role?.toUpperCase();

        if (role === 'SUPER-ADMIN') navigate('/dashboard');
        else if (role === 'HR') navigate('/hr-dashboard');
        else if (role === 'EMPLOYEE') navigate('/employee-dashboard');
        else navigate('/unauthorized');
      }

    } catch {
      setMessage('Invalid email or password');
    }
  };

  // ---------------- OTP FLOW ----------------

  const handleResetSubmit = async () => {

    try {
      setLoading(true);

      // STEP 1 SEND OTP
      if (step === 1) {

        await authService.sendOTP(resetForm.email);
        setResetMsg('OTP sent to your email');
        setStep(2);
        return;
      }

      // STEP 2 VERIFY OTP
      if (step === 2) {

        await authService.verifyOTP(resetForm.email, resetForm.otp);
        setResetMsg('OTP verified successfully');
        setStep(3);
        return;
      }

      // STEP 3 RESET PASSWORD
      if (step === 3) {

        await authService.resetPassword(resetForm.email, resetForm.newPassword);

        setResetMsg('Password reset successful');

        setTimeout(() => {
          setOpenForgot(false);
          setStep(1);
          setResetForm({ email: '', otp: '', newPassword: '' });
          setResetMsg('');
        }, 1500);
      }

    } catch (err) {
      setResetMsg(err?.response?.data?.message || 'Action failed');
    } finally {
      setLoading(false);
    }
  };

 
return (
  <Box
    sx={{
      minHeight: '100vh',
      display: 'flex',
      background: '#f3f4f6',
      alignItems: 'center',
      justifyContent: 'center',
      p: 2
    }}
  >
    <Fade in timeout={700}>
      <Box
        sx={{
          width: '100%',
          maxWidth: 1100,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 420px' },
          background: '#ffffff',
          borderRadius: 3,
          border: '1px solid #e5e7eb',
          overflow: 'hidden',
          boxShadow: '0px 10px 25px rgba(0,0,0,0.08)'
        }}
      >
        {/* LEFT PANEL */}
        <Box
          sx={{
            display: { xs: 'none', md: 'flex' },
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            p: 6,
            background: 'linear-gradient(135deg,#1e3a8a,#2563eb)',
            color: 'white'
          }}
        >
          <Typography variant="h4" fontWeight={700} mb={2}>
            HRMS Portal
          </Typography>

          <Typography sx={{ opacity: 0.9, textAlign: 'center' }}>
            Manage employees, payroll, attendance and HR operations
            with a secure modern system.
          </Typography>
        </Box>

        {/* LOGIN CARD */}
        <Paper
          elevation={0}
          sx={{
            p: 5,
            background: '#ffffff',
            color: '#111827'
          }}
        >
          {/* LOGO */}
          <Box textAlign="center" mb={2}>
            <img src={RevoLogo} alt="logo" width={140} />
          </Box>

          <Typography variant="h5" fontWeight={700} textAlign="center">
            Welcome Back
          </Typography>

          <Typography
            textAlign="center"
            sx={{ color: '#6b7280' }}
            mb={3}
            fontSize={14}
          >
            Login to HRMS System
          </Typography>

          {/* FORM */}
          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={2.2}>
              <TextField
                placeholder="Email Address"
                name="email"
                value={form.email}
                onChange={handleChange}
                fullWidth
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    background: '#f9fafb'
                  }
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email sx={{ color: '#2563eb' }} />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                placeholder="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={handleChange}
                fullWidth
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    background: '#f9fafb'
                  }
                }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        sx={{ color: '#2563eb' }}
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
                sx={{
                  borderRadius: 2,
                  py: 1.4,
                  fontWeight: 700,
                  fontSize: 15,
                  background: '#2563eb',
                  '&:hover': {
                    background: '#1e40af'
                  }
                }}
              >
                Login
              </Button>

              <Divider sx={{ opacity: 0.6 }} />

              <Button
                size="small"
                startIcon={<LockReset sx={{ color: '#2563eb' }} />}
                onClick={() => setOpenForgot(true)}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600,
                  color: '#2563eb'
                }}
              >
                Forgot Password
              </Button>

              {message && (
                <Typography color="error" fontSize={14}>
                  {message}
                </Typography>
              )}
            </Stack>
          </Box>
        </Paper>
      </Box>
    </Fade>

    {/* OTP DIALOG KEEP SAME */}
    <Dialog open={openForgot} onClose={() => setOpenForgot(false)}>
      <DialogTitle fontWeight={700}>Reset Password</DialogTitle>

      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1, minWidth: 320 }}>
          {step === 1 && (
            <TextField
              label="Registered Email"
              name="email"
              value={resetForm.email}
              onChange={handleResetChange}
              fullWidth
            />
          )}

          {step === 2 && (
            <TextField
              label="Enter OTP"
              name="otp"
              value={resetForm.otp}
              onChange={handleResetChange}
              fullWidth
            />
          )}

          {step === 3 && (
            <TextField
              label="New Password"
              name="newPassword"
              type="password"
              value={resetForm.newPassword}
              onChange={handleResetChange}
              fullWidth
            />
          )}

          {resetMsg && (
            <Typography
              fontSize={14}
              color={resetMsg.includes('successful') ? 'green' : 'error'}
            >
              {resetMsg}
            </Typography>
          )}
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={() => setOpenForgot(false)}>Cancel</Button>

        <Button
          variant="contained"
          disabled={loading}
          onClick={handleResetSubmit}
          sx={{
            background: '#2563eb',
            '&:hover': { background: '#1e40af' }
          }}
        >
          {step === 1 && 'Send OTP'}
          {step === 2 && 'Verify OTP'}
          {step === 3 && 'Reset Password'}
        </Button>
      </DialogActions>
    </Dialog>
  </Box>
);

}
