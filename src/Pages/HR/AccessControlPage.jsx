import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Select,
  MenuItem,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Checkbox,
  Button,
  Paper,
} from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Example modules — you can add more
const MODULES = [
  'Department',
  'Designation',
  'Employee',
  'Attendance',
  'Payroll',
];

const AccessControlPage = () => {
  const [roles, setRoles] = useState([
    { _id: '1', name: 'Admin' },
    { _id: '2', name: 'HR' },
    { _id: '3', name: 'Employee' },
  ]);
  const [selectedRole, setSelectedRole] = useState('');
  const [permissions, setPermissions] = useState({});

  // ✅ Load permissions when role selected
  useEffect(() => {
    if (!selectedRole) return;

    // Fetch role permissions from backend (example)
    // Replace with your actual API
    fetch(`http://localhost:5000/api/roles/${selectedRole}`)
      .then((res) => res.json())
      .then((data) => {
        setPermissions(data.permissions || {});
      })
      .catch(() => {
        toast.error('Failed to load role permissions');
      });
  }, [selectedRole]);

  // ✅ Toggle checkbox
  const handleToggle = (module, action) => {
    setPermissions((prev) => ({
      ...prev,
      [module]: {
        ...prev[module],
        [action]: !prev[module]?.[action],
      },
    }));
  };

  // ✅ Save permissions
  const handleSave = async () => {
    if (!selectedRole) {
      toast.error('Please select a role first');
      return;
    }

    try {
      await fetch(`http://localhost:5000/api/roles/${selectedRole}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ permissions }),
      });
      toast.success('Permissions updated successfully!');
    } catch (error) {
      toast.error('Failed to update permissions');
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" mb={2} fontWeight="bold">
        Access Control Management
      </Typography>

      <Paper sx={{ p: 3 }}>
        {/* Role Selector */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Typography sx={{ mr: 2 }}>Select Role:</Typography>
          <Select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            sx={{ width: 200 }}
          >
            <MenuItem value="">Select Role</MenuItem>
            {roles.map((r) => (
              <MenuItem key={r._id} value={r._id}>
                {r.name}
              </MenuItem>
            ))}
          </Select>
        </Box>

        {/* Permissions Table */}
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>Module</TableCell>
              <TableCell align="center" sx={{ fontWeight: 'bold' }}>
                View
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: 'bold' }}>
                Add
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: 'bold' }}>
                Edit
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: 'bold' }}>
                Delete
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {MODULES.map((mod) => (
              <TableRow key={mod}>
                <TableCell>{mod}</TableCell>
                {['view', 'add', 'edit', 'delete'].map((action) => (
                  <TableCell align="center" key={action}>
                    <Checkbox
                      checked={permissions[mod]?.[action] || false}
                      onChange={() => handleToggle(mod, action)}
                      color="primary"
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Box display="flex" justifyContent="flex-end" mt={3}>
          <Button
            variant="contained"
            color="primary"
            onClick={handleSave}
            disabled={!selectedRole}
          >
            Save Changes
          </Button>
        </Box>
      </Paper>

      <ToastContainer position="top-right" autoClose={2000} />
    </Box>
  );
};

export default AccessControlPage;
