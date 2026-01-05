import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Grid,
  TextField,
  MenuItem,
} from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import { RecruitmentService } from '../../API/HR Services/Interview.service';

const recruitmentService = new RecruitmentService();

function Application() {
  // ✅ FORM STATES
  const [jobId, setJobId] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [resumeFile, setResumeFile] = useState(null);

  const [loading, setLoading] = useState(false);

  const [jobs, setJobs] = useState([]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!jobId || !name || !email || !phone || !resumeFile) {
      toast.error('Please fill all fields');
      return;
    }

    const formData = new FormData();
    formData.append('jobId', jobId);
    formData.append('name', name);
    formData.append('email', email);
    formData.append('phone', phone);
    formData.append('resume', resumeFile);

    try {
      await recruitmentService.applyJob(formData);
      toast.success('Application submitted successfully!');

      setJobId('');
      setName('');
      setEmail('');
      setPhone('');
      setResumeFile(null);
    } catch (error) {
      console.error('Submit Error:', error);
      toast.error('Failed to submit application');
    }
  };

  const fetchJobs = async () => {
    try {
      setLoading(true);

      const response = await recruitmentService.getcndidate();
      console.log('📌 Jobs API Response:', response);

      setJobs(response?.data || []); // contains roleName, jobId, etc.
    } catch (error) {
      console.error('❌ Failed to load jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto', mt: -4, mr: -4, ml: -4 }}>
      <Typography variant="h4" sx={{ mb: 2, fontWeight: 'bold' }}>
        Job Application
      </Typography>

      <Paper elevation={3} sx={{ p: 3 }}>
        <Grid container spacing={3}>
          {/* ✅ JOB ID */}
          <Grid item xs={12} sm={6}>
            <label>Job Role</label>
            <TextField
              select
              fullWidth
              value={jobId}
              onChange={(e) => setJobId(e.target.value)}
              sx={{
                width: '230px',
                '& .MuiInputBase-root': { height: '40px' },
                '& .MuiOutlinedInput-input': { padding: '8px' },
                mt: 4,
                ml: -8,
              }}
            >
              <MenuItem value="">Select Role</MenuItem>

              {jobs.map((job) => (
                <MenuItem key={job._id} value={job._id}>
                  {job.roleName}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* ✅ NAME */}
          <Grid item xs={12} sm={6}>
            <label>Candidate Name</label>
            <TextField
              fullWidth
              value={name}
              onChange={(e) => setName(e.target.value)}
              sx={{
                width: '230px',
                '& .MuiInputBase-root': { height: '40px' },
                '& .MuiOutlinedInput-input': { padding: '8px' },
                mt: 4,
                ml: -17,
              }}
            />
          </Grid>

          {/* ✅ EMAIL */}
          <Grid item xs={12} sm={6}>
            <label>Email</label>
            <TextField
              fullWidth
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              sx={{
                width: '230px',
                '& .MuiInputBase-root': { height: '40px' },
                '& .MuiOutlinedInput-input': { padding: '8px' },
                mt: 4,
                ml: -6,
              }}
            />
          </Grid>

          {/* ✅ PHONE */}
          <Grid item xs={12} sm={6}>
            <label>Phone</label>
            <TextField
              fullWidth
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              sx={{
                width: '230px',
                '& .MuiInputBase-root': { height: '40px' },
                '& .MuiOutlinedInput-input': { padding: '8px' },
                mt: 4,
                ml: -6,
              }}
              inputProps={{ maxLength: 10 }}
            />
          </Grid>

          <Grid item xs={12}>
            <label>Resume</label>

            <TextField
              type="file"
              fullWidth
              inputProps={{ accept: '.pdf,.doc,.docx' }}
              onChange={(e) => setResumeFile(e.target.files[0])}
              sx={{
                width: '230px',
                '& .MuiInputBase-root': { height: '40px' },
                '& .MuiOutlinedInput-input': { padding: '6px' },
                mt: 4,
                ml: -8,
              }}
            />
          </Grid>

          {/* ✅ SUBMIT BUTTON */}
          <Grid item xs={12}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleSubmit}
              sx={{ ml: 80, mt: 4 }}
            >
              Submit Application
            </Button>

            <ToastContainer position="top-right" autoClose={3000} />
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
}

export default Application;
