import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Chip,
  Paper,
  Button,
  TextField,
  MenuItem,
} from '@mui/material';
import { HelpService } from '../../API/HR Services/Help.service';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
const helpService = new HelpService();

function HelpList() {
  const [queries, setQueries] = useState([]);
  const navigate = useNavigate();
  const [querySubject, setQuerySubject] = useState('');
  const [queryDescription, setQueryDescription] = useState('');
  const [severity, setSeverity] = useState('');
  const [proof, setProof] = useState(null);
  const fetchData = async () => {
    const res = await helpService.getHelpList(); // wrapper we added
    console.log('Help List:', res);
    setQueries(res.data || []);
  };

  useEffect(() => {
    fetchData();
  }, []);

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
      console.log('Submit Response:', res);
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
    <Box sx={{ p: 3 }}>
      {/* =======================  SUBMIT HELP QUERY  ======================= */}
      <Paper
        elevation={3}
        sx={{
          p: 3,
          maxWidth: 900,
          mx: 'auto',
          mb: 5,
          borderRadius: 3,
        }}
      >
        <Typography variant="h4" fontWeight="bold" mb={3}>
          Submit Help Query
        </Typography>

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
          minRows={4}
          label="Query Description"
          value={queryDescription}
          onChange={(e) => setQueryDescription(e.target.value)}
          sx={{ mb: 3 }}
        />

        {/* Select Severity */}
        <TextField
          select
          fullWidth
          label="Severity Level"
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
          sx={{ mb: 3 }}
        >
          <MenuItem value="Low">Low</MenuItem>
          <MenuItem value="Medium">Medium</MenuItem>
          <MenuItem value="High">High</MenuItem>
        </TextField>

        {/* Upload Proof */}
        <Button
          variant="outlined"
          component="label"
          fullWidth
          sx={{
            mb: 2,
            height: 45,
            borderRadius: 2,
          }}
        >
          Upload Proof (Optional)
          <input
            type="file"
            hidden
            onChange={(e) => setProof(e.target.files[0])}
          />
        </Button>

        {proof && (
          <Typography sx={{ fontSize: 14, color: '#444', mb: 2 }}>
            📎 Attached: {proof.name}
          </Typography>
        )}

        {/* Submit Button */}
        <Button
          variant="contained"
          fullWidth
          sx={{
            height: 45,
            borderRadius: 2,
            fontSize: 16,
            fontWeight: 'bold',
          }}
          onClick={handleSubmit}
        >
          Submit Query
        </Button>
      </Paper>

      {/* =======================  TICKET LIST SECTION  ======================= */}
      <Typography variant="h4" fontWeight="bold" mb={2} sx={{ ml: 1 }}>
        Help Desk Tickets
      </Typography>

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          maxWidth: 1000,
          mx: 'auto',
        }}
      >
        {queries.map((q) => (
          <Paper
            key={q._id}
            onClick={() => navigate(`/help/${q._id}`)}
            elevation={2}
            sx={{
              p: 2.5,
              borderRadius: 3,
              cursor: 'pointer',
              transition: '0.2s',
              '&:hover': {
                boxShadow: '0px 4px 14px rgba(0,0,0,0.15)',
                transform: 'scale(1.01)',
              },
            }}
          >
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
            >
              <Typography variant="h6" fontWeight="600">
                {q.querySubject}
              </Typography>

              {/* Status Badge */}
              <Chip
                label={q.status}
                size="small"
                color={
                  q.status === 'Open'
                    ? 'primary'
                    : q.status === 'In Progress'
                      ? 'warning'
                      : q.status === 'Resolved'
                        ? 'success'
                        : 'error'
                }
                sx={{ fontWeight: 'bold' }}
              />
            </Box>

            <Typography
              sx={{
                mt: 1,
                color: '#555',
                fontSize: 15,
                maxHeight: 60,
                overflow: 'hidden',
              }}
            >
              {q.queryDescription}
            </Typography>

            {/* Footer Row */}
            <Typography sx={{ mt: 1.5, fontSize: 13, color: 'gray' }}>
              Created: {new Date(q.createdAt).toLocaleString()}
            </Typography>
          </Paper>
        ))}
      </Box>
    </Box>
  );
}

export default HelpList;
