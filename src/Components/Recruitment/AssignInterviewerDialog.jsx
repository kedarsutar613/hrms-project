import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Autocomplete, Chip, Box, Typography
} from '@mui/material';
import { EmployeService } from '../../API/HR Services/Employee.service';

const employeeService = new EmployeService();

export default function AssignInterviewerDialog({ open, onClose, onAssign, currentInterviewers = [] }) {
  const [employees, setEmployees] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      fetchEmployees();
      setSelected(currentInterviewers.map(i => i._id || i));
    }
  }, [open]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const res = await employeeService.getEmploye();
      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      setEmployees(list);
    } catch {
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = () => {
    onAssign(selected);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Assign Interviewers (Panel)</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Select one or more employees to assign as interviewers for this candidate.
        </Typography>
        <Autocomplete
          multiple
          loading={loading}
          options={employees}
          getOptionLabel={(opt) => `${opt.firstName || ''} ${opt.lastName || ''} (${opt.code || opt.email || ''})`}
          value={employees.filter(e => selected.includes(e._id))}
          onChange={(_, newVal) => setSelected(newVal.map(v => v._id))}
          isOptionEqualToValue={(opt, val) => opt._id === val._id}
          renderTags={(value, getTagProps) =>
            value.map((opt, index) => (
              <Chip
                variant="outlined"
                label={`${opt.firstName} ${opt.lastName || ''}`}
                {...getTagProps({ index })}
                key={opt._id}
              />
            ))
          }
          renderInput={(params) => (
            <TextField {...params} label="Search Employees" placeholder="Type name..." />
          )}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleAssign} disabled={selected.length === 0}>
          Assign ({selected.length})
        </Button>
      </DialogActions>
    </Dialog>
  );
}
