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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Card,
  CardContent,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CloseIcon from '@mui/icons-material/Close';
import { DepartmentService } from '../../API/HR Services/Department.service';
import { toast, ToastContainer } from 'react-toastify';
import { DataGrid } from '@mui/x-data-grid';

const departmentService = new DepartmentService();

const initialDepartmentData = {
  name: '',
  departmentId: '',
  description: '',
};

const Departments = () => {
  const [departmentData, setDepartmentData] = useState(initialDepartmentData);
  const [departments, setDepartments] = useState([]);
  const [editId, setEditId] = useState(null);
  const [view, setView] = useState('list'); // 'form' or 'list'
  const [selectedDepartment, setSelectedDepartment] = useState(null);

  const [openListModal, setOpenListModal] = useState(false);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDepartmentData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: checked }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!departmentData.name) {
      toast.error('Please enter department name');
      return;
    }

    const payload = {
      name: departmentData.name,
      departmentId: departmentData.departmentId || '',
      description: departmentData.description || '',
    };

    try {
      if (editId) {
        await departmentService.updateDepartment(editId, payload);
        toast.success('Department updated successfully!');
        setEditId(null);
      } else {
        await departmentService.addDepartment(payload);
        toast.success('Department added successfully!');
      }
      setDepartmentData(initialDepartmentData);
      await fetchDepartments();
      setView('list');
    } catch (err) {
      console.error('Full error:', err);
      console.error('Error response:', err.response);
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Failed to save department';
      toast.error(errorMessage);
    }
  };

  const handleClose = () => {
    setSelectedDepartment(null);
  };

  // Fetch salary list

  const fetchDepartments = async () => {
    try {
      const response = await departmentService.getDepartments();

      const data = response?.data;
      if (Array.isArray(data)) {
        setDepartments(data);
      } else if (data && typeof data === 'object') {
        setDepartments([data]);
      } else {
        setDepartments([]);
      }
    } catch (err) {
      console.error('Error fetching departments:', err);

      setDepartments([]);
    }
  };
  // Handle Edit click
  const handleEdit = (department) => {
    setDepartmentData({
      name: department.name || '',
      departmentId: department.departmentId || '',
      description: department.description || '',
    });

    // Set the ID for editing
    setEditId(department._id);

    setOpenListModal(false);
    setSelectedDepartment(null);

    // Switch view to form
    setView('form');
  };

  const handleDelete = async (_id) => {
    if (!_id) return toast.error('Invalid ID');

    const confirmDelete = window.confirm(
      'Are you sure you want to delete this salary component?'
    );
    if (!confirmDelete) return;

    try {
      await departmentService.deleteDepartment(_id);
      toast.success('Deleted successfully!');
      // Update local list after successful delete
      setSalaryList((prevList) => prevList.filter((item) => item._id !== _id));

      toast.success('Deleted successfully!');
    } catch (err) {
      console.error('Error deleting salary component:', err);
    }
  };

  const handleView = (department) => {
    setSelectedDepartment(department);
  };

  const columns = [
    {
      field: 'name',
      headerName: 'Department Name',
      flex: 1,
      headerClassName: 'header-style',
    },
    {
      field: 'departmentId',
      headerName: 'Department ID',
      flex: 1,
      headerClassName: 'header-style',
    },
    {
      field: 'description',
      headerName: 'Description',
      flex: 1,
      headerClassName: 'header-style',
    },

    {
      field: 'actions',
      headerName: 'Actions',
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <>
          <Grid sx={{display: 'flex', justifyContent: 'start', alignItems: 'center'}}>
            <IconButton
            color="primary"
            onClick={() => handleEdit(params.row)}
            sx={{
              border: '1px solid ',
              padding: '4px',
              borderRadius: '8px',
              marginRight: '3px'
            }}
          >
            <EditIcon />
          </IconButton>

          <IconButton
            color="error"
            onClick={() => handleDelete(params.row?._id)}
            sx={{
              border: '1px solid ',
              padding: '4px',
              borderRadius: '8px',
            }}
          >
            <DeleteIcon />
          </IconButton>
          </Grid>
        </>
      ),
      headerClassName: 'header-style',
    },
  ];

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto', mt: -1, mr: -4, ml: -4 }}>
      {/* Header */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
        mt={-3}
      >
        <Typography variant="h4" fontWeight="bold">
          {editId ? 'Update Department' : 'Add Department'}
        </Typography>
      </Box>

      <Paper elevation={3} sx={{ p: 3, borderRadius: 1 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} alignItems="flex-start">
            <Grid item xs={12} sm={6} md={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Department Name <span style={{ color: 'red' }}>*</span>
              </Typography>
              <TextField
                fullWidth
                name="name"
                value={departmentData.name || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
                required
              />
            </Grid>

            {/* Department ID */}
            <Grid item xs={12} sm={6} md={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Department ID
              </Typography>
              <TextField
                fullWidth
                name="departmentId"
                value={departmentData.departmentId || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
              />
            </Grid>

            {/* Description */}
            <Grid item xs={12} sm={12} md={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Description
              </Typography>
              <TextField
                fullWidth
                name="description"
                value={departmentData.description || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
              />
            </Grid>

            {/* Submit Button - New Row */}
            <Grid item xs={12}  sm={12}  md={12} sx={{marginTop: 2.5}}> 
              <Box display="flex" justifyContent="flex-end" mt={1}>
                <Button
                  type="submit"
                  variant="contained"
                  sx={{ px: 6, py: 1 }}
                >
                  {editId ? 'Update' : 'Save'}
                </Button>
              </Box>
            </Grid>
          </Grid>


        </form>
        <DialogTitle>All Departments</DialogTitle>

        <DialogContent dividers>
          <div style={{ height: 350, width: '100%' }}>
            <DataGrid
              rows={departments || []}
              columns={columns}
              getRowId={(row) => row._id}
              pageSizeOptions={[5, 10, 20]}
              disableRowSelectionOnClick
              sx={{
                '& .header-style': {
                  fontWeight: 'bold',
                  fontSize: '18px',
                },
              }}
            />
          </div>
        </DialogContent>
      </Paper>

      <Dialog
        open={openListModal}
        onClose={() => setOpenListModal(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>All Departments</DialogTitle>

        <DialogContent dividers>
          <div style={{ height: 350, width: '100%' }}>
            <DataGrid
              rows={departments || []}
              columns={columns}
              getRowId={(row) => row._id}
              pageSizeOptions={[5, 10, 20]}
              disableRowSelectionOnClick
              sx={{
                '& .header-style': {
                  fontWeight: 'bold',
                  fontSize: '18px',
                },
              }}
            />
          </div>
        </DialogContent>

        
      </Dialog>

      <ToastContainer position="top-right" autoClose={3000} />
    </Box>
  );
};

export default Departments;
