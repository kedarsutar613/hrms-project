import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  Button,
  Stack,
  MenuItem,
  TextField,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { RecruitmentService } from '../../API/HR Services/Interview.service';
import { toast, ToastContainer } from 'react-toastify';

const recruitmentService = new RecruitmentService();

function Candidatelist() {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  // 🔥 Fetch ALL JOBS for dropdown
  const fetchJobs = async () => {
    try {
      const response = await recruitmentService.getcndidate();
      console.log('Jobs Response:', response);
      const data = response?.data || [];
      setJobs(data);
    } catch (error) {
      console.error('❌ Failed to load jobs:', error);
    }
  };

  // 🔥 Fetch CANDIDATES for selected job
  const fetchCandidates = async (jobId) => {
    if (!jobId) return;

    try {
      setLoading(true);

      const response = await recruitmentService.getCandidates(jobId);
      console.log('Candidates Response:', response);
      const data = response?.data || [];

      const formatted = data
        .filter(
          (item) => item.status !== 'Shortlisted' && item.status !== 'Rejected'
        )
        .map((item, index) => ({
          id: item._id || index,
          candidateId: item._id,
          name: item.name,
          email: item.email,
          phone: item.phone,
          status: item.status,
          resumeLink: item.resumeLink,
        }));

      setRows(formatted);
    } catch (error) {
      console.error('❌ Failed to load candidates:', error);
    } finally {
      setLoading(false);
    }
  };

  // FIRST LOAD → get all jobs
  useEffect(() => {
    fetchJobs();
  }, []);

  // When jobId changes → load candidates
  useEffect(() => {
    fetchCandidates(selectedJobId);
  }, [selectedJobId]);

  // ACTION API CALL
  const handleAction = async (candidateId, actionType) => {
    try {
      await recruitmentService.screenCandidate(candidateId, actionType);
      toast.success(`Candidate ${actionType}ed successfully`);
      fetchCandidates(selectedJobId);
    } catch (error) {
      console.error(`❌ Failed to ${actionType} candidate:`, error);
      toast.error(`Failed to ${actionType}`);
    }
  };

  // DATAGRID COLUMNS
  const columns = [
    { field: 'name', headerName: 'Name', width: 180 },
    { field: 'email', headerName: 'Email', width: 220 },
    { field: 'phone', headerName: 'Phone', width: 150 },
    { field: 'status', headerName: 'Status', width: 150 },

    {
      field: 'resumeLink',
      headerName: 'Resume',
      width: 120,
      renderCell: (params) => {
        if (!params.value) return '-';

        const BASE_URL = 'https://backend.revo.co.in'; // 🔴 change if needed

        // remove "public/" from path
        const filePath = params.value.replace('public/', '');

        const fileUrl = `${BASE_URL}/${filePath}`;

        return (
          <a href={fileUrl} target="_blank" rel="noreferrer">
            View
          </a>
        );
      },
    },

    {
      field: 'action',
      headerName: 'Actions',
      width: 250,
      renderCell: (params) => (
        <Stack direction="row" spacing={1}>
          <Button
            variant="contained"
            color="success"
            size="small"
            onClick={() => handleAction(params.row.candidateId, 'Accept')}
          >
            Accept
          </Button>

          <Button
            variant="contained"
            color="error"
            size="small"
            onClick={() => handleAction(params.row.candidateId, 'Reject')}
          >
            Reject
          </Button>
        </Stack>
      ),
    },
  ];

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto', mt: -4, mr: -4, ml: -4 }}>
      <Typography variant="h4" fontWeight="Bold">
        Candidate List
      </Typography>

      {/* 🔽 DROPDOWN TO SELECT JOB */}
      <TextField
        fullWidth
        select
        label="Select Job Role"
        value={selectedJobId}
        onChange={(e) => setSelectedJobId(e.target.value)}
        sx={{ mb: 2, mt: 2, maxWidth: 200 }}
      >
        {jobs.map((job) => (
          <MenuItem key={job._id} value={job._id}>
            {job.roleName}
          </MenuItem>
        ))}
      </TextField>

      {/* TABLE */}
      {loading ? (
        <Box display="flex" justifyContent="center" mt={5}>
          <CircularProgress />
        </Box>
      ) : (
        <DataGrid
          rows={rows}
          columns={columns}
          autoHeight
          pageSizeOptions={[5, 10, 20]}
          disableRowSelectionOnClick
        />
      )}

      <ToastContainer position="top-right" autoClose={3000} />
    </Box>
  );
}

export default Candidatelist;
