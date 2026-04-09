import React, { useState, useEffect } from 'react';
import {
  Box, Typography, TextField, Button, Grid, MenuItem, Paper,
  IconButton, Stack, FormControlLabel, Checkbox, Autocomplete, Chip, Divider
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate, useParams } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { RecruitmentService } from '../../../API/HR Services/Recruitment.service';
import { DepartmentService } from '../../../API/HR Services/Department.service';
import { DesignationService } from '../../../API/HR Services/Designation.service';
import { EmployeService } from '../../../API/HR Services/Employee.service';

const recruitmentService = new RecruitmentService();
const departmentService = new DepartmentService();
const designationService = new DesignationService();
const employeeService = new EmployeService();

const emptyRound = { roundName: '', order: 1, isFinal: false, interviewers: [] };

export default function CreateJob() {
  const navigate = useNavigate();
  const { jobId } = useParams();
  const isEdit = !!jobId;

  const [form, setForm] = useState({
    title: '', department: '', designation: '', location: '',
    employmentType: 'Full-Time', experience: '', salaryRange: '',
    description: '', requirements: '', vacancies: 1,
    closeDate: '', status: 'Active'
  });

  const [rounds, setRounds] = useState([{ ...emptyRound }]);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchDepartments();
    fetchEmployees();
    if (isEdit) fetchJob();
  }, [jobId]);

  useEffect(() => {
    if (form.department) fetchDesignations(form.department);
  }, [form.department]);

  const fetchJob = async () => {
    try {
      const res = await recruitmentService.getJobById(jobId);
      const job = res?.data;
      if (!job) return;
      setForm({
        title: job.title || '',
        department: job.department?._id || job.department || '',
        designation: job.designation?._id || job.designation || '',
        location: job.location || '',
        employmentType: job.employmentType || 'Full-Time',
        experience: job.experience || '',
        salaryRange: job.salaryRange || '',
        description: job.description || '',
        requirements: job.requirements || '',
        vacancies: job.vacancies || 1,
        closeDate: job.closeDate ? job.closeDate.split('T')[0] : '',
        status: job.status || 'Active'
      });
      if (job.rounds?.length) {
        setRounds(job.rounds.map(r => ({
          ...r,
          interviewers: r.interviewers?.map(i => i._id || i) || []
        })));
      }
    } catch {
      toast.error('Failed to load job');
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await departmentService.getDepartments();
      const data = res?.data;
      setDepartments(Array.isArray(data) ? data : data ? [data] : []);
    } catch (err) {
      console.error('Failed to fetch departments:', err);
      setDepartments([]);
    }
  };

  const fetchDesignations = async (deptId) => {
    try {
      const res = await designationService.getDesignationsByDepartment(deptId);
      const data = res?.data;
      setDesignations(Array.isArray(data) ? data : data ? [data] : []);
    } catch (err) {
      console.error('Failed to fetch designations:', err);
      setDesignations([]);
    }
  };

  const fetchEmployees = async () => {
    try {
      const res = await employeeService.getEmploye();
      const data = res?.data;
      const list = Array.isArray(data) ? data : Array.isArray(res) ? res : [];
      setEmployees(list);
    } catch (err) {
      console.error('Failed to fetch employees:', err);
      setEmployees([]);
    }
  };

  const handleChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleRoundChange = (index, field, value) => {
    setRounds(prev => prev.map((r, i) => i === index ? { ...r, [field]: value } : r));
  };

  const addRound = () => {
    setRounds(prev => [...prev, { ...emptyRound, order: prev.length + 1 }]);
  };

  const removeRound = (index) => {
    setRounds(prev => prev.filter((_, i) => i !== index).map((r, i) => ({ ...r, order: i + 1 })));
  };

  const handleSubmit = async () => {
    if (!form.title || !form.closeDate) {
      toast.error('Title and close date are required');
      return;
    }

    const payload = { ...form, rounds };
    setSaving(true);

    try {
      if (isEdit) {
        await recruitmentService.updateJob(jobId, payload);
        toast.success('Job updated');
      } else {
        await recruitmentService.createJob(payload);
        toast.success('Job created');
      }
      setTimeout(() => navigate('/recruitment/jobs'), 800);
    } catch (err) {
      toast.error(err.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <ToastContainer position="top-right" autoClose={2000} />

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <IconButton onClick={() => navigate('/recruitment/jobs')}><ArrowBackIcon /></IconButton>
        <Typography variant="h5" fontWeight={700}>
          {isEdit ? 'Edit Job' : 'Create New Job'}
        </Typography>
      </Box>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>Job Details</Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Job Title *" value={form.title} onChange={e => handleChange('title', e.target.value)} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth select label="Department" value={form.department} onChange={e => handleChange('department', e.target.value)}>
              <MenuItem value="">None</MenuItem>
              {departments.map(d => <MenuItem key={d._id} value={d._id}>{d.name}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth select label="Designation" value={form.designation} onChange={e => handleChange('designation', e.target.value)}>
              <MenuItem value="">None</MenuItem>
              {designations.map(d => <MenuItem key={d._id} value={d._id}>{d.name}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Location" value={form.location} onChange={e => handleChange('location', e.target.value)} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth select label="Employment Type" value={form.employmentType} onChange={e => handleChange('employmentType', e.target.value)}>
              {['Full-Time', 'Part-Time', 'Contract', 'Internship'].map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth label="Experience" placeholder="e.g. 2-4 years" value={form.experience} onChange={e => handleChange('experience', e.target.value)} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth label="Salary Range" placeholder="e.g. 5-8 LPA" value={form.salaryRange} onChange={e => handleChange('salaryRange', e.target.value)} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth label="Vacancies" type="number" value={form.vacancies} onChange={e => handleChange('vacancies', Number(e.target.value))} inputProps={{ min: 1 }} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth label="Close Date *" type="date" value={form.closeDate} onChange={e => handleChange('closeDate', e.target.value)} InputLabelProps={{ shrink: true }} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth select label="Status" value={form.status} onChange={e => handleChange('status', e.target.value)}>
              {['Draft', 'Active', 'Closed', 'On-Hold'].map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>Job Description</Typography>
            <ReactQuill theme="snow" value={form.description} onChange={v => handleChange('description', v)} style={{ minHeight: 150 }} />
          </Grid>
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>Requirements</Typography>
            <ReactQuill theme="snow" value={form.requirements} onChange={v => handleChange('requirements', v)} style={{ minHeight: 150 }} />
          </Grid>
        </Grid>
      </Paper>

      {/* Interview Rounds */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" fontWeight={600}>Interview Rounds</Typography>
          <Button startIcon={<AddIcon />} size="small" onClick={addRound}>Add Round</Button>
        </Box>

        <Stack spacing={2}>
          {rounds.map((round, idx) => (
            <Paper key={idx} variant="outlined" sx={{ p: 2 }}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={1}>
                  <Typography variant="body2" fontWeight={600} textAlign="center">#{round.order}</Typography>
                </Grid>
                <Grid item xs={12} sm={3}>
                  <TextField fullWidth size="small" label="Round Name" value={round.roundName} onChange={e => handleRoundChange(idx, 'roundName', e.target.value)} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Autocomplete
                    multiple
                    options={employees}
                    getOptionLabel={opt => `${opt.firstName || ''} ${opt.lastName || ''}`}
                    value={employees.filter(e => round.interviewers.includes(e._id))}
                    onChange={(_, v) => handleRoundChange(idx, 'interviewers', v.map(x => x._id))}
                    isOptionEqualToValue={(o, v) => o._id === v._id}
                    renderTags={(val, getTagProps) => val.map((opt, i) => (
                      <Chip variant="outlined" label={`${opt.firstName} ${opt.lastName || ''}`} {...getTagProps({ index: i })} key={opt._id} size="small" />
                    ))}
                    renderInput={params => <TextField {...params} size="small" label="Panel Interviewers" />}
                  />
                </Grid>
                <Grid item xs={6} sm={2}>
                  <FormControlLabel
                    control={<Checkbox checked={round.isFinal} onChange={e => handleRoundChange(idx, 'isFinal', e.target.checked)} />}
                    label="Final"
                  />
                </Grid>
                <Grid item xs={6} sm={2} sx={{ textAlign: 'right' }}>
                  {rounds.length > 1 && (
                    <IconButton color="error" onClick={() => removeRound(idx)}><DeleteIcon /></IconButton>
                  )}
                </Grid>
              </Grid>
            </Paper>
          ))}
        </Stack>
      </Paper>

      <Box sx={{ display: 'flex', gap: 2 }}>
        <Button variant="outlined" onClick={() => navigate('/recruitment/jobs')}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit} disabled={saving}>
          {saving ? 'Saving...' : isEdit ? 'Update Job' : 'Create Job'}
        </Button>
      </Box>
    </Box>
  );
}
