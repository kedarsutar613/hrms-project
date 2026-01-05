import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  MenuItem,
} from '@mui/material';
import { useParams } from 'react-router-dom';
import { HelpService } from '../../API/HR Services/Help.service';
import { toast, ToastContainer } from 'react-toastify';

const helpService = new HelpService();

function HelpDetails() {
  const { id } = useParams();

  const [query, setQuery] = useState(null);
  const [message, setMessage] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [newStatus, setNewStatus] = useState('');

  const cleanUrl = (url) => {
    if (!url) return null;

    // REMOVE ONLY the `/public` segment — keep domain
    return url.replace('/public', '');
  };

  // Fetch Query Details
  const fetchDetails = async () => {
    try {
      const res = await helpService.getQueryDetails(id);
      setQuery(res.data);
    } catch (err) {
      console.error('Error loading query:', err);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, []);

  const sendReply = async () => {
    const formData = new FormData();
    formData.append('message', message);

    if (newStatus) formData.append('newStatus', newStatus);
    if (attachment) formData.append('attachment', attachment);

    try {
      await helpService.replyToQuery(id, formData);

      toast.success('Reply sent successfully!');

      setMessage('');
      setAttachment(null);
      setNewStatus('');

      fetchDetails(); // Reload thread
    } catch (err) {
      console.error('Error sending reply:', err);
      toast.error('Failed to send reply');
    }
  };

  if (!query) return <Typography>Loading...</Typography>;

  return (
    <Box sx={{ p: 3, maxWidth: 900, mx: 'auto', mt: -3 }}>
      <Typography variant="h4" fontWeight="bold" mb={2}>
        {query.querySubject}
      </Typography>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography sx={{ fontSize: 16, mb: 1 }}>
          {query.queryDescription}
        </Typography>

        {/* Proof Image */}
        {cleanUrl(query.proof) && (
          <img
            src={cleanUrl(query.proof)}
            alt="Proof"
            width="250"
            style={{
              marginTop: 10,
              borderRadius: 6,
              cursor: 'pointer',
            }}
            onClick={() => window.open(cleanUrl(query.proof), '_blank')}
          />
        )}

        <Typography sx={{ mt: 2, fontWeight: 'bold' }}>
          Current Status: {query.status}
        </Typography>
      </Paper>

      <Typography variant="h5" fontWeight="bold" mb={1}>
        Conversation
      </Typography>

      <Paper sx={{ p: 2, maxHeight: 350, overflowY: 'auto', mb: 3 }}>
        {query.thread.length === 0 && <Typography>No messages yet.</Typography>}

        {query.thread.map((msg, index) => (
          <Box
            key={index}
            sx={{
              mb: 2,
              p: 1.5,
              borderRadius: 2,
              background: '#f7f7f7',
            }}
          >
            <Typography fontWeight="bold">{msg.senderRole}</Typography>

            <Typography>{msg.message}</Typography>

            {cleanUrl(query.proof) && (
              <img
                src={cleanUrl(query.proof)}
                alt="Proof"
                onClick={() => window.open(cleanUrl(query.proof), '_blank')}
                style={{
                  width: '250px',
                  marginTop: 10,
                  borderRadius: '6px',
                  cursor: 'pointer',
                  display: 'block',
                }}
              />
            )}

            <Typography sx={{ fontSize: 12, mt: 1, color: 'gray' }}>
              {new Date(msg.date).toLocaleString()}
            </Typography>
          </Box>
        ))}
      </Paper>

      <Paper sx={{ p: 3 }}>
        <TextField
          select
          fullWidth
          label="Update Status (Optional)"
          value={newStatus}
          onChange={(e) => setNewStatus(e.target.value)}
          sx={{ mb: 3 }}
        >
          <MenuItem value="">No Change</MenuItem>
          <MenuItem value="In Progress">In Progress</MenuItem>
          <MenuItem value="Resolved">Resolved</MenuItem>
          <MenuItem value="Closed">Closed</MenuItem>
        </TextField>

        <TextField
          fullWidth
          label="Your Reply"
          multiline
          minRows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          sx={{ mb: 2 }}
        />

        <Button variant="outlined" component="label">
          Upload Attachment
          <input
            type="file"
            hidden
            onChange={(e) => setAttachment(e.target.files[0])}
          />
        </Button>

        <Button variant="contained" sx={{ ml: 2 }} onClick={sendReply}>
          Send Reply
        </Button>
      </Paper>

      <ToastContainer />
    </Box>
  );
}

export default HelpDetails;
