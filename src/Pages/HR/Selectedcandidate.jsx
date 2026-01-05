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
  MenuItem,
  TextField,
  TableRow,
  Paper,
  Button,
} from '@mui/material';
import { RecruitmentService } from '../../API/HR Services/Interview.service';
import { EmployeService } from '../../API/HR Services/Employee.service';

const recruitmentService = new RecruitmentService();
const employeeService = new EmployeService();

function Selectedcandidate() {
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState('');

  // store temporary interviewer selection
  const [tempAssign, setTempAssign] = useState({});

  // Load Jobs
  const fetchJobs = async () => {
    try {
      const res = await recruitmentService.getcndidate();
      setJobs(res?.data || []);
    } catch (err) {
      console.error('Failed jobs:', err);
    }
  };

  // Load Employees
  const fetchEmployees = async (isLeave = false) => {
    try {
      const res = await employeeService.getEmploye();
      console.log('✅ Employees fetched:', res);

      const data = res?.data;
      const list = Array.isArray(data) ? data : Array.isArray(res) ? res : [];

      if (isLeave) setLeaveEmployees(list);
      else setEmployees(list);
    } catch (err) {
      console.error('❌ Error fetching employees:', err);
      if (isLeave) setLeaveEmployees([]);
      else setEmployees([]);
    }
  };

  // Load Candidates for selected job
  const fetchCandidates = async (jobId) => {
    if (!jobId) return setCandidates([]);

    try {
      setLoading(true);
      const res = await recruitmentService.getCandidates(jobId);
      console.log('✅ Candidates fetched:', res);
      const formatted = (res?.data || []).map((c) => ({
        id: c._id,
        name: c.name,
        email: c.email,
        phone: c.phone,
        status: c.status,
        resumeLink: c.resumeLink,
        rounds: c.interviewLogs || [],
        interviewerId: c.currentAssignedInterviewer || '',
      }));

      setCandidates(formatted);
    } catch (err) {
      console.error('Failed candidates:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle manual SAVE click
  const handleAssignInterviewer = async (candidateId, interviewerId) => {
    try {
      await recruitmentService.interviewerAssign(candidateId, interviewerId);
      console.log('✔ Interviewer Assigned Successfully!');

      fetchCandidates(selectedJobId);
    } catch (err) {
      console.error('❌ Error assigning interviewer:', err);
    }
  };

  useEffect(() => {
    fetchJobs();
    fetchEmployees();
  }, []);

  useEffect(() => {
    fetchCandidates(selectedJobId);
  }, [selectedJobId]);

  const maxRounds = Math.max(...candidates.map((c) => c.rounds.length), 0);

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto', mt: -4, mr: -4, ml: -4 }}>
      <Typography variant="h4" fontWeight="Bold" mb={2}>
        Selected Candidates
      </Typography>

      {/* Job Dropdown */}
      <TextField
        select
        fullWidth
        label="Select Job Role"
        value={selectedJobId}
        onChange={(e) => setSelectedJobId(e.target.value)}
        sx={{ mb: 3, maxWidth: 300 }}
      >
        <MenuItem value="">Select Job</MenuItem>
        {jobs.map((job) => (
          <MenuItem key={job._id} value={job._id}>
            {job.roleName}
          </MenuItem>
        ))}
      </TextField>

      {loading ? (
        <CircularProgress />
      ) : candidates.length === 0 ? (
        <Typography>No candidates found.</Typography>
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
                  <strong>Resume</strong>
                </TableCell>
                <TableCell>
                  <strong>Assign Interviewer</strong>
                </TableCell>
                {Array.from({ length: maxRounds }).map((_, i) => (
                  <TableCell key={i}>
                    <strong>Round {i + 1}</strong>
                  </TableCell>
                ))}
                <TableCell>
                  <strong>Job Status</strong>
                </TableCell>{' '}
                {/* NEW COLUMN */}
              </TableRow>
            </TableHead>

            <TableBody>
              {candidates.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{row.name}</TableCell>
                  <TableCell>{row.email}</TableCell>
                  <TableCell>{row.phone}</TableCell>

                  <TableCell>
                    <a href={row.resumeLink} target="_blank">
                      View
                    </a>
                  </TableCell>

                  {/* Assign Interviewer */}
                  <TableCell>
                    <TextField
                      select
                      size="small"
                      value={tempAssign[row.id] ?? row.interviewerId ?? ''}
                      onChange={(e) =>
                        setTempAssign({
                          ...tempAssign,
                          [row.id]: e.target.value,
                        })
                      }
                      sx={{ width: 160 }}
                    >
                      <MenuItem value="">Select</MenuItem>
                      {employees.map((emp) => (
                        <MenuItem key={emp._id} value={emp._id}>
                          {emp.name}
                        </MenuItem>
                      ))}
                    </TextField>

                    <Button
                      variant="contained"
                      size="small"
                      sx={{ mt: 1 }}
                      disabled={!tempAssign[row.id]}
                      onClick={() =>
                        handleAssignInterviewer(row.id, tempAssign[row.id])
                      }
                    >
                      Save
                    </Button>
                  </TableCell>

                  {/* Rounds */}
                  {Array.from({ length: maxRounds }).map((_, i) => {
                    const round = row.rounds[i];
                    return (
                      <TableCell key={i}>
                        {round ? (
                          <>
                            <strong>{round.roundName}</strong>
                            <br />
                            Decision: {round.decision}
                            <br />
                            Feedback: {round.feedback}
                            <br />
                            {new Date(round.date).toLocaleString()}
                          </>
                        ) : (
                          '—'
                        )}
                      </TableCell>
                    );
                  })}

                  {/* ⭐ NEW: JOB STATUS COLUMN (Correct UI) */}
                  <TableCell>
                    {row.status === 'Applied' && (
                      <span style={{ color: 'blue', fontWeight: 'bold' }}>
                        Applied
                      </span>
                    )}
                    {row.status === 'Shortlisted' && (
                      <span style={{ color: 'green', fontWeight: 'bold' }}>
                        Shortlisted
                      </span>
                    )}
                    {row.status === 'Rejected' && (
                      <span style={{ color: 'red', fontWeight: 'bold' }}>
                        Rejected
                      </span>
                    )}
                    {row.status === 'Hired' && (
                      <span style={{ color: 'purple', fontWeight: 'bold' }}>
                        Hired
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}

export default Selectedcandidate;
