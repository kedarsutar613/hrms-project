import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Button, Grid, Chip, Stack, CircularProgress,
  IconButton, Divider, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Rating, Autocomplete
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DescriptionIcon from '@mui/icons-material/Description';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import VideocamIcon from '@mui/icons-material/Videocam';
import { useNavigate, useParams } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { RecruitmentService } from '../../../API/HR Services/Recruitment.service';
import { EmployeService } from '../../../API/HR Services/Employee.service';
import StatusChip from '../../../Components/Recruitment/StatusChip';
import InterviewTimeline from '../../../Components/Recruitment/InterviewTimeline';
import AssignInterviewerDialog from '../../../Components/Recruitment/AssignInterviewerDialog';

const service = new RecruitmentService();
const employeeService = new EmployeService();

export default function CandidateDetail() {
  const { candidateId } = useParams();
  const navigate = useNavigate();
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [assignOpen, setAssignOpen] = useState(false);
  const [statusDialog, setStatusDialog] = useState({ open: false, newStatus: '' });
  const [rejectionReason, setRejectionReason] = useState('');
  const [feedbackDialog, setFeedbackDialog] = useState(false);
  const [feedback, setFeedback] = useState({ decision: '', feedback: '', rating: 3 });
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [schedule, setSchedule] = useState({
    interviewerIds: [], interviewDate: '', interviewTime: '', meetingLink: '', notes: ''
  });
  const [scheduling, setScheduling] = useState(false);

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
const formatResumeUrl = (url) => {
  if (!url) return "";

  return url
    .replace('/public', '')   // remove public
    .replace(/\\/g, '/');     // fix backslashes
};
const resumeUrl = formatResumeUrl(candidate?.resumeLink);
  const fetchEmployees = async () => {
    try {
      const res = await employeeService.getEmploye();
      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      setEmployees(list);
    } catch { setEmployees([]); }
  };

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

  const handleFeedbackSubmit = async () => {
    try {
      await service.submitFeedback(candidateId, feedback);
      toast.success('Feedback submitted');
      setFeedbackDialog(false);
      setFeedback({ decision: '', feedback: '', rating: 3 });
      fetchCandidate();
    } catch (err) { toast.error(err.message || 'Failed'); }
  };

  const openScheduleDialog = () => {
    fetchEmployees();
    setSchedule({
      interviewerIds: (c?.currentAssignedInterviewers || []).map(i => i._id || i),
      interviewDate: '', interviewTime: '', meetingLink: '', notes: ''
    });
    setScheduleOpen(true);
  };

  const handleScheduleInterview = async () => {
    if (!schedule.interviewerIds.length) {
      toast.error('Select at least one interviewer');
      return;
    }
    setScheduling(true);
    try {
      await service.scheduleInterview(candidateId, schedule);
      toast.success('Interview scheduled! Emails sent.');
      setScheduleOpen(false);
      fetchCandidate();
    } catch (err) {
      toast.error(err.message || 'Failed to schedule');
    } finally {
      setScheduling(false);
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
              {!['Hired', 'Rejected', 'Withdrawn'].includes(c.status) && (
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
              {!['Hired', 'Rejected', 'Withdrawn'].includes(c.status) && (
                <>
                  <Button fullWidth variant="contained" color="success" startIcon={<VideocamIcon />}
                    onClick={openScheduleDialog}>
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
      <Dialog open={feedbackDialog} onClose={() => setFeedbackDialog(false)} fullWidth maxWidth="sm">
        <DialogTitle>Submit Interview Feedback</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Round {c.currentRoundOrder}: {job?.rounds?.find(r => r.order === c.currentRoundOrder)?.roundName || 'Current Round'}
          </Typography>
          <TextField fullWidth select label="Decision *" value={feedback.decision}
            onChange={e => setFeedback(prev => ({ ...prev, decision: e.target.value }))} sx={{ mb: 2 }}>
            <MenuItem value="Passed">Passed</MenuItem>
            <MenuItem value="Failed">Failed</MenuItem>
            <MenuItem value="On-Hold">On Hold</MenuItem>
          </TextField>
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" sx={{ mb: 0.5 }}>Rating</Typography>
            <Rating value={feedback.rating} onChange={(_, v) => setFeedback(prev => ({ ...prev, rating: v }))} />
          </Box>
          <TextField fullWidth label="Feedback" multiline minRows={3} value={feedback.feedback}
            onChange={e => setFeedback(prev => ({ ...prev, feedback: e.target.value }))} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFeedbackDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleFeedbackSubmit} disabled={!feedback.decision}>Submit</Button>
        </DialogActions>
      </Dialog>

      {/* Schedule Interview Dialog */}
      <Dialog open={scheduleOpen} onClose={() => setScheduleOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Schedule Interview</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Send interview invitation emails to the candidate and assigned interviewers.
          </Typography>
          <Autocomplete
            multiple
            options={employees}
            getOptionLabel={opt => `${opt.firstName || ''} ${opt.lastName || ''}`}
            value={employees.filter(e => schedule.interviewerIds.includes(e._id))}
            onChange={(_, v) => setSchedule(prev => ({ ...prev, interviewerIds: v.map(x => x._id) }))}
            isOptionEqualToValue={(o, v) => o._id === v._id}
            renderTags={(val, getTagProps) => val.map((opt, i) => (
              <Chip variant="outlined" label={`${opt.firstName} ${opt.lastName || ''}`} {...getTagProps({ index: i })} key={opt._id} size="small" />
            ))}
            renderInput={params => <TextField {...params} label="Interviewers *" sx={{ mb: 2 }} />}
            sx={{ mt: 1 }}
          />
          <Grid container spacing={2} sx={{ mt: 0 }}>
            <Grid item xs={6}>
              <TextField fullWidth label="Interview Date" type="date" InputLabelProps={{ shrink: true }}
                value={schedule.interviewDate} onChange={e => setSchedule(prev => ({ ...prev, interviewDate: e.target.value }))} />
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth label="Interview Time" type="time" InputLabelProps={{ shrink: true }}
                value={schedule.interviewTime} onChange={e => setSchedule(prev => ({ ...prev, interviewTime: e.target.value }))} />
            </Grid>
          </Grid>
          <TextField fullWidth label="Meeting / VC Link" placeholder="https://meet.google.com/... or Zoom link"
            value={schedule.meetingLink} onChange={e => setSchedule(prev => ({ ...prev, meetingLink: e.target.value }))} sx={{ mt: 2 }} />
          <TextField fullWidth label="Additional Notes (optional)" multiline minRows={2}
            value={schedule.notes} onChange={e => setSchedule(prev => ({ ...prev, notes: e.target.value }))} sx={{ mt: 2 }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setScheduleOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleScheduleInterview} disabled={scheduling || !schedule.interviewerIds.length}>
            {scheduling ? 'Sending...' : 'Schedule & Send Emails'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
