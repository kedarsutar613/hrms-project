import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Tabs, Tab, Table, TableHead, TableRow, TableCell,
  TableBody, TableContainer, Paper, CircularProgress, TextField, InputAdornment
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { RecruitmentService } from '../../../API/HR Services/Recruitment.service';
import StatusChip from '../../../Components/Recruitment/StatusChip';

const service = new RecruitmentService();

export default function SelectedCandidates() {
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('');
  const [search, setSearch] = useState('');

  const fetchCandidates = async () => {
    setLoading(true);
    try {
      const params = {};
      if (tab) params.status = tab;
      const res = await service.getSelectedCandidates(params);
      setCandidates(res?.data || []);
    } catch {
      toast.error('Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCandidates(); }, [tab]);

  const filtered = search
    ? candidates.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.email.toLowerCase().includes(search.toLowerCase()) ||
        c.jobOpening?.title?.toLowerCase().includes(search.toLowerCase())
      )
    : candidates;

  return (
    <Box sx={{ p: 3 }}>
      <ToastContainer position="top-right" autoClose={2000} />
      <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>Selected Candidates</Typography>

      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <TextField
          size="small" placeholder="Search name, email or job..."
          value={search} onChange={e => setSearch(e.target.value)}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
          sx={{ minWidth: 260 }}
        />
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab label="All Active" value="" />
          <Tab label="Shortlisted" value="Shortlisted" />
          <Tab label="Interview" value="Interview" />
          <Tab label="Offered" value="Offered" />
          <Tab label="Hired" value="Hired" />
        </Tabs>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}><CircularProgress /></Box>
      ) : (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead sx={{ bgcolor: '#f5f5f5' }}>
              <TableRow>
                <TableCell><strong>Candidate</strong></TableCell>
                <TableCell><strong>Phone</strong></TableCell>
                <TableCell><strong>Job</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell><strong>Round</strong></TableCell>
                <TableCell><strong>Interviewers</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow><TableCell colSpan={6} align="center">No candidates found.</TableCell></TableRow>
              ) : (
                filtered.map(c => (
                  <TableRow key={c._id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/recruitment/candidates/${c._id}`)}>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>{c.name}</Typography>
                      <Typography variant="caption" color="text.secondary">{c.email}</Typography>
                    </TableCell>
                    <TableCell>{c.phone}</TableCell>
                    <TableCell>
                      <Typography variant="body2">{c.jobOpening?.title || '—'}</Typography>
                      <Typography variant="caption" color="text.secondary">JOB-{c.jobOpening?.jobId || '—'}</Typography>
                    </TableCell>
                    <TableCell><StatusChip status={c.status} /></TableCell>
                    <TableCell>{c.currentRoundOrder > 0 ? `Round ${c.currentRoundOrder}` : '—'}</TableCell>
                    <TableCell>
                      {c.currentAssignedInterviewers?.length > 0
                        ? c.currentAssignedInterviewers.map(i => `${i.firstName || ''} ${i.lastName || ''}`).join(', ')
                        : '—'}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
