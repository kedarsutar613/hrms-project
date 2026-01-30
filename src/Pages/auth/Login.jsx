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

  // ---------------- UI ----------------

  return (

    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg,#667eea,#764ba2)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}
    >

      <Fade in timeout={700}>

        <Paper
          sx={{
            width: 420,
            p: 4,
            borderRadius: 4,
            background: 'rgba(255,255,255,0.95)',
            boxShadow: '0px 25px 50px rgba(0,0,0,0.25)',
            textAlign: 'center'
          }}
        >

          {/* LOGO */}

          <Box mb={2}>
            <img src={RevoLogo} alt="logo" width={130} />
          </Box>

          <Typography variant="h5" fontWeight={700}>
            Welcome Back
          </Typography>

          <Typography color="text.secondary" mb={3}>
            Login to HRMS System
          </Typography>

          {/* LOGIN FORM */}

          <Box component="form" onSubmit={handleSubmit}>

            <Stack spacing={2}>

              <TextField
                placeholder="Email Address"
                name="email"
                value={form.email}
                onChange={handleChange}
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
                placeholder="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={handleChange}
                fullWidth
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)}>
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
                  borderRadius: 3,
                  py: 1.3,
                  fontWeight: 600,
                  background: 'linear-gradient(135deg,#667eea,#764ba2)'
                }}
              >
                Login
              </Button>

              <Divider />

              <Button
                size="small"
                startIcon={<LockReset />}
                onClick={() => setOpenForgot(true)}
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

      </Fade>

      {/* ---------------- OTP RESET MODAL ---------------- */}

      <Dialog open={openForgot} onClose={() => setOpenForgot(false)}>

        <DialogTitle fontWeight={700}>
          Reset Password
        </DialogTitle>

        <DialogContent>

          <Stack spacing={2} sx={{ mt: 1, minWidth: 320 }}>

            {/* EMAIL */}
            {step === 1 && (
              <TextField
                label="Registered Email"
                name="email"
                value={resetForm.email}
                onChange={handleResetChange}
                fullWidth
              />
            )}

            {/* OTP */}
            {step === 2 && (
              <TextField
                label="Enter OTP"
                name="otp"
                value={resetForm.otp}
                onChange={handleResetChange}
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <VpnKey />
                    </InputAdornment>
                  )
                }}
              />
            )}

            {/* NEW PASSWORD */}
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

          <Button onClick={() => setOpenForgot(false)}>
            Cancel
          </Button>

          <Button
            variant="contained"
            disabled={loading}
            onClick={handleResetSubmit}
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
