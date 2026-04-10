import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Button, Grid, Chip, Stack, CircularProgress,
  IconButton, Divider, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DescriptionIcon from '@mui/icons-material/Description';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import VideocamIcon from '@mui/icons-material/Videocam';
import { useNavigate, useParams } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { RecruitmentService } from '../../../API/HR Services/Recruitment.service';
import StatusChip from '../../../Components/Recruitment/StatusChip';
import InterviewTimeline from '../../../Components/Recruitment/InterviewTimeline';
import AssignInterviewerDialog from '../../../Components/Recruitment/AssignInterviewerDialog';
import FeedbackDialog from '../../../Components/Recruitment/FeedbackDialog';
import ScheduleInterviewDialog from '../../../Components/Recruitment/ScheduleInterviewDialog';
import { formatResumeUrl, CLOSED_STATUSES } from '../../../Components/Recruitment/utils';

const service = new RecruitmentService();

export default function CandidateDetail() {
  const { candidateId } = useParams();
  const navigate = useNavigate();
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [assignOpen, setAssignOpen] = useState(false);
  const [statusDialog, setStatusDialog] = useState({ open: false, newStatus: '' });
  const [rejectionReason, setRejectionReason] = useState('');
  const [feedbackDialog, setFeedbackDialog] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);

  useEffect(() => { fetchCandidate(); }, [candidateId]);

  const fetchCandidate = async () => {
    setLoading(true);
    try {
      const res = await service.getCandidateById(candidateId);
      console.log('Candidate data:', res);
      setCandidate(res?.data || null);
    } catch {
      toast.error('Failed to load candidate');
    } finally {
      setLoading(false);
    }
  };
