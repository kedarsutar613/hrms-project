import React, { useEffect, useState } from 'react';
import {
  Box, Typography, CircularProgress, Table, TableHead, TableRow, TableCell,
  TableBody, TableContainer, Paper, Button, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, MenuItem, Rating, Tabs, Tab, Chip, Stack
} from '@mui/material';
import { RecruitmentService } from '../../API/HR Services/Recruitment.service';
import StatusChip from '../../Components/Recruitment/StatusChip';
import InterviewTimeline from '../../Components/Recruitment/InterviewTimeline';

const service = new RecruitmentService();

export default function MyInterviews() {
  const [tab, setTab] = useState('candidates');
  const [candidates, setCandidates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Feedback dialog
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [feedback, setFeedback] = useState({ decision: '', feedback: '', rating: 3 });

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
    } finally {
      setLoading(false);
    }
  };

  const openFeedback = (candidate) => {
    setSelectedCandidate(candidate);
    setFeedback({ decision: '', feedback: '', rating: 3 });
    setFeedbackOpen(true);
  };

  const handleSubmitFeedback = async () => {
    try {
      await service.submitFeedback(selectedCandidate._id, feedback);
      setFeedbackOpen(false);
      fetchData();
    } catch (err) {
      console.error('Feedback error:', err);
    }
  };

  const openDetail = (candidate) => {
    setDetailCandidate(candidate);
    setDetailOpen(true);
  };

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>;
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>My Interviews</Typography>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab label={`Assigned Candidates (${candidates.length})`} value="candidates" />
        <Tab label={`My Jobs (${jobs.length})`} value="jobs" />
      </Tabs>

      {/* Candidates Tab */}
      {tab === 'candidates' && (
        candidates.length === 0 ? (
          <Typography color="text.secondary">No interview assignments at this time.</Typography>
        ) : (
          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                <TableRow>
                  <TableCell><strong>Candidate</strong></TableCell>
                  <TableCell><strong>Job</strong></TableCell>
                  <TableCell><strong>Round</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell><strong>Resume</strong></TableCell>
                  <TableCell><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {candidates.map(c => (
                  <TableRow key={c._id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>{c.name}</Typography>
                      <Typography variant="caption" color="text.secondary">{c.email} • {c.phone}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{c.jobOpening?.title || '—'}</Typography>
                      <Typography variant="caption" color="text.secondary">JOB-{c.jobOpening?.jobId || '—'}</Typography>
                    </TableCell>
                    <TableCell>
                      Round {c.currentRoundOrder}
                      {c.jobOpening?.rounds && (
                        <Typography variant="caption" display="block" color="text.secondary">
                          {c.jobOpening.rounds.find(r => r.order === c.currentRoundOrder)?.roundName || ''}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell><StatusChip status={c.status} /></TableCell>
                    <TableCell>
                      {c.resumeLink ? (
                        <Button size="small" href={c.resumeLink} target="_blank" rel="noopener noreferrer">
                          Resume
                        </Button>
                      ) : '—'}
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={0.5}>
                        <Button size="small" onClick={() => openDetail(c)}>View</Button>
                        <Button size="small" variant="contained" onClick={() => openFeedback(c)}>
                          Submit Feedback
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )
      )}

      {/* Jobs Tab */}
      {tab === 'jobs' && (
        jobs.length === 0 ? (
          <Typography color="text.secondary">No jobs assigned to you as interviewer.</Typography>
        ) : (
          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                <TableRow>
                  <TableCell><strong>Job ID</strong></TableCell>
                  <TableCell><strong>Title</strong></TableCell>
                  <TableCell><strong>Department</strong></TableCell>
                  <TableCell><strong>Location</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell><strong>My Rounds</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {jobs.map(j => {
                  let userId = null;
                  try { userId = JSON.parse(localStorage.getItem('user'))?.userId; } catch {}
                  const myRounds = j.rounds?.filter(r => r.interviewers?.some(i => (i._id || i) === userId)) || [];

                  return (
                    <TableRow key={j._id} hover>
                      <TableCell>JOB-{j.jobId}</TableCell>
                      <TableCell><Typography variant="body2" fontWeight={600}>{j.title}</Typography></TableCell>
                      <TableCell>{j.department?.name || '—'}</TableCell>
                      <TableCell>{j.location || '—'}</TableCell>
                      <TableCell><StatusChip status={j.status} /></TableCell>
                      <TableCell>
                        {myRounds.length > 0
                          ? myRounds.map(r => r.roundName).join(', ')
                          : 'All rounds'}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )
      )}

      {/* Feedback Dialog */}
      <Dialog open={feedbackOpen} onClose={() => setFeedbackOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Submit Interview Feedback</DialogTitle>
        <DialogContent>
          {selectedCandidate && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Candidate: <strong>{selectedCandidate.name}</strong> — Round {selectedCandidate.currentRoundOrder}
            </Typography>
          )}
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
          <TextField fullWidth label="Feedback / Notes" multiline minRows={3} value={feedback.feedback}
            onChange={e => setFeedback(prev => ({ ...prev, feedback: e.target.value }))} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFeedbackOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmitFeedback} disabled={!feedback.decision}>Submit</Button>
        </DialogActions>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Candidate Details</DialogTitle>
        <DialogContent>
          {detailCandidate && (
            <Box>
              <Typography variant="body1" fontWeight={600}>{detailCandidate.name}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {detailCandidate.email} • {detailCandidate.phone}
              </Typography>
              <Typography variant="body2"><strong>Job:</strong> {detailCandidate.jobOpening?.title}</Typography>
              <Typography variant="body2"><strong>Current Round:</strong> {detailCandidate.currentRoundOrder}</Typography>
              <Typography variant="body2" sx={{ mb: 2 }}><strong>Status:</strong> {detailCandidate.status}</Typography>

              {detailCandidate.resumeLink && (
                <Button variant="outlined" size="small" href={detailCandidate.resumeLink} target="_blank" rel="noopener noreferrer" sx={{ mb: 2 }}>
                  View Resume
                </Button>
              )}

              <Typography variant="subtitle2" fontWeight={600} sx={{ mt: 1, mb: 1 }}>Interview History</Typography>
              <InterviewTimeline logs={detailCandidate.interviewLogs || []} />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
