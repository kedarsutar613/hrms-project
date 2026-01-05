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

function AdminHelpList() {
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

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" mb={2}>
        Help Desk Tickets
      </Typography>

      <Paper sx={{ p: 2 }}>
        {queries.map((q) => (
          <Box
            key={q._id}
            sx={{
              mb: 2,
              p: 2,
              borderBottom: '1px solid #ddd',
              cursor: 'pointer',
            }}
            onClick={() => navigate(`/adminhelp/${q._id}`)}
          >
            <Typography variant="h6">{q.querySubject}</Typography>
            <Typography>{q.queryDescription}</Typography>

            <Chip
              label={q.status}
              color={
                q.status === 'Open'
                  ? 'primary'
                  : q.status === 'Resolved'
                    ? 'success'
                    : 'warning'
              }
              sx={{ mt: 1 }}
            />
          </Box>
        ))}
      </Paper>
    </Box>
  );
}

export default AdminHelpList;
