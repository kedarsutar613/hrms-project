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
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { ExpensesService } from '../../API/SuperAdmin/Expenses.services';
import { FirmMasterService } from '../../API/SuperAdmin/Firm.Service';
import { DataGrid } from '@mui/x-data-grid';
import { ToastContainer, toast } from 'react-toastify';
const expensesService = new ExpensesService();
const firmService = new FirmMasterService();

const Expenses = () => {
  const [formData, setFormData] = useState({
    firm: '',
    category: '',
    date: '',
    payee: '',
    amount: '',
    receiptPhoto: null,
  });

  const [expenses, setExpenses] = useState([]);
  const [firms, setFirms] = useState([]);
  const [editId, setEditId] = useState(null);
  const [selectedExpense, setSelectedExpense] = useState(null); // For View modal
  const [view, setView] = useState('form');

  useEffect(() => {
    fetchFirms();
    fetchExpenses();
    fetchExpenses();
  }, []);

  const API_BASE_URL = 'https://backend.revo.co.in';
  const getImageUrl = (filePath) => {
    if (!filePath) {
      return 'https://placehold.co/600x400/EEE/31343C?text=No+Image';
    }

    const cleanedPath = filePath.replace(/\\/g, '/');

    const relativePath = cleanedPath.replace('public/', '');

    return `${API_BASE_URL}/${relativePath}`;
  };
  const fetchFirms = async () => {
    try {
      const response = await firmService.getFirm();
      console.log('Firm response:', response);
      const data = response?.data || response;
      const firmsArray = Array.isArray(data) ? data : [data];
      setFirms(firmsArray);

      if (firmsArray.length > 0 && !formData.firm) {
        setFormData((prev) => ({ ...prev, firm: firmsArray[0]._id }));
      }
    } catch (err) {
      console.error('Error fetching firms:', err.response?.data || err.message);
    }
  };

  const fetchExpenses = async () => {
    try {
      const response = await expensesService.getexpenses();
      console.log('Expenses response:', response);
      const data = response?.data || response;
      const expensesArray = Array.isArray(data) ? data : [data];
      setExpenses(expensesArray);
    } catch (err) {
      console.error(
        'Error fetching expenses:',
        err.response?.data || err.message
      );
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'firm') {
      const selectedFirm = firms.find((f) => f._id === value);
      if (selectedFirm) {
        setFormData((prev) => ({
          ...prev,
          firm: value,
          companyName: selectedFirm.companyName || '',
          gstin: selectedFirm.gstin || '',
        }));
        return;
      }
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setFormData((prev) => ({ ...prev, receiptPhoto: file }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('firm', formData.firm);
      fd.append('category', formData.category);
      fd.append('date', formData.date);
      fd.append('payee', formData.payee);
      fd.append('amount', String(formData.amount));
      if (formData.receiptPhoto)
        fd.append('receiptPhoto', formData.receiptPhoto);

      if (editId) {
        await expensesService.updateexpenses(editId, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Expense updated successfully!');
        setEditId(null);
      } else {
        await expensesService.addexpenses(fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Expense added successfully!');
      }

      // Reset form
      setFormData({
        firm: firms.length > 0 ? firms[0]._id : '',
        category: '',
        date: '',
        payee: '',
        amount: '',
        receiptPhoto: null,
      });

      fetchExpenses();
    } catch (err) {
      console.error('Error saving expense:', err.response?.data || err.message);
      alert(
        'Save failed: ' +
          (err.response?.data?.message || 'Internal Server Error')
      );
    }
  };

  const handleEdit = (expense) => {
    setFormData({
      firm: expense.firm?._id || (firms.length > 0 ? firms[0]._id : ''),
      category: expense.category || '',
      date: expense.date ? expense.date.split('T')[0] : '',
      payee: expense.payee || '',
      amount: expense.amount || '',
      receiptPhoto: null,
    });
    setEditId(expense._id);
    setView('form');
  };

  const handleDelete = async (id) => {
    {
      try {
        await expensesService.deleteexpenses(id);
        fetchExpenses();
        toast.success('Expense deleted successfully!');
      } catch (err) {
        console.error(
          'Error deleting expense:',
          err.response?.data || err.message
        );
      }
    }
  };

  const IMAGE_BASE_URL = 'https://backend.revo.co.in/';

  const handleView = (expense) => {
    setSelectedExpense(expense);
  };

  const handleCloseView = () => {
    setSelectedExpense(null);
  };

  const expenseColumns = [
    {
      field: 'clientName',
      headerName: 'Client Name',
      flex: 1,
      renderCell: (params) => params.row?.firm?.clientName || '-',
    },
    {
      field: 'companyName',
      headerName: 'Company Name',
      flex: 1,
      renderCell: (params) => params.row?.firm?.companyName || '-',
    },
    {
      field: 'category',
      headerName: 'Category',
      flex: 1,
    },
    {
      field: 'amount',
      headerName: 'Amount',
      flex: 1,
    },
    {
      field: 'date',
      headerName: 'Date',
      flex: 1,
      renderCell: (params) => {
        const date = params.value;
        if (!date) return '-';
        return new Date(date).toLocaleDateString('en-CA');
      },
    },

    // ✅ NEW RECEIPT IMAGE COLUMN
    {
      field: 'receiptPhoto',
      headerName: 'Receipt',
      width: 120,
      sortable: false,
      renderCell: (params) => {
        const photo = params.row.receiptPhoto;

        if (!photo) return '-';

        // replace backslashes → forward slashes
        const cleanPath = photo.replace(/\\/g, '/');

        // construct final URL
        const imageUrl = `${IMAGE_BASE_URL}${cleanPath.replace('public/', '')}`;

        return (
          <a href={imageUrl} target="_blank" rel="noopener noreferrer">
            <img
              src={imageUrl}
              alt="Receipt"
              style={{
                width: '50px',
                height: '50px',
                objectFit: 'cover',
                borderRadius: '6px',
                border: '1px solid #ccc',
                cursor: 'pointer',
              }}
            />
          </a>
        );
      },
    },

    {
      field: 'actions',
      headerName: 'Actions',
      flex: 1,
      renderCell: (params) => (
        <>
          <Button
            onClick={() => handleEdit(params.row)}
            color="primary"
            sx={{
              border: '1px solid #1976d2',
              padding: '4px',
              borderRadius: '8px',
              minWidth: '40px',
              mr: 1,
            }}
          >
            <EditIcon />
          </Button>

          <Button
            onClick={() => handleDelete(params.row._id)}
            color="error"
            sx={{
              border: '1px solid #d32f2f',
              padding: '4px',
              borderRadius: '8px',
              minWidth: '40px',
            }}
          >
            <DeleteIcon />
          </Button>
        </>
      ),
    },
  ];

  return (
    <Box p={3} sx={{ maxWidth: 1200, mx: 'auto', mt: -4, mr: -4, ml: -4 }}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h4" fontWeight={600}>
          {editId ? 'Update Expense' : 'Add Expense'}
        </Typography>
        {/* <Button
  variant="outlined"
  onClick={() => {
    setView("list");
    fetchExpenses();
  }}
>
  View All Expenses
</Button> */}
      </Box>
      {view === 'form' && (
        <Paper elevation={3} sx={{ p: 3 }}>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    mt: -1,
                  }}
                >
                  <label
                    htmlFor="firm"
                    style={{
                      marginBottom: '6px',
                      fontWeight: 500,
                      fontSize: '14px',
                      color: '#333',
                    }}
                  >
                    Firm
                  </label>
                  <TextField
                    select
                    id="firm"
                    name="firm"
                    value={formData.firm || ''}
                    onChange={handleChange}
                    variant="outlined"
                    sx={{
                      width: '200px',
                      '& .MuiOutlinedInput-root': {
                        height: '40px',
                        '& fieldset': { borderColor: '#ccc' },
                        '&:hover fieldset': { borderColor: '#1976d2' },
                        '&.Mui-focused fieldset': { borderColor: '#1976d2' },
                      },
                      '& .MuiOutlinedInput-input': { padding: '8px' },
                    }}
                    required
                  >
                    <MenuItem value="" disabled>
                      Select Firm
                    </MenuItem>
                    {firms.map((firm) => (
                      <MenuItem key={firm._id} value={firm._id}>
                        {firm.companyName}
                      </MenuItem>
                    ))}
                  </TextField>
                </Box>
              </Grid>

              {/* Category */}
              <Grid item xs={12} sm={6}>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    mt: -1,
                  }}
                >
                  <label
                    htmlFor="category"
                    style={{
                      marginBottom: '6px',
                      fontWeight: 500,
                      fontSize: '14px',
                      color: '#333',
                    }}
                  >
                    Category
                  </label>
                  <TextField
                    id="category"
                    name="category"
                    select
                    value={formData.category || ''}
                    onChange={handleChange}
                    variant="outlined"
                    sx={{
                      width: '200px',
                      '& .MuiOutlinedInput-root': {
                        height: '40px',
                        '& fieldset': { borderColor: '#ccc' },
                        '&:hover fieldset': { borderColor: '#1976d2' },
                        '&.Mui-focused fieldset': { borderColor: '#1976d2' },
                      },
                      '& .MuiOutlinedInput-input': { padding: '8px' },
                    }}
                    required
                  >
                    {[
                      'Rent',
                      'Utilities',
                      'Salaries',
                      'Marketing',
                      'Office Supplies',
                      'Travel',
                      'Maintenance',
                      'Other',
                    ].map((option) => (
                      <MenuItem key={option} value={option}>
                        {option}
                      </MenuItem>
                    ))}
                  </TextField>
                </Box>
              </Grid>

              {/* Date */}
              <Grid item xs={12} sm={6}>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    mt: -1,
                  }}
                >
                  <label
                    htmlFor="date"
                    style={{
                      marginBottom: '6px',
                      fontWeight: 500,
                      fontSize: '14px',
                      color: '#333',
                    }}
                  >
                    Date
                  </label>
                  <TextField
                    id="date"
                    name="date"
                    type="date"
                    value={formData.date || ''}
                    onChange={handleChange}
                    variant="outlined"
                    sx={{
                      width: '130px',
                      '& .MuiOutlinedInput-root': {
                        height: '40px',
                        '& fieldset': { borderColor: '#ccc' },
                        '&:hover fieldset': { borderColor: '#1976d2' },
                        '&.Mui-focused fieldset': { borderColor: '#1976d2' },
                      },
                      '& .MuiOutlinedInput-input': { padding: '8px' },
                    }}
                    InputLabelProps={{ shrink: true }}
                    required
                  />
                </Box>
              </Grid>

              {/* Payee */}
              <Grid item xs={12} sm={6}>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    mt: -1,
                  }}
                >
                  <label
                    htmlFor="payee"
                    style={{
                      marginBottom: '6px',
                      fontWeight: 500,
                      fontSize: '14px',
                      color: '#333',
                    }}
                  >
                    Payee
                  </label>
                  <TextField
                    id="payee"
                    name="payee"
                    value={formData.payee || ''}
                    onChange={handleChange}
                    variant="outlined"
                    sx={{
                      width: '100px',
                      '& .MuiOutlinedInput-root': {
                        height: '40px',
                        '& fieldset': { borderColor: '#ccc' },
                        '&:hover fieldset': { borderColor: '#1976d2' },
                        '&.Mui-focused fieldset': { borderColor: '#1976d2' },
                      },
                      '& .MuiOutlinedInput-input': { padding: '8px' },
                    }}
                    required
                  />
                </Box>
              </Grid>

              {/* Amount */}
              <Grid item xs={12} sm={6}>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    mt: -1,
                  }}
                >
                  <label
                    htmlFor="amount"
                    style={{
                      marginBottom: '6px',
                      fontWeight: 500,
                      fontSize: '14px',
                      color: '#333',
                    }}
                  >
                    Amount
                  </label>
                  <TextField
                    id="amount"
                    name="amount"
                    type="number"
                    value={formData.amount || ''}
                    onChange={handleChange}
                    variant="outlined"
                    sx={{
                      width: '100px',
                      '& .MuiOutlinedInput-root': {
                        height: '40px',
                        '& fieldset': { borderColor: '#ccc' },
                        '&:hover fieldset': { borderColor: '#1976d2' },
                        '&.Mui-focused fieldset': { borderColor: '#1976d2' },
                      },
                      '& .MuiOutlinedInput-input': { padding: '8px' },
                    }}
                    required
                  />
                </Box>
              </Grid>

              {/* Receipt Upload */}
              <Grid item xs={12} sm={6}>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    mt: -1,
                  }}
                >
                  <label
                    htmlFor="receipt"
                    style={{
                      marginBottom: '6px',
                      fontWeight: 500,
                      fontSize: '14px',
                      color: '#333',
                    }}
                  >
                    Receipt Photo
                  </label>
                  <Button
                    variant="outlined"
                    component="label"
                    sx={{ width: '200px' }}
                  >
                    {formData.receiptPhoto
                      ? 'Change Receipt Photo'
                      : 'Upload Receipt Photo'}
                    <input type="file" hidden onChange={handleFileChange} />
                  </Button>
                  {formData.receiptPhoto && (
                    <Typography mt={1}>{formData.receiptPhoto.name}</Typography>
                  )}
                </Box>
              </Grid>
            </Grid>

            <Box mt={3} ml={115}>
              <Button type="submit" variant="contained" color="primary">
                {editId ? 'Update Expense' : 'Add Expense'}
              </Button>
            </Box>
          </form>

          <div style={{ height: 400, width: '100%', marginTop: '20px' }}>
            <DataGrid
              rows={expenses}
              columns={expenseColumns}
              getRowId={(row) => row._id}
              pageSizeOptions={[5, 10]}
            />
          </div>
        </Paper>
      )}

      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
    </Box>
  );
};

export default Expenses;
