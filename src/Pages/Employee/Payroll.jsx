import React, { useEffect, useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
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
  CircularProgress,
} from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AdvancesService } from '../../API/Employee/Advances.service';
import { DataGrid } from '@mui/x-data-grid';

const advancesService = new AdvancesService();

function Payrolladvance() {
  const [formData, setFormData] = useState({
    amount: '',
    reason: '',
  });
  const [loading, setLoading] = useState(false);
  const [openListModal, setOpenListModal] = useState(false);
  const [advanceList, setAdvanceList] = useState([]);
  const [loadingList, setLoadingList] = useState(false);

  // ✅ Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // ✅ Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.amount || !formData.reason) {
      toast.warning('Please fill in all fields!');
      return;
    }

    try {
      setLoading(true);

      const payload = {
        amount: Number(formData.amount),
        reason: formData.reason,
      };

      const response = await advancesService.addAdvance(payload);
      console.log('✅ Advance Saved:', response);

      toast.success('Advance request submitted successfully!');

      // ✅ Reset form
      setFormData({
        amount: '',
        reason: '',
      });
    } catch (err) {
      console.error('❌ Error submitting advance:', err);
      toast.error('Failed to submit advance request!');
    } finally {
      setLoading(false);
    }
  };

  // ✅ Fetch advances for dialog list
  const fetchAdvance = async () => {
    try {
      setLoadingList(true);
      const response = await advancesService.getAdvances();
      console.log('✅ Advance API Response:', response);

      // Normalize response shape
      const data = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.data)
            ? response.data.data
            : [];

      setAdvanceList(data);
    } catch (err) {
      console.error('❌ Error fetching advances:', err);
      toast.error('Failed to fetch advances');
      setAdvanceList([]);
    } finally {
      setLoadingList(false);
    }
  };

  // ✅ Fetch only once when dialog opens
  useEffect(() => {
    fetchAdvance();
  }, [openListModal]);

  const advanceColumns = [
    {
      field: 'amount',
      headerName: 'Amount (₹)',
      flex: 1,
    },
    {
      field: 'reason',
      headerName: 'Reason',
      flex: 1,
    },
    {
      field: 'status',
      headerName: 'Status',
      flex: 1,
      valueGetter: (params) => params?.row?.status || 'Pending',
    },
  ];

  return (
    <Box
      sx={{
        maxWidth: 1200,
        margin: '40px auto',
        padding: 3,
        mt: 4,
        mr: -4,
        ml: -1,
      }}
    >
      {/* Header + Button */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
        mt={-9}
        ml={-3}
      >
        <Typography variant="h4" fontWeight="bold">
          Advance
        </Typography>
        {/* <Button
          variant="outlined"
          onClick={() => setOpenListModal(true)}
        >
          View Payroll
        </Button> */}
      </Box>

      {/* Form */}
      <Paper elevation={3} sx={{ p: 3, ml: -3 }}>
        <form onSubmit={handleSubmit}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 3,
            }}
          >
            {/* Amount Field */}
            <Box mt={1}>
              <Typography variant="body2">Amount</Typography>
              <TextField
                name="amount"
                type="number"
                value={formData.amount}
                onChange={handleChange}
                required
                sx={{
                  width: '200px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Box>

            {/* Reason Field */}
            <Box>
              <Typography variant="body2">Reason</Typography>
              <TextField
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                multiline
                required
                sx={{
                  width: '300px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Box>

            {/* Save Button */}
            <Button
              variant="contained"
              color="primary"
              type="submit"
              disabled={loading}
              sx={{ height: '40px', mt: 3, ml: 55 }}
            >
              {loading ? 'Saving...' : 'Save'}
            </Button>
          </Box>
        </form>
        <DialogTitle>All Payroll Advances</DialogTitle>
        <DialogContent dividers>
          {loadingList ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
              <CircularProgress />
            </Box>
          ) : advanceList.length > 0 ? (
            <Box sx={{ height: 350, width: '100%' }}>
              <DataGrid
                rows={advanceList.map((item) => ({
                  id: item._id,
                  ...item,
                }))}
                columns={advanceColumns}
                pageSize={10}
                rowsPerPageOptions={[10, 20, 50]}
                disableSelectionOnClick
              />
            </Box>
          ) : (
            <Typography sx={{ p: 2 }}>No advance records found.</Typography>
          )}
        </DialogContent>
      </Paper>

      {/* ✅ Advance List Dialog */}
      {/* <Dialog
  open={openListModal}
  onClose={() => setOpenListModal(false)}
  fullWidth
  maxWidth="md"
>
  <DialogTitle>All Payroll Advances</DialogTitle>

  <DialogContent dividers>
    {loadingList ? (
      <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
        <CircularProgress />
      </Box>
    ) : advanceList.length > 0 ? (
      <Box sx={{ height: 400, width: "100%" }}>
        <DataGrid
          rows={advanceList.map((item) => ({
            id: item._id,
            ...item,
          }))}
          columns={advanceColumns}
          pageSize={10}
          rowsPerPageOptions={[10, 20, 50]}
          disableSelectionOnClick
        />
      </Box>
    ) : (
      <Typography sx={{ p: 2 }}>No advance records found.</Typography>
    )}
  </DialogContent>

  <DialogActions>
    <Button onClick={() => setOpenListModal(false)}>Close</Button>
  </DialogActions>
</Dialog> */}

      {/* ✅ Toast Notifications */}
      <ToastContainer position="top-right" autoClose={3000} />
    </Box>
  );
}

export default Payrolladvance;
