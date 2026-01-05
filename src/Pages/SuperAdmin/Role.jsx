import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { RoleService } from '../../API/SuperAdmin/Role.Service';

const roleService = new RoleService();

const Role = () => {
  const [roleData, setRoleData] = useState({ roleName: '' });
  const [roles, setRoles] = useState([]);
  const [editId, setEditId] = useState(null);

  // Fetch existing roles
  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      const response = await roleService.getRole();
      const data = response?.data || response;
      setRoles(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error('Error fetching roles:', err.response?.data || err.message);
    }
  };

  const handleChange = (e) => {
    setRoleData({ ...roleData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await roleService.updateRole(editId, roleData);
        setEditId(null);
      } else {
        await roleService.addRole(roleData);
      }

      setRoleData({ roleName: '' });
      fetchRoles();
    } catch (err) {
      console.error('Error saving role:', err.response?.data || err.message);
    }
  };

  const handleEdit = (role) => {
    setRoleData({ roleName: role.roleName });
    setEditId(role._id);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this role?')) {
      try {
        await roleService.deleteRole(id);
        fetchRoles();
      } catch (err) {
        console.error(
          'Error deleting role:',
          err.response?.data || err.message
        );
      }
    }
  };

  return (
    <Box p={3}>
      <Typography variant="h5" mb={2}>
        {editId ? 'Update Role' : 'Add Role'}
      </Typography>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <Grid container spacing={2} mb={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Role Name"
              name="roleName"
              value={roleData.roleName}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>
        </Grid>

        <Button type="submit" variant="contained" color="primary">
          {editId ? 'Update Role' : 'Add Role'}
        </Button>
      </form>

      {/* Table */}
      <Box mt={4} sx={{ overflowX: 'auto' }}>
        <TableContainer component={Paper}>
          <Table sx={{ minWidth: 600 }}>
            <TableHead>
              <TableRow>
                <TableCell>Role Name</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {roles.map((role) => (
                <TableRow key={role._id}>
                  <TableCell>{role.roleName}</TableCell>
                  <TableCell>
                    <IconButton
                      color="primary"
                      onClick={() => handleEdit(role)}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      color="error"
                      onClick={() => handleDelete(role._id)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Box>
  );
};

export default Role;
