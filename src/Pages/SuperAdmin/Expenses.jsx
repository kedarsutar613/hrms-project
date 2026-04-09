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
import CommonPageLayout from "../HR/CommonPageLayout";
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
 <CommonPageLayout title={editId ? "Update Expense" : "Add Expense"}>

  {view === "form" && (
    <>
      <form onSubmit={handleSubmit}>
        <Grid container spacing={2}>

          {/* Firm */}
          <Grid item xs={12} sm={6} md={4}>
            <Typography mb={1}>Firm</Typography>
            <TextField
              select
              fullWidth
              name="firm"
              value={formData.firm || ""}
              onChange={handleChange}
              size="small"
              sx={{ '& .MuiInputBase-root': { height: 40 } }}
              required
            >
              <MenuItem value="">Select Firm</MenuItem>
              {firms.map((firm) => (
                <MenuItem key={firm._id} value={firm._id}>
                  {firm.companyName}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* Category */}
         <Grid item xs={12} sm={6} md={4}>
  <Typography mb={1} fontWeight={500}>
    Category
  </Typography>

  <TextField
    select
    name="category"
    value={formData.category || ""}
    onChange={handleChange}
    size="small"
    sx={{
      width: 200, // ✅ fixed width
      '& .MuiInputBase-root': {
        height: 40
      },
      '& .MuiSelect-select': {
        display: "flex",
        alignItems: "center"
      }
    }}
    SelectProps={{
      MenuProps: {
        disablePortal: true,
        PaperProps: {
          sx: {
            maxHeight: 250,
            width: 200 // ✅ dropdown same width
          }
        },
        anchorOrigin: {
          vertical: "bottom",
          horizontal: "left"
        },
        transformOrigin: {
          vertical: "top",
          horizontal: "left"
        }
      }
    }}
    required
  >
    <MenuItem value="">Select Category</MenuItem>

    {[
      "Rent","Utilities","Salaries","Marketing",
      "Office Supplies","Travel","Maintenance","Other"
    ].map((option) => (
      <MenuItem key={option} value={option}>
        {option}
      </MenuItem>
    ))}
  </TextField>
</Grid>

          {/* Date */}
          <Grid item xs={12} sm={6} md={4}>
            <Typography mb={1}>Date</Typography>
            <TextField
              type="date"
              fullWidth
              name="date"
              value={formData.date || ""}
              onChange={handleChange}
              size="small"
              sx={{ '& .MuiInputBase-root': { height: 40 } }}
              InputLabelProps={{ shrink: true }}
              required
            />
          </Grid>

          {/* Payee */}
          <Grid item xs={12} sm={6} md={4}>
            <Typography mb={1}>Payee</Typography>
            <TextField
              fullWidth
              name="payee"
              value={formData.payee || ""}
              onChange={(e) => {
                const value = e.target.value;
                if (/^[a-zA-Z0-9\s.&-]*$/.test(value)) handleChange(e);
              }}
              error={
                formData.payee &&
                !/^[a-zA-Z0-9\s.&-]{3,50}$/.test(formData.payee)
              }
              helperText={
                formData.payee &&
                !/^[a-zA-Z0-9\s.&-]{3,50}$/.test(formData.payee)
                  ? "Enter valid Payee name"
                  : ""
              }
              size="small"
              sx={{ '& .MuiInputBase-root': { height: 40 } }}
              required
            />
          </Grid>

          {/* Amount */}
          <Grid item xs={12} sm={6} md={4}>
            <Typography mb={1}>Amount</Typography>
            <TextField
              type="number"
              fullWidth
              name="amount"
              value={formData.amount || ""}
              onChange={handleChange}
              size="small"
              sx={{ '& .MuiInputBase-root': { height: 40 } }}
              required
            />
          </Grid>

          {/* Receipt */}
          <Grid item xs={12} sm={6} md={4}>
            <Typography mb={1}>Receipt Photo</Typography>
            <Button
              variant="outlined"
              component="label"
              fullWidth
              sx={{ height: 40, justifyContent: "flex-start" }}
            >
              {formData.receiptPhoto
                ? "Change Receipt"
                : "Upload Receipt"}
              <input type="file" hidden onChange={handleFileChange} />
            </Button>

            {formData.receiptPhoto && (
              <Typography variant="caption" mt={0.5} display="block">
                {formData.receiptPhoto.name}
              </Typography>
            )}
          </Grid>

        </Grid>

        {/* BUTTON */}
        <Box
          mt={3}
          display="flex"
          justifyContent={{ xs: "center", sm: "flex-end" }}
        >
          <Button
            type="submit"
            variant="contained"
            sx={{
              px: 4,
              height: 40,
              width: { xs: "100%", sm: "auto" }
            }}
          >
            {editId ? "Update" : "Save"}
          </Button>
        </Box>
      </form>

      {/* TABLE */}
      <Box mt={3} sx={{ height: { xs: 300, sm: 400 }, width: "100%" }}>
        <DataGrid
          rows={expenses}
          columns={expenseColumns}
          getRowId={(row) => row._id}
          pageSizeOptions={[5, 10]}
        />
      </Box>
    </>
  )}

  <ToastContainer position="top-right" autoClose={3000} hideProgressBar />

</CommonPageLayout>
  );
};

export default Expenses;
