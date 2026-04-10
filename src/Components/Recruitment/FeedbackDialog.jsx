import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, MenuItem, Rating, Box, Typography, Alert
} from '@mui/material';
import { getRoundName } from './utils';

export default function FeedbackDialog({ open, onClose, candidate, onSubmit }) {
  const [feedback, setFeedback] = useState({ decision: '', feedback: '', rating: 3 });

  const handleOpen = () => setFeedback({ decision: '', feedback: '', rating: 3 });

  const handleSubmit = () => {
    onSubmit(candidate._id, feedback);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" TransitionProps={{ onEnter: handleOpen }}>
      <DialogTitle sx={{ fontWeight: 700 }}>Submit Interview Feedback</DialogTitle>
      <DialogContent>
        {candidate && (
          <Alert severity="info" sx={{ mb: 2 }}>
            <strong>{candidate.name}</strong> — {getRoundName(candidate)}
            {candidate.jobOpening?.title && <> for <strong>{candidate.jobOpening.title}</strong></>}
          </Alert>
        )}
        <TextField fullWidth select label="Decision *" value={feedback.decision}
          onChange={e => setFeedback(prev => ({ ...prev, decision: e.target.value }))} sx={{ mb: 2 }}>
          <MenuItem value="Passed">Passed</MenuItem>
          <MenuItem value="Failed">Failed</MenuItem>
          <MenuItem value="On-Hold">On Hold</MenuItem>
        </TextField>
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" fontWeight={600} sx={{ mb: 0.5 }}>Rating</Typography>
          <Rating value={feedback.rating} onChange={(_, v) => setFeedback(prev => ({ ...prev, rating: v }))} size="large" />
        </Box>
        <TextField fullWidth label="Feedback / Notes" multiline minRows={3} value={feedback.feedback}
          onChange={e => setFeedback(prev => ({ ...prev, feedback: e.target.value }))}
          placeholder="Share your assessment of the candidate..." />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit} disabled={!feedback.decision}>Submit Feedback</Button>
      </DialogActions>
    </Dialog>
  );
}
