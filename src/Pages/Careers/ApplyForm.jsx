import React, { useState, useEffect } from 'react';
import {
  Box, Typography, TextField, Button, Paper, Grid, CircularProgress,
  Chip, Stack, Alert
} from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import WorkIcon from '@mui/icons-material/Work';
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

export default function ApplyForm() {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [resume, setResume] = useState(null);

  const [form, setForm] = useState({
    name: '', email: '', phone: '',
    currentCompany: '', currentCTC: '', expectedCTC: '',
    noticePeriod: '', coverLetter: ''
  });

  useEffect(() => { fetchJob(); }, [jobId]);

  const fetchJob = async () => {
    try {
      const res = await axios.get(`${API_BASE}/recruitment/careers/${jobId}`);
      setJob(res?.data?.data || null);
    } catch {
      setJob(null);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name || !form.email || !form.phone) {
      setError('Name, email and phone are required.');
      return;
    }

    const formData = new FormData();
    formData.append('jobId', jobId);
    Object.entries(form).forEach(([k, v]) => { if (v) formData.append(k, v); });
    if (resume) formData.append('resume', resume);

    setSubmitting(true);
    try {
      await axios.post(`${API_BASE}/recruitment/apply`, formData);
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Application failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!job) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', p: 3 }}>
        <Paper sx={{ p: 4, maxWidth: 500, textAlign: 'center' }}>
          <Typography variant="h5" fontWeight={700} color="error" sx={{ mb: 1 }}>Job Not Available</Typography>
          <Typography color="text.secondary">This job posting is no longer active or does not exist.</Typography>
        </Paper>
      </Box>
    );
  }

  if (submitted) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', p: 3 }}>
        <Paper sx={{ p: 4, maxWidth: 500, textAlign: 'center' }}>
          <CheckCircleIcon sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
          <Typography variant="h5" fontWeight={700} sx={{ mb: 1 }}>Application Submitted!</Typography>
          <Typography color="text.secondary">
            Thank you for applying for <strong>{job.title}</strong>. We'll review your application and get back to you.
          </Typography>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f5f7fa', py: 4, px: 2 }}>
      <Box sx={{ maxWidth: 800, mx: 'auto' }}>
        {/* Job Info Header */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h4" fontWeight={700} sx={{ mb: 1 }}>{job.title}</Typography>
          <Stack direction="row" spacing={2} flexWrap="wrap" sx={{ mb: 2 }}>
            {job.location && <Chip icon={<LocationOnIcon />} label={job.location} size="small" variant="outlined" />}
            {job.employmentType && <Chip icon={<WorkIcon />} label={job.employmentType} size="small" variant="outlined" />}
            {job.salaryRange && <Chip icon={<CurrencyRupeeIcon />} label={job.salaryRange} size="small" variant="outlined" />}
            {job.experience && <Chip label={job.experience} size="small" variant="outlined" />}
          </Stack>
          {job.description && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" fontWeight={600}>Description</Typography>
              <Box sx={{ fontSize: 14, color: 'text.secondary', '& p': { margin: '4px 0' }, '& ul,& ol': { pl: 2 } }}
                   dangerouslySetInnerHTML={{ __html: job.description }} />
            </Box>
          )}
          {job.requirements && (
            <Box>
              <Typography variant="subtitle2" fontWeight={600}>Requirements</Typography>
              <Box sx={{ fontSize: 14, color: 'text.secondary', '& p': { margin: '4px 0' }, '& ul,& ol': { pl: 2 } }}
                   dangerouslySetInnerHTML={{ __html: job.requirements }} />
            </Box>
          )}
        </Paper>

        {/* Application Form */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Apply for this Position</Typography>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth required label="Full Name" value={form.name}
                  onChange={e => handleChange('name', e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth required label="Email" type="email" value={form.email}
                  onChange={e => handleChange('email', e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth required label="Phone" value={form.phone}
                  onChange={e => handleChange('phone', e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Current Company" value={form.currentCompany}
                  onChange={e => handleChange('currentCompany', e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth label="Current CTC" placeholder="e.g. 5 LPA" value={form.currentCTC}
                  onChange={e => handleChange('currentCTC', e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth label="Expected CTC" placeholder="e.g. 8 LPA" value={form.expectedCTC}
                  onChange={e => handleChange('expectedCTC', e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth label="Notice Period" placeholder="e.g. 30 days" value={form.noticePeriod}
                  onChange={e => handleChange('noticePeriod', e.target.value)} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Cover Letter (Optional)" multiline minRows={3}
                  value={form.coverLetter} onChange={e => handleChange('coverLetter', e.target.value)} />
              </Grid>
              <Grid item xs={12}>
                <Button variant="outlined" component="label" startIcon={<CloudUploadIcon />}>
                  {resume ? resume.name : 'Upload Resume (PDF/DOC)'}
                  <input
                    type="file"
                    hidden
                    accept=".pdf,.doc,.docx"
                    onChange={e => setResume(e.target.files[0] || null)}
                  />
                </Button>
              </Grid>
              <Grid item xs={12}>
                <Button type="submit" variant="contained" size="large" disabled={submitting} fullWidth>
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </Button>
              </Grid>
            </Grid>
          </form>
        </Paper>
      </Box>
    </Box>
  );
}
