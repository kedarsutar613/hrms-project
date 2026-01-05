import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Button,
  Paper,
} from '@mui/material';
import { HelpService } from '../../API/HR Services/Help.service';
import { toast } from 'react-toastify';

const helpService = new HelpService();

function HelpCreate() {
  const [querySubject, setQuerySubject] = useState('');
  const [queryDescription, setQueryDescription] = useState('');
  const [severity, setSeverity] = useState('');
  const [proof, setProof] = useState(null);

  const handleSubmit = async () => {
    if (!querySubject || !queryDescription || !severity) {
      toast.error('All fields except proof are required');
      return;
    }

    const formData = new FormData();
    formData.append('querySubject', querySubject);
    formData.append('queryDescription', queryDescription);
    formData.append('severity', severity);

    if (proof) formData.append('proof', proof);

    try {
      const res = await helpService.addHelpQuery(formData);
      toast.success(res.message || 'Help Query Submitted!');

      // Reset
      setQuerySubject('');
      setQueryDescription('');
      setSeverity('');
      setProof(null);
    } catch (err) {
      console.error('Submit error:', err);
      toast.error('Failed to submit help query');
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: 600 }}>
      <Typography variant="h4" mb={2}>
        Submit Help Query
      </Typography>

      <Paper sx={{ p: 3 }}>
        <TextField
          fullWidth
          label="Query Subject"
          value={querySubject}
          onChange={(e) => setQuerySubject(e.target.value)}
          sx={{ mb: 3 }}
        />

        <TextField
          fullWidth
          multiline
          minRows={3}
          label="Query Description"
          value={queryDescription}
          onChange={(e) => setQueryDescription(e.target.value)}
          sx={{ mb: 3 }}
        />

        <TextField
          select
          fullWidth
          label="Severity"
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
          sx={{ mb: 3 }}
        >
          <MenuItem value="Low">Low</MenuItem>
          <MenuItem value="Medium">Medium</MenuItem>
          <MenuItem value="High">High</MenuItem>
        </TextField>

        <Button variant="outlined" component="label" fullWidth sx={{ mb: 1 }}>
          Upload Proof (Optional)
          <input
            type="file"
            hidden
            onChange={(e) => setProof(e.target.files[0])}
          />
        </Button>

        {proof && <Typography>📎 File: {proof.name}</Typography>}

        <Button
          variant="contained"
          fullWidth
          sx={{ mt: 2 }}
          onClick={handleSubmit}
        >
          Submit Query
        </Button>
      </Paper>
    </Box>
  );
}

export default HelpCreate;