const resumeUrl = formatResumeUrl(candidate?.resumeLink);

  const handleAssign = async (ids) => {
    try {
      await service.assignInterviewers(candidateId, ids);
      toast.success('Interviewers assigned');
      fetchCandidate();
    } catch { toast.error('Failed to assign'); }
  };

  const handleStatusChange = async () => {
    try {
      await service.updateCandidateStatus(candidateId, statusDialog.newStatus,
        statusDialog.newStatus === 'Rejected' ? rejectionReason : undefined);
      toast.success('Status updated');
      setStatusDialog({ open: false, newStatus: '' });
      setRejectionReason('');
      fetchCandidate();
    } catch (err) { toast.error(err.message || 'Failed'); }
  };

  const handleFeedbackSubmit = async (candidateId, feedbackData) => {
    try {
      await service.submitFeedback(candidateId, feedbackData);
      toast.success('Feedback submitted');
      setFeedbackDialog(false);
      fetchCandidate();
    } catch (err) { toast.error(err.message || 'Failed'); }
  };

  const handleScheduleInterview = async (scheduleData) => {
    try {
      await service.scheduleInterview(candidateId, scheduleData);
      toast.success('Interview scheduled! Emails sent.');
      setScheduleOpen(false);
      fetchCandidate();
    } catch (err) {
      toast.error(err.message || 'Failed to schedule');
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>;
  if (!candidate) return <Typography sx={{ p: 3 }}>Candidate not found.</Typography>;

  const c = candidate;
  const job = c.jobOpening;

  return (
    <Box sx={{ p: 3 }}>
      <ToastContainer position="top-right" autoClose={2000} />

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <IconButton onClick={() => navigate(-1)}><ArrowBackIcon /></IconButton>
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h5" fontWeight={700}>{c.name}</Typography>
          <Typography variant="body2" color="text.secondary">
            {c.email} • {c.phone}
          </Typography>
        </Box>
        <StatusChip status={c.status} />
      </Box>

      <Grid container spacing={3}>
        {/* Left: Info */}
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>Application Info</Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">Applied For</Typography>
                <Typography variant="body2" fontWeight={600}>{job?.title || '—'} (JOB-{job?.jobId || '—'})</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">Source</Typography>
                <Typography variant="body2" fontWeight={600}>{c.source || '—'}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">Current Company</Typography>
                <Typography variant="body2" fontWeight={600}>{c.currentCompany || '—'}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">Current CTC</Typography>
                <Typography variant="body2" fontWeight={600}>{c.currentCTC || '—'}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">Expected CTC</Typography>
                <Typography variant="body2" fontWeight={600}>{c.expectedCTC || '—'}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">Notice Period</Typography>
                <Typography variant="body2" fontWeight={600}>{c.noticePeriod || '—'}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">Current Round</Typography>
                <Typography variant="body2" fontWeight={600}>{c.currentRoundOrder > 0 ? `Round ${c.currentRoundOrder}` : 'Not started'}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">Applied Date</Typography>
                <Typography variant="body2" fontWeight={600}>{new Date(c.createdAt).toLocaleDateString('en-IN')}</Typography>
              </Grid>
            </Grid>

            {c.coverLetter && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="caption" color="text.secondary">Cover Letter</Typography>
                <Typography variant="body2" sx={{ mt: 0.5, whiteSpace: 'pre-line' }}>{c.coverLetter}</Typography>
              </Box>
            )}

         {c.resumeLink && (
  <Button
    variant="outlined"
    startIcon={<DescriptionIcon />}
    sx={{ mt: 2 }}
    href={c.resumeLink.replace('/public', '').replace(/\\/g, '/')}
    target="_blank"
    rel="noopener noreferrer"
  >
    View Resume
  </Button>
)}
          </Paper>

          {/* Assigned Interviewers */}
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" fontWeight={600}>Assigned Interviewers</Typography>
              {!CLOSED_STATUSES.includes(c.status) && (
                <Button size="small" startIcon={<PersonAddIcon />} onClick={() => setAssignOpen(true)}>
                  Assign
                </Button>
              )}
            </Box>
            {c.currentAssignedInterviewers?.length > 0 ? (
              <Stack direction="row" spacing={1} flexWrap="wrap">
                {c.currentAssignedInterviewers.map((i, idx) => (
                  <Chip key={idx} label={`${i.firstName || ''} ${i.lastName || ''}`} variant="outlined" />
                ))}
              </Stack>
            ) : (
              <Typography color="text.secondary">No interviewers assigned yet.</Typography>
            )}
          </Paper>
        </Grid>

        {/* Right: Timeline + Actions */}
        <Grid item xs={12} md={5}>
          {/* Quick actions */}
          <Paper sx={{ p: 2, mb: 3 }}>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>Actions</Typography>
            <Stack spacing={1}>
              {!CLOSED_STATUSES.includes(c.status) && (
                <>
                  <Button fullWidth variant="contained" color="success" startIcon={<VideocamIcon />}
                    onClick={() => setScheduleOpen(true)}>
                    Schedule Interview
                  </Button>
                  <Button fullWidth variant="outlined" onClick={() => setStatusDialog({ open: true, newStatus: '' })}>
                    Change Status
                  </Button>
                  <Button fullWidth variant="contained" onClick={() => setFeedbackDialog(true)}>
                    Submit Interview Feedback
                  </Button>
                </>
              )}
              {c.status === 'Rejected' && (
                <Button fullWidth variant="outlined" onClick={() => setStatusDialog({ open: true, newStatus: 'Applied' })}>
                  Re-open Application
                </Button>
              )}
            </Stack>
          </Paper>

          {/* Timeline */}
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>Interview Timeline</Typography>
            <InterviewTimeline logs={c.interviewLogs || []} />
          </Paper>

          {c.rejectionReason && (
            <Paper sx={{ p: 2, mt: 2, bgcolor: '#fff3f3' }}>
              <Typography variant="subtitle2" color="error" fontWeight={600}>Rejection Reason</Typography>
              <Typography variant="body2">{c.rejectionReason}</Typography>
            </Paper>
          )}

          {c.notes && (
            <Paper sx={{ p: 2, mt: 2 }}>
              <Typography variant="subtitle2" fontWeight={600}>Notes</Typography>
              <Typography variant="body2">{c.notes}</Typography>
            </Paper>
          )}
        </Grid>
      </Grid>

      {/* Assign Interviewer Dialog */}
      <AssignInterviewerDialog
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        onAssign={handleAssign}
        currentInterviewers={c.currentAssignedInterviewers || []}
      />

      {/* Status Change */}
      <Dialog open={statusDialog.open} onClose={() => setStatusDialog({ open: false, newStatus: '' })} fullWidth maxWidth="xs">
        <DialogTitle>Change Status</DialogTitle>
        <DialogContent>
          <TextField fullWidth select label="New Status" value={statusDialog.newStatus}
            onChange={e => setStatusDialog(prev => ({ ...prev, newStatus: e.target.value }))} sx={{ mb: 2, mt: 1 }}>
            {['Applied', 'Screening', 'Shortlisted', 'Interview', 'Offered', 'Hired', 'Rejected', 'Withdrawn']
              .filter(s => s !== c.status)
              .map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
          {statusDialog.newStatus === 'Rejected' && (
            <TextField fullWidth label="Reason" multiline minRows={2} value={rejectionReason} onChange={e => setRejectionReason(e.target.value)} />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusDialog({ open: false, newStatus: '' })}>Cancel</Button>
          <Button variant="contained" onClick={handleStatusChange} disabled={!statusDialog.newStatus}>Update</Button>
        </DialogActions>
      </Dialog>

      {/* Feedback Dialog */}
      <FeedbackDialog
        open={feedbackDialog}
        onClose={() => setFeedbackDialog(false)}
        candidate={c}
        onSubmit={handleFeedbackSubmit}
      />

      {/* Schedule Interview Dialog */}
      <ScheduleInterviewDialog
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        onSchedule={handleScheduleInterview}
        currentInterviewerIds={(c?.currentAssignedInterviewers || []).map(i => i._id || i)}
      />
    </Box>
  );
}
