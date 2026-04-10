import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Button, Tabs, Tab, Table, TableHead, TableRow,
  TableCell, TableBody, TableContainer, CircularProgress, IconButton, Chip, Grid, Stack,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { useNavigate, useParams } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { RecruitmentService } from '../../../API/HR Services/Recruitment.service';
import StatusChip from '../../../Components/Recruitment/StatusChip';
import CandidateRow from '../../../Components/Recruitment/CandidateRow';
import AssignInterviewerDialog from '../../../Components/Recruitment/AssignInterviewerDialog';

const service = new RecruitmentService();

export default function JobDetail() {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all');
  const [assignDialog, setAssignDialog] = useState({ open: false, candidateId: null, current: [] });
  const [statusDialog, setStatusDialog] = useState({ open: false, candidate: null, newStatus: '' });
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => { fetchAll(); }, [jobId]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [jobRes, candRes] = await Promise.all([
        service.getJobById(jobId),
        service.getCandidates(jobId)
      ]);
      setJob(jobRes?.data || null);
      setCandidates(candRes?.data || []);
    } catch {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const filteredCandidates = tab === 'all'
    ? candidates
    : candidates.filter(c => c.status === tab);

  const handleAssign = async (interviewerIds) => {
    try {
      await service.assignInterviewers(assignDialog.candidateId, interviewerIds);
      toast.success('Interviewers assigned');
      fetchAll();
    } catch {
      toast.error('Failed to assign');
    }
  };

  const handleStatusChange = async () => {
    try {
      await service.updateCandidateStatus(
        statusDialog.candidate._id,
        statusDialog.newStatus,
        statusDialog.newStatus === 'Rejected' ? rejectionReason : undefined
      );
      toast.success('Status updated');
      setStatusDialog({ open: false, candidate: null, newStatus: '' });
      setRejectionReason('');
      fetchAll();
    } catch (err) {
      toast.error(err.message || 'Status update failed');
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/careers/${jobId}/apply`);
    toast.success('Apply link copied!');
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>;
  if (!job) return <Typography sx={{ p: 3 }}>Job not found.</Typography>;

  const statusCounts = candidates.reduce((acc, c) => { acc[c.status] = (acc[c.status] || 0) + 1; return acc; }, {});

  return (
    <Box sx={{ p: 3 }}>
      <ToastContainer position="top-right" autoClose={2000} />

      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <IconButton onClick={() => navigate('/recruitment/jobs')}><ArrowBackIcon /></IconButton>
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h5" fontWeight={700}>{job.title}</Typography>
          <Typography variant="body2" color="text.secondary">
            JOB-{job.jobId} • {job.department?.name || ''} • {job.location || ''}
          </Typography>
        </Box>
        <StatusChip status={job.status} />
        <Button size="small" startIcon={<EditIcon />} onClick={() => navigate(`/recruitment/jobs/${jobId}/edit`)}>Edit</Button>
        <Button size="small" startIcon={<ContentCopyIcon />} onClick={copyLink}>Copy Apply Link</Button>
      </Box>

      {/* Job summary */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={6} sm={3}>
            <Typography variant="caption" color="text.secondary">Employment Type</Typography>
            <Typography variant="body2" fontWeight={600}>{job.employmentType}</Typography>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Typography variant="caption" color="text.secondary">Experience</Typography>
            <Typography variant="body2" fontWeight={600}>{job.experience || '—'}</Typography>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Typography variant="caption" color="text.secondary">Salary Range</Typography>
            <Typography variant="body2" fontWeight={600}>{job.salaryRange || '—'}</Typography>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Typography variant="caption" color="text.secondary">Vacancies</Typography>
            <Typography variant="body2" fontWeight={600}>{job.vacancies}</Typography>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Typography variant="caption" color="text.secondary">Close Date</Typography>
            <Typography variant="body2" fontWeight={600}>{new Date(job.closeDate).toLocaleDateString('en-IN')}</Typography>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Typography variant="caption" color="text.secondary">Total Applicants</Typography>
            <Typography variant="body2" fontWeight={600}>{candidates.length}</Typography>
          </Grid>
        </Grid>

        {job.rounds?.length > 0 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="caption" color="text.secondary">Interview Rounds</Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
              {job.rounds.map((r, i) => (
                <Chip
                  key={i}
                  label={`${r.order}. ${r.roundName}${r.isFinal ? ' (Final)' : ''}`}
                  size="small"
                  variant="outlined"
                  color={r.isFinal ? 'success' : 'default'}
                />
              ))}
            </Stack>
          </Box>
        )}
      </Paper>

      {/* Candidate tabs */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ flexGrow: 1 }}>
          <Tab label={`All (${candidates.length})`} value="all" />
          {['Applied', 'Screening', 'Shortlisted', 'Interview', 'Offered', 'Hired', 'Rejected'].map(s => (
            statusCounts[s] ? <Tab key={s} label={`${s} (${statusCounts[s]})`} value={s} /> : null
          ))}
        </Tabs>
      </Box>

      {/* Candidate table */}
      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead sx={{ bgcolor: '#f5f5f5' }}>
            <TableRow>
              <TableCell><strong>Candidate</strong></TableCell>
              <TableCell><strong>Phone</strong></TableCell>
              <TableCell><strong>Status</strong></TableCell>
              <TableCell><strong>Round</strong></TableCell>
              <TableCell><strong>Interviewers</strong></TableCell>
              <TableCell><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredCandidates.length === 0 ? (
              <TableRow><TableCell colSpan={6} align="center">No candidates in this category</TableCell></TableRow>
            ) : (
              filteredCandidates.map(c => (
                <TableRow key={c._id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>{c.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{c.email}</Typography>
                  </TableCell>
                  <TableCell>{c.phone}</TableCell>
                  <TableCell><StatusChip status={c.status} /></TableCell>
                  <TableCell>{c.currentRoundOrder > 0 ? `Round ${c.currentRoundOrder}` : '—'}</TableCell>
                  <TableCell>
                    {c.currentAssignedInterviewers?.length > 0
                      ? c.currentAssignedInterviewers.map(i => `${i.firstName || ''} ${i.lastName || ''}`).join(', ')
                      : '—'}
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.5}>
                      <Button size="small" onClick={() => navigate(`/recruitment/candidates/${c._id}`)}>View</Button>
                      {!['Hired', 'Rejected', 'Withdrawn'].includes(c.status) && (
                        <>
                          <Button size="small" startIcon={<PersonAddIcon />}
                            onClick={() => setAssignDialog({
                              open: true, candidateId: c._id,
                              current: c.currentAssignedInterviewers || []
                            })}>
                            Assign
                          </Button>
                          <Button size="small" color="warning"
                            onClick={() => setStatusDialog({ open: true, candidate: c, newStatus: '' })}>
                            Change Status
                          </Button>
                        </>
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Assign Dialog */}
      <AssignInterviewerDialog
        open={assignDialog.open}
        onClose={() => setAssignDialog({ open: false, candidateId: null, current: [] })}
        onAssign={handleAssign}
        currentInterviewers={assignDialog.current}
      />

      {/* Status Change Dialog */}
      <Dialog open={statusDialog.open} onClose={() => setStatusDialog({ open: false, candidate: null, newStatus: '' })} fullWidth maxWidth="xs">
        <DialogTitle>Change Candidate Status</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Current: <strong>{statusDialog.candidate?.status}</strong>
          </Typography>
          <TextField
            fullWidth select label="New Status" value={statusDialog.newStatus}
            onChange={e => setStatusDialog(prev => ({ ...prev, newStatus: e.target.value }))}
            sx={{ mb: 2 }}
          >
            {['Applied', 'Screening', 'Shortlisted', 'Interview', 'Offered', 'Hired', 'Rejected', 'Withdrawn']
              .filter(s => s !== statusDialog.candidate?.status)
              .map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
          {statusDialog.newStatus === 'Rejected' && (
            <TextField fullWidth label="Rejection Reason" multiline minRows={2}
              value={rejectionReason} onChange={e => setRejectionReason(e.target.value)} />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusDialog({ open: false, candidate: null, newStatus: '' })}>Cancel</Button>
          <Button variant="contained" onClick={handleStatusChange} disabled={!statusDialog.newStatus}>Update</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
