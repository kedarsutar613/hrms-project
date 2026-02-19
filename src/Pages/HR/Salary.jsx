import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Button,
  Typography,
  Grid,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
} from '@mui/material';
import { Edit, Delete } from '@mui/icons-material';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { SalaryService } from '../../API/HR Services/SalaryService';
import { DataGrid } from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
const salaryService = new SalaryService();

const Salary = () => {
  const [formData, setFormData] = useState({
    componentName: '',
    type: '',
    basedOn: '',
    taxable: false,
    status: false,
   isESIApplicable: false,
    isPFApplicable: false,
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [editId, setEditId] = useState(null);

  // Salary list modal
  const [salaryList, setSalaryList] = useState([]);
  const [openListModal, setOpenListModal] = useState(false);

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'componentType') {
      setFormData((prev) => ({ ...prev, type: value }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Handle checkbox change
  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: checked }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    // ✅ Prepare payload safely
    const payload = {
      componentName: formData.componentName?.trim(),
      type: formData.type?.toLowerCase() || '',
      basedOn: formData.basedOn?.toLowerCase() || '',
      isPFApplicable: formData.isPFApplicable || false,
     isESIApplicable: formData.isESIApplicable || false,

      status: formData.status ? 'Active' : 'Inactive',
    };

    try {
      if (editId) {
        // ✅ Update salary component
        await salaryService.updateSalaryComponent(editId, payload);
        toast.success('Salary component updated successfully!');
      } else {
        // ✅ Add new salary component
        await salaryService.addSalaryComponent(payload);
        toast.success('Salary component added successfully!');
      }

      // ✅ Reset form fields after success
      setFormData({
        componentName: '',
        type: '',
        basedOn: '',
        isPFApplicable: false,
        isESICApplicable: false,
        status: false,
      });
      setEditId(null);

      // ✅ Refresh list if modal is open
      if (openListModal) fetchSalaryList();
    } catch (error) {
      console.error('❌ API Error:', error);
      const errMsg =
        error?.response?.data?.message ||
        error?.message ||
        'Something went wrong';
      setMessage(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSalaryList();
  }, []);

  // Fetch salary list
  const fetchSalaryList = async () => {
    try {
      setLoading(true);
      const res = await salaryService.getSalaryComponents();
   console.log('Raw Salary List Response:', res);
      if (res && Array.isArray(res.data)) {
        setSalaryList(res.data);
      } else if (Array.isArray(res)) {
        setSalaryList(res);
      } else {
        setSalaryList([]);
      }
    } catch (err) {
      console.error('Error fetching salary list:', err);
      setSalaryList([]);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setFormData({
      componentName: item.componentName || '',
      type: item.type || '',
      basedOn: item.basedOn || '',
      taxable: item.taxable || false,
      isPFApplicable: item.isPFApplicable || false,
     isESIApplicable: item.isESIApplicable || false,

      status: item.status === 'Active', // Convert "Active" to true
    });
    setEditId(item._id);
    setOpenListModal(false);
  };

  const handleDelete = async (_id) => {
    if (!_id) return toast.error('Invalid ID');
    if (
      !window.confirm('Are you sure you want to delete this salary component?')
    )
      return;

    try {
      await salaryService.deleteSalaryComponent(_id);
      setSalaryList((prev) => prev.filter((item) => item._id !== _id));
      toast.success('Deleted successfully!');
    } catch (err) {
      console.error('Error deleting salary component:', err);
      toast.error(err?.response?.data?.message || 'Delete failed!');
    }
  };

  // -----------------------
  const columns = [
    { field: 'componentName', headerName: 'Name', flex: 1 },
    { field: 'type', headerName: 'Type', flex: 1 },
    { field: 'basedOn', headerName: 'Based On', flex: 1 },
    {
      field: 'taxable',
      headerName: 'Taxable',
      flex: 1,
      renderCell: (params) => (params.row.taxable ? 'Yes' : 'No'),
    },
    {
      field: 'isPFApplicable',
      headerName: 'Is PF Applicable',
      flex: 1,
      renderCell: (params) => (params.row.isPFApplicable ? 'Yes' : 'No'),
    },
    {
      field: 'isESIApplicable',
      headerName: 'Is ESIC Applicable',
      flex: 1,
      renderCell: (params) => (params.row.isESIApplicable ? 'Yes' : 'No'),
    },
    { field: 'status', headerName: 'Status', flex: 1 },

    {
      field: 'actions',
      headerName: 'Actions',
      flex: 1,
      sortable: false,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => (
        <>
          <IconButton
            onClick={() => handleEdit(params.row)}
            color="primary"
            sx={{
              border: '1px solid green',
              padding: '4px',
              borderRadius: '8px',
            }}
          >
            <EditIcon fontSize="small" />
          </IconButton>

          <IconButton
            onClick={() => handleDelete(params.row.id)}
            color="error"
            sx={{
              border: '1px solid red',
              padding: '4px',
              borderRadius: '8px',
            }}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </>
      ),
    },
  ];

  // MUI DataGrid requires "id" field
  const rows = salaryList.map((item) => ({
    id: item._id, // IMPORTANT
    ...item,
  }));

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto', mt: -4, mr: -4, ml: -4 }}>
      {/* Header */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h4" fontWeight="bold">
          {editId ? 'Update Salary Component' : 'Add Salary Component'}
        </Typography>
        <Button
          variant="outlined"
          onClick={() => {
            setOpenListModal(true);
            fetchSalaryList();
          }}
        >
          View All Salary
        </Button>
      </Box>

      {/* Form */}
      <Paper elevation={3} sx={{ p: 3, borderRadius: 1 }}>
        <form onSubmit={handleSubmit}>
          <Grid>
            <Grid container spacing={2} alignItems="center">
              {/* Component Name */}
              <Grid item xs={12} sm={4}>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  Component Name<span style={{ color: 'red' }}>*</span>
                </Typography>
                <TextField
                  fullWidth
                  name="componentName"
                  value={formData.componentName}
                  onChange={handleChange}
                  variant="outlined"
                  sx={{
                    width: '230px',
                    '& .MuiInputBase-root': { height: '40px' },
                    '& .MuiOutlinedInput-input': { padding: '8px' },
                  }}
                  required
                />
              </Grid>

              {/* Component Type */}
              <Grid item xs={12} sm={4}>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  Component Type
                </Typography>
                <TextField
                  select
                  fullWidth
                  name="componentType"
                  value={formData.type || ''}
                  onChange={handleChange}
                  variant="outlined"
                  sx={{
                    width: '230px',
                    '& .MuiInputBase-root': { height: '40px' },
                    '& .MuiOutlinedInput-input': { padding: '8px' },
                  }}
                  required
                >
                  <MenuItem value="">Select Type</MenuItem>
                  <MenuItem value="Earning">Earning</MenuItem>
                  <MenuItem value="Deduction">Deduction</MenuItem>
                </TextField>
              </Grid>

              {/* Based On */}
              <Grid item xs={12} sm={4}>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  Based On
                </Typography>
                <TextField
                  select
                  fullWidth
                  name="basedOn"
                  value={formData.basedOn || ''}
                  onChange={handleChange}
                  variant="outlined"
                  sx={{
                    width: '230px',
                    '& .MuiInputBase-root': { height: '40px' },
                    '& .MuiOutlinedInput-input': { padding: '8px' },
                  }}
                  required
                >
                  <MenuItem value="">Select Option</MenuItem>
                  <MenuItem value="Basic">Basic</MenuItem>
                  <MenuItem value="Gross">Gross</MenuItem>
                  <MenuItem value="Fixed">Fixed</MenuItem>
                </TextField>
              </Grid>
            </Grid>

            <Grid item xs={12} sm={3}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.isPFApplicable}
                    onChange={handleCheckboxChange}
                    name="isPFApplicable"
                  />
                }
                label="Is PF Applicable"
              />
            </Grid>

            <Grid item xs={12} sm={3}>
              <FormControlLabel
                control={
                  <Checkbox
                  checked={formData.isESIApplicable}

                    onChange={handleCheckboxChange}
                   name="isESIApplicable"

                  />
                }
                label="Is ESIC Applicable"
              />
            </Grid>

            {/* Status */}
            <Grid item xs={12} sm={3}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.status}
                    onChange={handleCheckboxChange}
                    name="status"
                  />
                }
                label="Active"
              />
            </Grid>

            {/* Submit */}
            <Grid
              item
              xs={12}
              sx={{ display: 'flex', justifyContent: 'flex-end' }}
            >
              <Button
                type="submit"
                variant="contained"
                color="primary"
                sx={{ mt: 2, width: '150px', height: '40px', ml: 120 }}
                disabled={loading}
              >
                {loading ? 'Saving...' : editId ? 'Update' : 'Save'}
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>

      <Dialog
        open={openListModal}
        onClose={() => setOpenListModal(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>All Salary Components</DialogTitle>

        <DialogContent>
          <div style={{ height: 350, width: '100%' }}>
            <DataGrid
              rows={rows}
              columns={columns}
              pageSizeOptions={[5, 10, 25]}
              initialState={{
                pagination: { paginationModel: { pageSize: 10 } },
              }}
            />
          </div>
        </DialogContent>

        <Box display="flex" justifyContent="flex-end" p={2}>
          <Button
            onClick={() => setOpenListModal(false)}
            variant="contained"
            color="primary"
          >
            Close
          </Button>
        </Box>
      </Dialog>

      <ToastContainer position="top-right" autoClose={3000} />
    </Box>
  );
};

export default Salary;
