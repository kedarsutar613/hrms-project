import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  TextField,
  Button,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
} from '@mui/material';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { EmployeService } from '../../API/HR Services/Employee.service';
import { ClaimsService } from '../../API/HR Services/Finance.service';
import { Edit, Delete, Visibility } from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CommonPageLayout from "../HR/CommonPageLayout";
const employeService = new EmployeService();
const claimsService = new ClaimsService();

function HrFinanceEmp({ editData: initialEditData }) {
  const [employees, setEmployees] = useState([]);
  const [claims, setClaims] = useState([]);

  const user = JSON.parse(localStorage.getItem('user'));
  const loggedInUserId = user?._id || '';

  const [formData, setFormData] = useState({
    claimDate: '',
    category: '',
    amount: '',
    proof: null,
    description: '',
  });
  const [openListModal, setOpenListModal] = useState(false);
  const [filters, setFilters] = useState({
    category: '',
    status: '',
    date: '',
  });

  // Populate form if editing
  useEffect(() => {
    if (initialEditData) {
      setFormData({
        // _id: initialEditData._id || "",
        claimDate: initialEditData.claimDate
          ? new Date(initialEditData.claimDate).toISOString().slice(0, 10)
          : '',
        category: initialEditData.category || '',
        amount: initialEditData.amount || '',
        proof: null,
        description: initialEditData.description || '',
      });
    }
  }, [initialEditData]);

  // Fetch employees
  const fetchEmployees = async () => {
    try {
      const response = await employeService.getEmploye();

      const data = response?.data || response;
      setEmployees(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error('Error fetching employees:', err);
    }
  };

  // Fetch all claims
  const fetchClaims = async () => {
    try {
      const response = await claimsService.getMyClaims();
      const data = response?.data || response;

      setClaims(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error('Error fetching claims:', err);
    }
  };

  useEffect(() => {
    fetchEmployees();
    fetchClaims();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setFormData((prev) => ({ ...prev, [name]: files[0] }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = new FormData();
      Object.keys(formData).forEach((key) => {
        if (formData[key] !== null && formData[key] !== undefined) {
          payload.append(key, formData[key]);
        }
      });

      // ✅ Add the logged-in user's ID and company
      payload.append('createdBy', loggedInUserId);

      if (formData._id) {
        await claimsService.updateClaim(formData._id, payload);
        toast.success('Finance claim updated successfully!');
      } else {
        await claimsService.addClaim(payload);
        toast.success('Finance claim added successfully!');
        setFormData({
          claimDate: '',
          category: '',
          amount: '',
          proof: null,
          description: '',
        });
      }
      fetchClaims();
    } catch (err) {
      console.error('Error submitting claim:', err);
      toast.error('Failed to submit finance claim!');
    }
  };

  const handleEdit = (claim) => {
    setFormData({
      _id: claim._id,
      claimDate: claim.claimDate
        ? new Date(claim.claimDate).toISOString().slice(0, 10)
        : '',
      category: claim.category,
      amount: claim.amount,
      proof: null,
      description: claim.description,
    });
    setOpenListModal(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this claim?')) {
      try {
        await claimsService.deleteClaim(id);
        toast.success('Claim deleted successfully!');
        fetchClaims();
      } catch (err) {
        console.error('Delete error:', err);
        toast.error('Failed to delete claim');
      }
    }
  };

  const filteredClaims = claims.filter((claim) => {
    const matchCategory = filters.category
      ? claim.category === filters.category
      : true;
    const matchStatus = filters.status ? claim.status === filters.status : true;

    let matchDate = true;
    if (filters.date) {
      if (claim.claimDate) {
        const claimDateOnly = new Date(claim.claimDate)
          .toISOString()
          .slice(0, 10);
        matchDate = claimDateOnly === filters.date;
      } else {
        matchDate = false; // no date means no match
      }
    }

    return matchCategory && matchStatus && matchDate;
  });

  const claimColumns = [
    {
      field: 'claimDate',
      headerName: 'Claim Date',
      flex: 1,
      renderCell: (params) => {
        const date = params.value;
        if (!date) return '';
        const formattedDate = new Date(date).toLocaleDateString('en-CA'); // 'en-CA' gives YYYY-MM-DD format
        return formattedDate;
      },
    },
    { field: 'category', headerName: 'Category', flex: 1 },
    { field: 'amount', headerName: 'Amount', flex: 1 },
    { field: 'status', headerName: 'Status', flex: 1 },
    {
      field: 'proof',
      headerName: 'Proof',
      flex: 1,
      renderCell: (params) =>
        params.row.proof ? (
          <a
            href={`https://backend.revo.co.in${params.row.proof.replace(/^public[\\/]+/, '/')}`}
            target="_blank"
            rel="noreferrer"
            style={{ color: '#1976d2', fontWeight: 500 }}
          >
            View Proof
          </a>
        ) : (
          'No File'
        ),
    },
    { field: 'description', headerName: 'Description', flex: 1 },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 1,
      renderCell: (params) => (
        <>
          <IconButton
            onClick={() => handleEdit(params.row)}
            color="primary"
            sx={{
              border: '1px solid ',
              padding: '4px',
              borderRadius: '8px',
            }}
          >
            <EditIcon />
          </IconButton>

          <IconButton
            onClick={() => handleDelete(params.row._id)}
            color="error"
            sx={{
              border: '1px solid ',
              padding: '4px',
              borderRadius: '8px',
            }}
          >
            <DeleteIcon />
          </IconButton>
        </>
      ),
    },
  ];

  return (
   <CommonPageLayout title={ "Claim"}>
      {/* <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
        mt={-4}
      >
        <Typography variant="h4" fontWeight="bold" mb={2}>
          Claim
        </Typography> */}
        {/* <Button variant="outlined" onClick={() => setOpenListModal(true)}>
          View All Claim
        </Button> */}
      {/* </Box> */}

      {/* <Paper elevation={3} sx={{ p: 3, mt: -2 }}> */}
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3} sx={{ flexWrap: 'wrap' }}>
            {/* Claim ID */}
            {/* <Grid item xs={12} sm={6}>
              <label style={{ marginBottom: "8px", display: "block" }}>Claim ID</label>
              <TextField

                fullWidth
                name="claimId"
                value={formData.claimId}
                onChange={handleChange}
                required
                sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
              />
            </Grid> */}

            {/* Employee Dropdown */}
            {/* <Grid item xs={12} sm={6}>
              <label style={{ marginBottom: "8px", display: "block" }}>Employee Name</label>
              <TextField
                select

                fullWidth
                name="employeeId"
                value={formData.employeeId}
                onChange={handleChange}
                required
                sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
              >
                <MenuItem value="">Select Employee</MenuItem>
                {employees.map((emp) => (
                  <MenuItem key={emp._id} value={emp._id}>
                    {emp.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid> */}
            <Grid item xs={12} sm={6}>
              <label style={{ marginBottom: '8px', display: 'block' }}>
                Claim Dated
              </label>
              <TextField
                type="date"
                fullWidth
                name="claimDate"
                value={formData.claimDate}
                onChange={handleChange}
                required
                sx={{
                  width: '150px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
                InputLabelProps={{
                  shrink: true,
                }}
              />
            </Grid>
            {/* Category */}
            <Grid item xs={12} sm={6}>
              <label style={{ marginBottom: '8px', display: 'block' }}>
                Category
              </label>
              <TextField
                select
                fullWidth
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                sx={{
                  width: '170px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              >
                <MenuItem value="">Select Category</MenuItem>
                <MenuItem value="Travel">Travel</MenuItem>
                <MenuItem value="Food">Food</MenuItem>
                <MenuItem value="Medical">Medical</MenuItem>
                <MenuItem value="Accommodation">Accommodation</MenuItem>
                <MenuItem value="Office Supplies">Office Supplies</MenuItem>
                <MenuItem value="Other">Other</MenuItem>
              </TextField>
            </Grid>

            {/* Amount */}
            <Grid item xs={12} sm={6}>
              <label style={{ marginBottom: '8px', display: 'block' }}>
                Amount
              </label>
              <TextField
                type="number"
                fullWidth
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                required
                sx={{
                  width: '100px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Grid>

            {/* Status */}
            {/* <Grid item xs={12} sm={6}>
              <label style={{ marginBottom: "8px", display: "block" }}>Status</label>
              <TextField
                select

                fullWidth
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
                sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
              >
                <MenuItem value="">Select Status</MenuItem>
                {["Pending", "Approved", "Rejected"].map((status) => (
                  <MenuItem key={status} value={status}>
                    {status}
                  </MenuItem>
                ))}
              </TextField>
            </Grid> */}

            {/* Proof Upload */}
            <Grid item xs={12} sm={6} md={3}>
              <label style={{ marginBottom: '8px', display: 'block' }}>
                Proof (Upload)
              </label>
              <TextField
                type="file"
                name="proof"
                inputProps={{ accept: 'image/*,application/pdf' }}
                onChange={handleChange}
                fullWidth
                sx={{
                  width: '230px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Grid>

            {/* Description */}
            <Grid item xs={12} sm={6} md={3}>
              <label style={{ marginBottom: '8px', display: 'block' }}>
                Description
              </label>
              <TextField
                fullWidth
                name="description"
                value={formData.description}
                onChange={handleChange}
                sx={{
                  width: '230px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Grid>

          </Grid>

          <Box
            sx={{
              mt: 1,
              display: 'flex',
              justifyContent: 'flex-end',
            }}
          >
            <Button
              type="submit"
              variant="contained"
              color="primary"
              sx={{ mt: 1, width: '110px', height: '40px' }}
            >
              {formData._id ? 'Update ' : 'Save'}
            </Button>
          </Box>
        </form>
        <DialogContent
          sx={{
            mt: 2,
            pt: 2,
            borderTop: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            Claim List
          </Typography>

          {/* 🔍 Filter Section */}
          <Box display="flex" gap={2} mb={2} marginTop={1}>
            <TextField
              select
              label="Filter by Category"
              value={filters.category}
              onChange={(e) =>
                setFilters({ ...filters, category: e.target.value })
              }
              sx={{ width: 200 }}
              size="small"
            >
              <MenuItem value="">All Categories</MenuItem>
              {[
                'Travel',
                'Food',
                'Medical',
                'Accommodation',
                'Office Supplies',
                'Other',
              ].map((cat) => (
                <MenuItem key={cat} value={cat}>
                  {cat}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="Filter by Status"
              value={filters.status}
              onChange={(e) =>
                setFilters({ ...filters, status: e.target.value })
              }
              sx={{ width: 200 }}
              size="small"
            >
              <MenuItem value="">All Status</MenuItem>
              {['Pending', 'Approved', 'Rejected'].map((status) => (
                <MenuItem key={status} value={status}>
                  {status}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Filter by Date"
              type="date"
              value={filters.date}
              onChange={(e) => setFilters({ ...filters, date: e.target.value })}
              sx={{ width: 200 }}
              size="small"
              InputLabelProps={{ shrink: true }}
            />
          </Box>

          {/* ✅ DataGrid Table */}
          <Box height={350} mt={2}>
            <DataGrid
              rows={filteredClaims.map((claim) => ({
                id: claim._id,
                ...claim,
              }))}
              columns={claimColumns}
              pageSize={10}
              rowsPerPageOptions={[10, 20, 50]}
              disableSelectionOnClick
            />
          </Box>
        </DialogContent>

        <ToastContainer position="top-right" autoClose={3000} />
      {/* </Paper> */}
  </CommonPageLayout>
  );
}

export default HrFinanceEmp;
