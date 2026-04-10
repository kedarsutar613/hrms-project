import React, { useEffect, useState } from 'react';
import {
  Box, Typography, CircularProgress, Paper, Button, Grid, Chip, Stack,
  Dialog, DialogTitle, DialogContent, DialogActions,
  Card, CardContent, Avatar, Divider, Alert, IconButton, Tooltip, Tab
} from '@mui/material';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import VideocamIcon from '@mui/icons-material/Videocam';
import EventIcon from '@mui/icons-material/Event';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PersonIcon from '@mui/icons-material/Person';
import WorkIcon from '@mui/icons-material/Work';
import DescriptionIcon from '@mui/icons-material/Description';
import FeedbackIcon from '@mui/icons-material/RateReview';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { RecruitmentService } from '../../API/HR Services/Recruitment.service';
import StatusChip from '../../Components/Recruitment/StatusChip';
import InterviewTimeline from '../../Components/Recruitment/InterviewTimeline';
import FeedbackDialog from '../../Components/Recruitment/FeedbackDialog';
import { formatResumeUrl, getInitials, getRoundName, CLOSED_STATUSES } from '../../Components/Recruitment/utils';

const service = new RecruitmentService();

export default function MyInterviews() {
  const [tab, setTab] = useState('assigned');
  const [candidates, setCandidates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Feedback dialog
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  // Detail dialog
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailCandidate, setDetailCandidate] = useState(null);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [candRes, jobsRes] = await Promise.all([
        service.getMyInterviews(),
        service.getMyAssignedJobs()
      ]);
      setCandidates(candRes?.data || []);
      setJobs(jobsRes?.data || []);
    } catch (err) {
      console.error('Failed to load:', err);
      toast.error('Failed to load interview data');
    } finally {
      setLoading(false);
    }
  };

  const openFeedback = (candidate) => {
    setSelectedCandidate(candidate);
    setFeedbackOpen(true);
  };

  const handleSubmitFeedback = async (candidateId, feedbackData) => {
    try {
      await service.submitFeedback(candidateId, feedbackData);
      toast.success('Feedback submitted successfully');
      setFeedbackOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err?.message || 'Failed to submit feedback');
    }
  };

  const openDetail = (candidate) => {
    setDetailCandidate(candidate);
    setDetailOpen(true);
  };

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>;
  }

  // Separate upcoming (has schedule) vs pending (no schedule yet)
  const upcoming = candidates.filter(c => c.scheduledInterview?.date);
  const pending = candidates.filter(c => !c.scheduledInterview?.date);

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <ToastContainer position="top-right" autoClose={2000} />

      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>My Interviews</Typography>
          <Typography variant="body2" color="text.secondary">
            {candidates.length} assigned candidate{candidates.length !== 1 ? 's' : ''} • {jobs.length} job{jobs.length !== 1 ? 's' : ''}
          </Typography>
        </Box>
        <Tooltip title="Refresh">
          <IconButton onClick={fetchData}><RefreshIcon /></IconButton>
        </Tooltip>
      </Box>

      <TabContext value={tab}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <TabList onChange={(_, v) => setTab(v)}>
            <Tab label={`Assigned Candidates (${candidates.length})`} value="assigned" />
            <Tab label={`My Jobs (${jobs.length})`} value="jobs" />
          </TabList>
        </Box>

        {/* ═══════ ASSIGNED CANDIDATES TAB ═══════ */}
        <TabPanel value="assigned" sx={{ p: 0 }}>
          {candidates.length === 0 ? (
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <InfoOutlinedIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
              <Typography variant="h6" color="text.secondary">No interviews assigned</Typography>
              <Typography variant="body2" color="text.secondary">When HR assigns you as an interviewer, your candidates will appear here.</Typography>
            </Paper>
          ) : (
            <Stack spacing={3}>
              {/* Upcoming Interviews - Highlighted */}
              {upcoming.length > 0 && (
                <Box>
                  <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <EventIcon color="success" /> Upcoming Interviews ({upcoming.length})
                  </Typography>
                  <Grid container spacing={2}>
                    {upcoming.map(c => (
                      <Grid item xs={12} md={6} key={c._id}>
                        <CandidateCard
                          candidate={c}
                          getRoundName={getRoundName}
                          getInitials={getInitials}
                          formatResumeUrl={formatResumeUrl}
                          onView={() => openDetail(c)}
                          onFeedback={() => openFeedback(c)}
                          highlighted
                        />
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              )}

              {/* Pending - No schedule yet */}
              {pending.length > 0 && (
                <Box>
                  <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PersonIcon color="primary" /> Pending Schedule ({pending.length})
                  </Typography>
                  <Grid container spacing={2}>
                    {pending.map(c => (
                      <Grid item xs={12} md={6} key={c._id}>
                        <CandidateCard
                          candidate={c}
                          getRoundName={getRoundName}
                          getInitials={getInitials}
                          formatResumeUrl={formatResumeUrl}
                          onView={() => openDetail(c)}
                          onFeedback={() => openFeedback(c)}
                        />
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              )}
            </Stack>
          )}
        </TabPanel>

        {/* ═══════ MY JOBS TAB ═══════ */}
        <TabPanel value="jobs" sx={{ p: 0 }}>
          {jobs.length === 0 ? (
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <InfoOutlinedIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
              <Typography variant="h6" color="text.secondary">No jobs assigned</Typography>
              <Typography variant="body2" color="text.secondary">You haven't been assigned as interviewer for any active job.</Typography>
            </Paper>
          ) : (
            <Grid container spacing={2}>
              {jobs.map(j => {
                let userId = null;
                try { userId = JSON.parse(localStorage.getItem('user'))?.userId; } catch {}
                const myRounds = j.rounds?.filter(r => r.interviewers?.some(i => (i._id || i) === userId)) || [];
                return (
                  <Grid item xs={12} sm={6} md={4} key={j._id}>
                    <Card variant="outlined" sx={{ height: '100%' }}>
                      <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <WorkIcon color="primary" sx={{ fontSize: 20 }} />
                          <Typography variant="body2" color="text.secondary">JOB-{j.jobId}</Typography>
                          <Box sx={{ ml: 'auto' }}>
                            <StatusChip status={j.status} />
                          </Box>
                        </Box>
                        <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>{j.title}</Typography>
                        <Stack spacing={0.5}>
                          {j.department?.name && (
                            <Typography variant="body2" color="text.secondary">
                              Department: <strong>{j.department.name}</strong>
                            </Typography>
                          )}
                          {j.location && (
                            <Typography variant="body2" color="text.secondary">
                              Location: <strong>{j.location}</strong>
                            </Typography>
                          )}
                          <Divider sx={{ my: 0.5 }} />
                          <Typography variant="caption" fontWeight={600}>Your assigned rounds:</Typography>
                          <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                            {myRounds.length > 0
                              ? myRounds.map((r, i) => (
                                  <Chip
                                    key={i}
                                    label={`${r.order}. ${r.roundName}${r.isFinal ? ' (Final)' : ''}`}
                                    size="small"
                                    color={r.isFinal ? 'success' : 'default'}
                                    variant="outlined"
                                  />
                                ))
                              : <Chip label="All rounds" size="small" variant="outlined" />
                            }
                          </Stack>
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </TabPanel>
      </TabContext>

      {/* ═══════ FEEDBACK DIALOG ═══════ */}
      <FeedbackDialog
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        candidate={selectedCandidate}
        onSubmit={handleSubmitFeedback}
      />

      {/* ═══════ DETAIL DIALOG ═══════ */}
      <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 700 }}>Candidate Details</DialogTitle>
        <DialogContent dividers>
          {detailCandidate && (
            <Stack spacing={2}>
              {/* Profile header */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ width: 52, height: 52, bgcolor: 'primary.main', fontWeight: 700, fontSize: 20 }}>
                  {getInitials(detailCandidate.name)}
                </Avatar>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" fontWeight={700}>{detailCandidate.name}</Typography>
                  <Typography variant="body2" color="text.secondary">{detailCandidate.email} • {detailCandidate.phone}</Typography>
                </Box>
                <StatusChip status={detailCandidate.status} />
              </Box>

              <Divider />

              {/* Info Grid */}
              <Grid container spacing={1.5}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Job Position</Typography>
                  <Typography variant="body2" fontWeight={600}>{detailCandidate.jobOpening?.title || '—'}</Typography>
                  <Typography variant="caption" color="text.secondary">JOB-{detailCandidate.jobOpening?.jobId || '—'}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Current Round</Typography>
                  <Typography variant="body2" fontWeight={600}>{getRoundName(detailCandidate)}</Typography>
                </Grid>
                {detailCandidate.currentCompany && (
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Current Company</Typography>
                    <Typography variant="body2" fontWeight={600}>{detailCandidate.currentCompany}</Typography>
                  </Grid>
                )}
              </Grid>

              {/* Interview Schedule */}
              {(detailCandidate.scheduledInterview?.date || detailCandidate.scheduledInterview?.meetingLink) && (
                <Alert
                  severity="success"
                  icon={<EventIcon />}
                  sx={{ '& .MuiAlert-message': { width: '100%' } }}
                >
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 0.5 }}>Interview Scheduled</Typography>
                  {detailCandidate.scheduledInterview.date && (
                    <Typography variant="body2">
                      {new Date(detailCandidate.scheduledInterview.date).toLocaleDateString('en-IN', {
                        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                      })}
                      {detailCandidate.scheduledInterview.time && (
                        <> at <strong>{detailCandidate.scheduledInterview.time}</strong></>
                      )}
                    </Typography>
                  )}
                  {detailCandidate.scheduledInterview.meetingLink && (
                    <Button
                      variant="contained" color="success" size="small"
                      startIcon={<VideocamIcon />}
                      href={detailCandidate.scheduledInterview.meetingLink}
                      target="_blank" rel="noopener noreferrer"
                      sx={{ mt: 1 }}
                    >
                      Join Video Call
                    </Button>
                  )}
                  {detailCandidate.scheduledInterview.notes && (
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      <strong>Notes:</strong> {detailCandidate.scheduledInterview.notes}
                    </Typography>
                  )}
                </Alert>
              )}

              {/* Resume */}
              {detailCandidate.resumeLink && (
                <Button
                  variant="outlined" startIcon={<DescriptionIcon />} size="small"
                  href={formatResumeUrl(detailCandidate.resumeLink)}
                  target="_blank" rel="noopener noreferrer"
                >
                  View Resume
                </Button>
              )}

              {/* Cover letter */}
              {detailCandidate.coverLetter && (
                <Box>
                  <Typography variant="caption" color="text.secondary">Cover Letter</Typography>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-line', mt: 0.5 }}>
                    {detailCandidate.coverLetter}
                  </Typography>
                </Box>
              )}

              <Divider />

              {/* Interview History Timeline */}
              <Box>
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>Interview History</Typography>
                <InterviewTimeline logs={detailCandidate.interviewLogs || []} />
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDetailOpen(false)}>Close</Button>
          {detailCandidate && !CLOSED_STATUSES.includes(detailCandidate.status) && (
            <Button variant="contained" startIcon={<FeedbackIcon />}
              onClick={() => { setDetailOpen(false); openFeedback(detailCandidate); }}>
              Submit Feedback
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
}

/* ═══════════════════════════════════════════════
   CANDIDATE CARD COMPONENT
   ═══════════════════════════════════════════════ */
function CandidateCard({ candidate: c, getRoundName, getInitials, formatResumeUrl, onView, onFeedback, highlighted }) {
  const sched = c.scheduledInterview;
  const hasMeeting = !!sched?.meetingLink;

  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        transition: 'box-shadow 0.2s',
        '&:hover': { boxShadow: 4 },
        ...(highlighted && {
          borderColor: 'success.main',
          borderWidth: 2,
        })
      }}
    >
      <CardContent sx={{ pb: '12px !important' }}>
        {/* Top: Avatar + Name + Status */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
          <Avatar sx={{ width: 40, height: 40, bgcolor: highlighted ? 'success.main' : 'primary.main', fontSize: 16, fontWeight: 700 }}>
            {getInitials(c.name)}
          </Avatar>
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography variant="subtitle2" fontWeight={700} noWrap>{c.name}</Typography>
            <Typography variant="caption" color="text.secondary" noWrap>{c.email}</Typography>
          </Box>
          <StatusChip status={c.status} />
        </Box>

        {/* Job + Round */}
        <Stack spacing={0.5} sx={{ mb: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <WorkIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
            <Typography variant="body2" noWrap>
              {c.jobOpening?.title || '—'} <Typography component="span" variant="caption" color="text.secondary">(JOB-{c.jobOpening?.jobId})</Typography>
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <PersonIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
            <Typography variant="body2">{getRoundName(c)}</Typography>
          </Box>
        </Stack>

        {/* Schedule info */}
        {sched?.date && (
          <Alert severity="success" variant="outlined" sx={{ py: 0.5, px: 1.5, mb: 1.5, '& .MuiAlert-icon': { py: 0.5 } }}>
            <Box>
              <Typography variant="caption" fontWeight={600} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <EventIcon sx={{ fontSize: 13 }} />
                {new Date(sched.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                {sched.time && (
                  <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.3, ml: 0.5 }}>
                    <AccessTimeIcon sx={{ fontSize: 13 }} /> {sched.time}
                  </Box>
                )}
              </Typography>
              {sched.notes && (
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.3 }}>{sched.notes}</Typography>
              )}
            </Box>
          </Alert>
        )}

        {/* Meeting link */}
        {hasMeeting && (
          <Button
            fullWidth variant="contained" color="success" size="small"
            startIcon={<VideocamIcon />}
            href={sched.meetingLink}
            target="_blank" rel="noopener noreferrer"
            sx={{ mb: 1, fontWeight: 600 }}
          >
            Join Video Call
          </Button>
        )}

        <Divider sx={{ my: 1 }} />

        {/* Actions */}
        <Stack direction="row" spacing={1}>
          <Button size="small" variant="outlined" onClick={onView} sx={{ flex: 1 }}>
            View Details
          </Button>
          {c.resumeLink && (
            <Button size="small" variant="outlined" color="secondary"
              href={formatResumeUrl(c.resumeLink)} target="_blank" rel="noopener noreferrer"
              startIcon={<DescriptionIcon sx={{ fontSize: 14 }} />}
            >
              Resume
            </Button>
          )}
          {!CLOSED_STATUSES.includes(c.status) && (
            <Button size="small" variant="contained" onClick={onFeedback} startIcon={<FeedbackIcon sx={{ fontSize: 14 }} />}>
              Feedback
            </Button>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
