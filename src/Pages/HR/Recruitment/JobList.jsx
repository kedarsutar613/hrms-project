import React, { useState, useEffect } from 'react';
import {
  Box, Typography, TextField, ToggleButtonGroup, ToggleButton,
  Grid, CircularProgress, Button, InputAdornment, IconButton,
  Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { RecruitmentService } from '../../../API/HR Services/Recruitment.service';
import JobCard from '../../../Components/Recruitment/JobCard';
import ConfirmDialog from '../../../Components/Common/ConfirmDialog';

const service = new RecruitmentService();

export default function JobList() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [linkDialog, setLinkDialog] = useState({ open: false, jobId: '' });

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (search) params.search = search;
      const res = await service.getJobs(params);
      setJobs(res?.data || []);
    } catch {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchJobs(); }, [statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => { fetchJobs(); }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await service.deleteJob(deleteTarget._id);
      toast.success('Job deleted');
      setDeleteTarget(null);
      fetchJobs();
    } catch {
      toast.error('Failed to delete job');
    }
  };

  const getApplyLink = (job) => {
    const base = window.location.origin;
    return `${base}/careers/${job._id}/apply`;
  };

  const copyLink = (job) => {
    navigator.clipboard.writeText(getApplyLink(job));
    toast.success('Application link copied!');
    setLinkDialog({ open: false, jobId: '' });
  };

  return (
    <Box sx={{ p: 3 }}>
      <ToastContainer position="top-right" autoClose={2000} />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>Recruitment — Jobs</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/recruitment/create')}>
          Create Job
        </Button>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap', alignItems: 'center' }}>
        <TextField
          size="small"
          placeholder="Search jobs..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          InputProps={{
            startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment>
          }}
          sx={{ minWidth: 260 }}
        />
        <ToggleButtonGroup
          size="small"
          value={statusFilter}
          exclusive
          onChange={(_, v) => v && setStatusFilter(v)}
        >
          <ToggleButton value="all">All</ToggleButton>
          <ToggleButton value="Active">Active</ToggleButton>
          <ToggleButton value="Closed">Closed</ToggleButton>
          <ToggleButton value="Draft">Draft</ToggleButton>
          <ToggleButton value="On-Hold">On Hold</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : jobs.length === 0 ? (
        <Typography color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
          No jobs found. Create your first job posting!
        </Typography>
      ) : (
        <Grid container spacing={2}>
          {jobs.map(job => (
            <Grid item xs={12} sm={6} md={4} key={job._id}>
              <JobCard
                job={job}
                onView={(j) => navigate(`/recruitment/jobs/${j._id}`)}
                onEdit={(j) => navigate(`/recruitment/jobs/${j._id}/edit`)}
                onDelete={(j) => setDeleteTarget(j)}
              />
              <Button
                size="small"
                startIcon={<ContentCopyIcon />}
                sx={{ mt: 0.5, ml: 1 }}
                onClick={() => setLinkDialog({ open: true, jobId: job._id, job })}
              >
                Copy Apply Link
              </Button>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Delete Confirm */}
      {deleteTarget && (
        <ConfirmDialog
          open={!!deleteTarget}
          title="Delete Job"
          message={`Delete "${deleteTarget.title}" and all its candidates? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {/* Apply Link Dialog */}
      <Dialog open={linkDialog.open} onClose={() => setLinkDialog({ open: false })}>
        <DialogTitle>Application Link</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 1 }}>
            Share this link with candidates to apply:
          </Typography>
          <TextField
            fullWidth
            size="small"
            value={linkDialog.job ? getApplyLink(linkDialog.job) : ''}
            InputProps={{ readOnly: true }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setLinkDialog({ open: false })}>Close</Button>
          <Button variant="contained" onClick={() => copyLink(linkDialog.job)}>Copy Link</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
