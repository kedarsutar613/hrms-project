import React, { useEffect, useState } from 'react';
import {
  TextField,
  MenuItem,
  Box,
  Typography,
  Button,
  Paper,
  Grid,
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
  Card,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { LeaveService } from '../../API/HR Services/Leave.service';
import { LeaverequestService } from '../../API/Employee/leaveRequest.service';
import { DataGrid } from '@mui/x-data-grid';
import CommonPageLayout from "../HR/CommonPageLayout";
const leaveService = new LeaveService();
const leaveRequestService = new LeaverequestService();

function HRLeaverequests() {
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [openListModal, setOpenListModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [leaveBalance, setLeaveBalance] = useState({});
  const [showRequests, setShowRequests] = useState(false);

  const [formData, setFormData] = useState({
    leaveType: '',
    description: '',
    fromDate: '',
    toDate: '',
    numberOfDays: 0,
  });
  const fetchLeaveTypes = async () => {
    try {
      const response = await leaveService.getLeaves();

      let data = [];

      if (Array.isArray(response?.data)) {
        data = response.data;
      } else if (Array.isArray(response?.data?.data)) {
        data = response.data.data;
      } else if (Array.isArray(response)) {
        data = response;
      }

      setLeaveTypes(data);
    } catch (err) {
      console.error('❌ Error fetching leave types:', err);
      toast.error('Failed to load leave types');
    }
  };

  const fetchLeaveRequests = async () => {
    try {
      const response = await leaveRequestService.getMyLeaveRequests();

      const data = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.data)
            ? response.data.data
            : [];

      setLeaveRequests(data);
    } catch (err) {
      console.error('❌ Error fetching leave requests:', err);
    }
  };

  const fetchLeaveRequestsById = async (leaveTypeId) => {
    if (!leaveTypeId) return;

    try {
      const response =
        await leaveRequestService.getMyLeaveRequestsById(leaveTypeId);

      // store as object, no array
      const data = response?.data || response || {};
      setLeaveBalance(data);
    } catch (err) {
      console.error('❌ Error fetching leave balance:', err);
    }
  };

  useEffect(() => {
    fetchLeaveTypes();
    fetchLeaveRequestsById();
    fetchLeaveRequests();
  }, []);

const handleChange = (e) => {
  const { name, value } = e.target;

  // ✅ check Sunday
  if (name === 'fromDate' || name === 'toDate') {
    const selectedDate = new Date(value);

    if (selectedDate.getDay() === 0) {
      toast.error("Sunday is not allowed");

      return; // ❌ block update
    }
  }

  setFormData((prev) => {
    const updated = { ...prev, [name]: value };

    // leave type logic
    if (name === 'leaveType') {
      updated.numberOfDays = leaveBalance?.remaining ?? 0;
    }

    // ✅ exclude Sunday in calculation
    if (updated.fromDate && updated.toDate) {
      const from = new Date(updated.fromDate);
      const to = new Date(updated.toDate);

      if (!isNaN(from) && !isNaN(to) && to >= from) {
        let count = 0;
        let current = new Date(from);

        while (current <= to) {
          if (current.getDay() !== 0) {
            count++;
          }
          current.setDate(current.getDate() + 1);
        }

        updated.numberOfDays = count;
      } else {
        updated.numberOfDays = 0;
      }
    }

    return updated;
  });
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await leaveRequestService.addLeaveRequest(formData);
      toast.success('Leave request submitted successfully!');
      setFormData({
        leaveType: '',
        description: '',
        fromDate: '',
        toDate: '',
        numberOfDays: 0,
      });
      fetchLeaveRequests();
    } catch (err) {
      console.error('❌ Error submitting leave:', err);
      toast.error('Error submitting leave request!');
    } finally {
      setLoading(false);
    }
  };

  // ✅ Cancel leave request
  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this request?'))
      return;
    try {
      await leaveRequestService.cancelLeaveRequest(id);
      toast.success('Leave request cancelled!');
      fetchLeaveRequests();
    } catch (err) {
      console.error('❌ Error cancelling leave:', err);
      toast.error('Failed to cancel leave request!');
    }
  };

  const columns = [
    {
      field: 'leaveType',
      headerName: 'Leave Type',
      flex: 1,
      renderCell: (params) => {
        return params.row?.leaveType?.title || '-';
      },
    },

    {
      field: 'fromDate',
      headerName: 'From',
      flex: 1,
      renderCell: (params) => {
        const date = params.value;
        if (!date) return '';
        const formattedDate = new Date(date).toLocaleDateString('en-CA'); // 'en-CA' gives YYYY-MM-DD format
        return formattedDate;
      },
    },
    {
      field: 'toDate',
      headerName: 'To',
      flex: 1,
      renderCell: (params) => {
        const date = params.value;
        if (!date) return '';
        const formattedDate = new Date(date).toLocaleDateString('en-CA'); // 'en-CA' gives YYYY-MM-DD format
        return formattedDate;
      },
    },
    {
      field: 'numberOfDays',
      headerName: 'Days',
      flex: 1,
    },
    {
      field: 'description',
      headerName: 'Description',
      flex: 1,
    },
    {
      field: 'status',
      headerName: 'Status',
      flex: 1,
    },
  ];

  return (
   <CommonPageLayout title={ "Request Leave"}>
      {/* Header */}
      {/* <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h4" fontWeight="bold">
          Request Leave
        </Typography>
      </Box> */}

      {/* Form Section */}
      {/* <Paper elevation={3} sx={{ p: 3, borderRadius: 1 }}> */}
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} alignItems="center">
            {/* Leave Type */}
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Leave Type<span style={{ color: 'red' }}>*</span>
              </Typography>
              <TextField
                select
                fullWidth
                name="leaveType"
                value={formData.leaveType}
                onChange={(e) => {
                  handleChange(e);
                  fetchLeaveRequestsById(e.target.value); // 🔥 pass ID here
                }}
                variant="outlined"
                sx={{
                  width: '230px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
                required
              >
                {/* Default option */}
                <MenuItem value="">Select Leave Type</MenuItem>

                {/* Dynamically show fetched leave types */}
                {leaveTypes.map((lt) => (
                  <MenuItem key={lt._id} value={lt._id}>
                    {lt.title}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Description */}
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Description<span style={{ color: 'red' }}>*</span>
              </Typography>
              <TextField
                fullWidth
                name="description"
                value={formData.description}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '330px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
                required
              />
            </Grid>

            {/* From Date */}
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                From Date<span style={{ color: 'red' }}>*</span>
              </Typography>
              <TextField
                fullWidth
                type="date"
                name="fromDate"
                value={formData.fromDate}
                onChange={handleChange}
                  inputProps={{
    min: new Date().toISOString().split("T")[0], // ❌ no past
  }}
                variant="outlined"
                sx={{
                  width: '150px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>

            {/* To Date */}
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                To Date<span style={{ color: 'red' }}>*</span>
              </Typography>
              <TextField
                fullWidth
                type="date"
                name="toDate"
                value={formData.toDate}
                onChange={handleChange}
                inputProps={{
    min: formData.fromDate || new Date().toISOString().split("T")[0],
  }}
                variant="outlined"
                sx={{
                  width: '150px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>

            {/* Number of Days */}
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Number of Days
              </Typography>
              <TextField
                fullWidth
                name="numberOfDays"
                value={formData.numberOfDays}
                variant="outlined"
                InputProps={{ readOnly: true }}
                sx={{
                  width: '100px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Grid>
            {/* Number of Days */}
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Remaining Days
              </Typography>

              <TextField
                fullWidth
                value={leaveBalance?.remaining ?? 0}
                variant="outlined"
                InputProps={{ readOnly: true }}
                sx={{
                  width: '100px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Grid>
          </Grid>

          <Box display="flex" justifyContent="flex-end" mt={3}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              sx={{ mt: -5, px: 5, py: 1 }}
            >
              {loading ? 'Submitting...' : 'Save'}
            </Button>
          </Box>
        </form>
        <DialogTitle>Leave Request</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ height: 350, width: '100%', mt: 2 }}>
            <DataGrid
              rows={leaveRequests.map((row) => ({
                id: row._id,
                ...row,
              }))}
              columns={columns}
              pageSize={10}
              rowsPerPageOptions={[10, 20, 50]}
              disableSelectionOnClick
            />
          </Box>
        </DialogContent>
      {/* </Paper> */}

      <ToastContainer position="top-right" autoClose={3000} />
   </CommonPageLayout>
  );
}

export default HRLeaverequests;
