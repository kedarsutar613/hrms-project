import React, { useEffect, useState } from 'react';
import {
  TextField,
  MenuItem,
  Box,
  Typography,
  Button,
  DialogTitle,
  DialogContent,
} from '@mui/material';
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
  const [loading, setLoading] = useState(false);
  const [leaveBalance, setLeaveBalance] = useState({});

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
      const response = await leaveRequestService.getMyLeaveRequestsById(leaveTypeId);
      const data = response?.data || response || {};
      setLeaveBalance(data);
    } catch (err) {
      console.error('❌ Error fetching leave balance:', err);
    }
  };

  useEffect(() => {
    fetchLeaveTypes();
    fetchLeaveRequests();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'fromDate' || name === 'toDate') {
      const selectedDate = new Date(value);
      if (selectedDate.getDay() === 0) {
        toast.error("Sunday is not allowed");
        return;
      }
    }

    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      if (name === 'leaveType') {
        updated.numberOfDays = leaveBalance?.remaining ?? 0;
      }

      if (updated.fromDate && updated.toDate) {
        const from = new Date(updated.fromDate);
        const to = new Date(updated.toDate);
        if (!isNaN(from) && !isNaN(to) && to >= from) {
          let count = 0;
          let current = new Date(from);
          while (current <= to) {
            if (current.getDay() !== 0) count++;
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
      await leaveRequestService.addLeaveRequest(formData);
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

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this request?')) return;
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
      renderCell: (params) => params.row?.leaveType?.title || '-',
    },
    {
      field: 'fromDate',
      headerName: 'From',
      flex: 1,
      renderCell: (params) =>
        params.value ? new Date(params.value).toLocaleDateString('en-CA') : '',
    },
    {
      field: 'toDate',
      headerName: 'To',
      flex: 1,
      renderCell: (params) =>
        params.value ? new Date(params.value).toLocaleDateString('en-CA') : '',
    },
    { field: 'numberOfDays', headerName: 'Days', flex: 1 },
    { field: 'description', headerName: 'Description', flex: 1 },
    { field: 'status', headerName: 'Status', flex: 1 },
  ];

  const fieldSx = {
    '& .MuiInputBase-root': { height: '40px' },
    '& .MuiOutlinedInput-input': { padding: '8px' },
  };

  return (
    <CommonPageLayout title={"Request Leave"}>
      <form onSubmit={handleSubmit}>

        {/* ── All fields in one row ── */}
        <Box display="flex" flexWrap="wrap" gap={2} alignItems="flex-end">

          {/* Leave Type */}
          <Box>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Leave Type<span style={{ color: 'red' }}>*</span>
            </Typography>
            <TextField
              select
              name="leaveType"
              value={formData.leaveType}
              onChange={(e) => {
                handleChange(e);
                fetchLeaveRequestsById(e.target.value);
              }}
              variant="outlined"
              sx={{ width: '160px', ...fieldSx }}
              required
            >
              <MenuItem value="">Select</MenuItem>
              {leaveTypes.map((lt) => (
                <MenuItem key={lt._id} value={lt._id}>
                  {lt.title}
                </MenuItem>
              ))}
            </TextField>
          </Box>

          {/* Description */}
          <Box>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Description<span style={{ color: 'red' }}>*</span>
            </Typography>
            <TextField
              name="description"
              value={formData.description}
              onChange={handleChange}
              variant="outlined"
              sx={{ width: '220px', ...fieldSx }}
              required
            />
          </Box>

          {/* From Date */}
          <Box>
            <Typography variant="body2" sx={{ mb: 1 }}>
              From Date<span style={{ color: 'red' }}>*</span>
            </Typography>
            <TextField
              type="date"
              name="fromDate"
              value={formData.fromDate}
              onChange={handleChange}
              inputProps={{ min: new Date().toISOString().split("T")[0] }}
              variant="outlined"
              InputLabelProps={{ shrink: true }}
              sx={{ width: '150px', ...fieldSx }}
              required
            />
          </Box>

          {/* To Date */}
          <Box>
            <Typography variant="body2" sx={{ mb: 1 }}>
              To Date<span style={{ color: 'red' }}>*</span>
            </Typography>
            <TextField
              type="date"
              name="toDate"
              value={formData.toDate}
              onChange={handleChange}
              inputProps={{
                min: formData.fromDate || new Date().toISOString().split("T")[0],
              }}
              variant="outlined"
              InputLabelProps={{ shrink: true }}
              sx={{ width: '150px', ...fieldSx }}
              required
            />
          </Box>

          {/* Number of Days */}
          <Box>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Number of Days
            </Typography>
            <TextField
              name="numberOfDays"
              value={formData.numberOfDays}
              variant="outlined"
              InputProps={{ readOnly: true }}
              sx={{ width: '110px', ...fieldSx }}
            />
          </Box>

          {/* Remaining Days */}
          <Box>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Remaining Days
            </Typography>
            <TextField
              value={leaveBalance?.remaining ?? 0}
              variant="outlined"
              InputProps={{ readOnly: true }}
              sx={{ width: '110px', ...fieldSx }}
            />
          </Box>

        </Box>

        {/* ── Save button at bottom right ── */}
        <Box display="flex" justifyContent="flex-end" mt={2}>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            sx={{ height: '40px', px: 4 }}
          >
            {loading ? 'Submitting...' : 'Save'}
          </Button>
        </Box>

      </form>

      {/* Leave Request Table */}
      <DialogTitle>Leave Request</DialogTitle>
      <DialogContent dividers>
        <Box sx={{ height: 350, width: '100%', mt: 2 }}>
          <DataGrid
            rows={leaveRequests.map((row) => ({ id: row._id, ...row }))}
            columns={columns}
            pageSize={10}
            rowsPerPageOptions={[10, 20, 50]}
            disableSelectionOnClick
          />
        </Box>
      </DialogContent>

      <ToastContainer position="top-right" autoClose={3000} />
    </CommonPageLayout>
  );
}

export default HRLeaverequests;