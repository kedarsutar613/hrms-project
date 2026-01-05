import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
} from '@mui/material';

import { InterviewService } from '../../API/Employee/Interview.service';

const interviewService = new InterviewService();

function Interview() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(false);

  // POPUP STATES
  const [open, setOpen] = useState(false);
  const [candidateId, setCandidateId] = useState('');
  const [decision, setDecision] = useState('');
  const [feedback, setFeedback] = useState('');

  // ---------------------- LOAD ASSIGNED INTERVIEWS ----------------------
  const fetchAssignments = async () => {
    try {
      setLoading(true);

      const res = await interviewService.getMyAssignments();
      console.log('📌 My Assignments Response:', res);

      setAssignments(res?.data || []);
    } catch (err) {
      console.error('❌ Failed to load assignments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  const handleStart = (id) => {
    setCandidateId(id);
    setDecision('');
    setFeedback('');
    setOpen(true);
  };

  const handleSave = async () => {
    try {
      await interviewService.submitInterviewResult(
        candidateId,
        decision,
        feedback
      );

      setOpen(false);
      fetchAssignments();
    } catch (err) {
      console.error('❌ Error updating round:', err);
    }
  };

  return (
    <Box p={3}>
      <Typography variant="h4" mb={2} fontWeight="bold" mt={-4}>
        My Assigned Interviews
      </Typography>

      {loading ? (
        <CircularProgress />
      ) : assignments.length === 0 ? (
        <Typography>No interview assignments found.</Typography>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead sx={{ backgroundColor: '#f4f4f4' }}>
              <TableRow>
                <TableCell>
                  <strong>Name</strong>
                </TableCell>
                <TableCell>
                  <strong>Email</strong>
                </TableCell>
                <TableCell>
                  <strong>Phone</strong>
                </TableCell>
                <TableCell>
                  <strong>Job Role</strong>
                </TableCell>
                <TableCell>
                  <strong>Round</strong>
                </TableCell>
                <TableCell>
                  <strong>Status</strong>
                </TableCell>
                <TableCell>
                  <strong>Resume</strong>
                </TableCell>
                <TableCell>
                  <strong>Action</strong>
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {assignments.map((item) => (
                <TableRow key={item._id}>
                  <TableCell>{item.name}</TableCell>
                  <TableCell>{item.email}</TableCell>
                  <TableCell>{item.phone}</TableCell>
                  <TableCell>{item?.jobOpening?.roleName}</TableCell>
                  <TableCell>Round {item.currentRoundOrder}</TableCell>
                  <TableCell>{item.status}</TableCell>

                  <TableCell>
                    {item?.resumeLink ? (
                      <Typography
                        component="a"
                        href={item.resumeLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{
                          color: 'primary.main',
                          cursor: 'pointer',
                          fontWeight: 500,
                          textDecoration: 'underline',
                        }}
                      >
                        {item.name}
                      </Typography>
                    ) : (
                      item.name || '—'
                    )}
                  </TableCell>

                  <TableCell>
                    <Button
                      variant="contained"
                      size="small"
                      color="primary"
                      onClick={() => handleStart(item._id)}
                    >
                      Start
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* POPUP FOR DECISION + FEEDBACK */}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth>
        <DialogTitle>Submit Interview Result</DialogTitle>

        <DialogContent>
          <TextField
            select
            fullWidth
            label="Decision"
            sx={{ my: 2 }}
            value={decision}
            onChange={(e) => setDecision(e.target.value)}
          >
            <MenuItem value="Passed">Passed</MenuItem>
            <MenuItem value="Failed">Failed</MenuItem>
          </TextField>

          <TextField
            fullWidth
            label="Feedback"
            multiline
            minRows={3}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default Interview;
