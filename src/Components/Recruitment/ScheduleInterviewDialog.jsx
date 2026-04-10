import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Grid, Autocomplete, Chip, Typography
} from '@mui/material';
import { EmployeService } from '../../API/HR Services/Employee.service';

const employeeService = new EmployeService();

export default function ScheduleInterviewDialog({ open, onClose, onSchedule, currentInterviewerIds = [] }) {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [schedule, setSchedule] = useState({
    interviewerIds: [], interviewDate: '', interviewTime: '', meetingLink: '', notes: ''
  });

  useEffect(() => {
    if (open) {
      fetchEmployees();
      setSchedule({
        interviewerIds: currentInterviewerIds,
        interviewDate: '', interviewTime: '', meetingLink: '', notes: ''
      });
    }
  }, [open]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const res = await employeeService.getEmploye();
      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      setEmployees(list);
    } catch { setEmployees([]); }
    finally { setLoading(false); }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await onSchedule(schedule);
    } finally {
      setSubmitting(false);
    }
  };

  const update = (field, value) => setSchedule(prev => ({ ...prev, [field]: value }));

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 700 }}>Schedule Interview</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Send interview invitation emails to the candidate and assigned interviewers.
        </Typography>
        <Autocomplete
          multiple
          loading={loading}
          options={employees}
          getOptionLabel={opt => `${opt.firstName || ''} ${opt.lastName || ''} (${opt.code || opt.email || ''})`}
          value={employees.filter(e => schedule.interviewerIds.includes(e._id))}
          onChange={(_, v) => update('interviewerIds', v.map(x => x._id))}
          isOptionEqualToValue={(o, v) => o._id === v._id}
          renderTags={(val, getTagProps) => val.map((opt, i) => (
            <Chip variant="outlined" label={`${opt.firstName} ${opt.lastName || ''}`}
              {...getTagProps({ index: i })} key={opt._id} size="small" />
          ))}
          renderInput={params => <TextField {...params} label="Interviewers *" sx={{ mb: 2 }} />}
          sx={{ mt: 1 }}
        />
        <Grid container spacing={2} sx={{ mt: 0 }}>
          <Grid item xs={6}>
            <TextField fullWidth label="Interview Date" type="date" InputLabelProps={{ shrink: true }}
              value={schedule.interviewDate} onChange={e => update('interviewDate', e.target.value)} />
          </Grid>
          <Grid item xs={6}>
            <TextField fullWidth label="Interview Time" type="time" InputLabelProps={{ shrink: true }}
              value={schedule.interviewTime} onChange={e => update('interviewTime', e.target.value)} />
          </Grid>
        </Grid>
        <TextField fullWidth label="Meeting / VC Link" placeholder="https://meet.google.com/... or Zoom link"
          value={schedule.meetingLink} onChange={e => update('meetingLink', e.target.value)} sx={{ mt: 2 }} />
        <TextField fullWidth label="Additional Notes (optional)" multiline minRows={2}
          value={schedule.notes} onChange={e => update('notes', e.target.value)} sx={{ mt: 2 }} />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit}
          disabled={submitting || !schedule.interviewerIds.length}>
          {submitting ? 'Sending...' : 'Schedule & Send Emails'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
