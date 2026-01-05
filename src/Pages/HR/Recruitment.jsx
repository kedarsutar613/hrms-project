import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Grid,
  TextField,
  Checkbox,
  FormControlLabel,
  IconButton,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import DeleteIcon from '@mui/icons-material/Delete';
import { toast } from 'react-toastify';
import { RecruitmentService } from '../../API/HR Services/Interview.service';

const recruitmentService = new RecruitmentService();

function Recruitment() {
  // -------------------- STATE --------------------
  const [roleName, setRoleName] = useState('');
  const [salaryRange, setSalaryRange] = useState('');
  const [closeDate, setCloseDate] = useState('');
  const [jobs, setJobs] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(false);

  const [rounds, setRounds] = useState([
    { roundName: '', order: 1, isFinal: false },
  ]);

  // -------------------- ROUNDS --------------------
  const addRound = () => {
    setRounds([
      ...rounds,
      { roundName: '', order: rounds.length + 1, isFinal: false },
    ]);
  };

  const removeRound = (index) => {
    const updated = rounds.filter((_, i) => i !== index);
    setRounds(
      updated.map((r, i) => ({
        ...r,
        order: i + 1,
      }))
    );
  };

  const handleRoundChange = (index, key, value) => {
    const updated = [...rounds];
    updated[index][key] = value;
    setRounds(updated);
  };

  // -------------------- SUBMIT JOB --------------------
  const handleSubmit = async () => {
    if (!roleName || !salaryRange || !closeDate || rounds.length === 0) {
      toast.error('Please fill all required fields');
      return;
    }

    const payload = { roleName, salaryRange, closeDate, rounds };

    try {
      await recruitmentService.addJob(payload);
      toast.success('Job created successfully!');

      setRoleName('');
      setSalaryRange('');
      setCloseDate('');
      setRounds([{ roundName: '', order: 1, isFinal: false }]);

      fetchJobs();
    } catch (error) {
      console.error(error);
      toast.error('Failed to create job');
    }
  };

  // -------------------- FETCH JOBS --------------------
  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await recruitmentService.getcndidate();
      console.log('📌 Jobs API Response:', response);
      setJobs(response?.data || []);
    } catch (error) {
      console.error('❌ Failed to load jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // -------------------- FILTER --------------------
  const filteredJobs = jobs.filter((job) =>
    job.roleName?.toLowerCase().includes(searchText.toLowerCase())
  );

  // -------------------- GRID ROWS --------------------
  const rows = filteredJobs.map((job, index) => ({
    id: job._id || index,
    roleName: job.roleName || '—',
    salaryRange: job.salaryRange || '—',
    openDate: job.openDate || null,
    closeDate: job.closeDate || null,
    totalRounds: job.rounds?.length || 0,
    finalRound:
      job.rounds?.find((r) => r.isFinal)?.roundName || 'No Final Round',
    isActive: job.isActive,
  }));

  // -------------------- GRID COLUMNS --------------------
  const columns = [
    { field: 'roleName', headerName: 'Role Name', flex: 1.5 },
    { field: 'salaryRange', headerName: 'Salary Range', flex: 1 },

    {
      field: 'openDate',
      headerName: 'Open Date',
      flex: 1,
      renderCell: (params) => {
        const date = params.value;
        if (!date) return '';
        const formattedDate = new Date(date).toLocaleDateString('en-CA'); // 'en-CA' gives YYYY-MM-DD format
        return formattedDate;
      },
    },

    {
      field: 'closeDate',
      headerName: 'Close Date',
      flex: 1,
      renderCell: (params) => {
        const date = params.value;
        if (!date) return '';
        const formattedDate = new Date(date).toLocaleDateString('en-CA'); // 'en-CA' gives YYYY-MM-DD format
        return formattedDate;
      },
    },

    {
      field: 'totalRounds',
      headerName: 'Rounds',
      flex: 1,
    },

    {
      field: 'finalRound',
      headerName: 'Final Round',
      flex: 1.2,
    },

    {
      field: 'isActive',
      headerName: 'Status',
      flex: 1,
      valueFormatter: (params) => (params.value ? 'Active' : 'Closed'),
    },
  ];

  return (
    <Box sx={{ p: 3, maxWidth: 1300, mx: 'auto', mt: -3, mr: -4, ml: -4 }}>
      {/* ------------ JOB FORM ------------ */}
      <Typography variant="h4" sx={{ mb: 2, fontWeight: 'bold' }}>
        Recruitment - Add Job
      </Typography>

      <Paper elevation={3} sx={{ p: 3 }}>
        <Grid container spacing={3}>
          {/* ROLE NAME */}
          <Grid item xs={12} sm={4}>
            <label>Role Name</label>
            <TextField
              fullWidth
              value={roleName}
              onChange={(e) => setRoleName(e.target.value)}
              sx={{
                width: '230px',
                '& .MuiInputBase-root': { height: '40px' },
                '& .MuiOutlinedInput-input': { padding: '8px' },
                mt: 4,
                ml: -11,
              }}
            />
          </Grid>

          {/* SALARY RANGE */}
          <Grid item xs={12} sm={4}>
            <label>Salary Range</label>
            <TextField
              fullWidth
              value={salaryRange}
              onChange={(e) => setSalaryRange(e.target.value)}
              sx={{
                width: '230px',
                '& .MuiInputBase-root': { height: '40px' },
                '& .MuiOutlinedInput-input': { padding: '8px' },
                mt: 4,
                ml: -13,
              }}
            />
          </Grid>

          {/* CLOSE DATE */}
          <Grid item xs={12} sm={4}>
            <label>Close Date</label>
            <TextField
              fullWidth
              type="date"
              value={closeDate}
              onChange={(e) => setCloseDate(e.target.value)}
              sx={{
                width: '230px',
                '& .MuiInputBase-root': { height: '40px' },
                '& .MuiOutlinedInput-input': { padding: '8px' },
                mt: 4,
                ml: -10,
              }}
            />
          </Grid>

          {/* ROUNDS TITLE */}
          <Grid item xs={12}>
            <Typography variant="h6" sx={{ mt: 10, ml: -95 }}>
              Interview Rounds
            </Typography>
          </Grid>

          {/* ROUND INPUTS */}
          {rounds.map((round, index) => (
            <Grid
              container
              spacing={2}
              key={index}
              alignItems="center"
              sx={{ mb: 1, mt: -4 }}
            >
              <Grid item xs={12} sm={5}>
                <TextField
                  fullWidth
                  label={`Round ${round.order} Name`}
                  value={round.roundName}
                  onChange={(e) =>
                    handleRoundChange(index, 'roundName', e.target.value)
                  }
                  sx={{
                    width: '230px',
                    '& .MuiInputBase-root': { height: '40px' },
                    '& .MuiOutlinedInput-input': { padding: '8px' },
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={3}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={round.isFinal}
                      onChange={(e) =>
                        handleRoundChange(index, 'isFinal', e.target.checked)
                      }
                    />
                  }
                  label="Final Round"
                />
              </Grid>

              <Grid item xs={12} sm={2}>
                {rounds.length > 1 && (
                  <IconButton color="error" onClick={() => removeRound(index)}>
                    <DeleteIcon />
                  </IconButton>
                )}
              </Grid>
            </Grid>
          ))}

          {/* ADD ROUND */}
          <Grid item xs={12}>
            <Button
              variant="outlined"
              startIcon={<AddCircleIcon />}
              onClick={addRound}
              sx={{ mt: -2 }}
            >
              Add Round
            </Button>
          </Grid>

          {/* SUBMIT BUTTON */}
          <Grid item xs={12}>
            <Button variant="contained" onClick={handleSubmit} sx={{ ml: 45 }}>
              Create Job
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* ------------ JOB LIST ------------ */}
      <Box sx={{ mt: 2 }}>
        <Typography variant="h4" sx={{ mb: 2, fontWeight: 'bold' }}>
          Job List
        </Typography>

        <Paper sx={{ p: 2, mb: 2 }}>
          <TextField
            fullWidth
            size="small"
            label="Search by Role Name"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            sx={{ maxWidth: 250 }}
          />
        </Paper>

        <Paper sx={{ p: 2 }}>
          <Box sx={{ height: 520 }}>
            <DataGrid
              rows={rows}
              columns={columns}
              loading={loading}
              pageSizeOptions={[10, 25, 50]}
              initialState={{
                pagination: { paginationModel: { pageSize: 10, page: 0 } },
              }}
            />
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}

export default Recruitment;
