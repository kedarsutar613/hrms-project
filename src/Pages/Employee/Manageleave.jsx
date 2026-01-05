import React, { useState, useEffect } from 'react';
import {
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  IconButton,
  Typography,
  Box,
  CircularProgress,
} from '@mui/material';
import CancelIcon from '@mui/icons-material/Cancel';
import CheckIcon from '@mui/icons-material/Check';
import { toast } from 'react-toastify';
import { ManageLeaveService } from '../../API/Employee/ManageLeave.Service';
import { DataGrid } from '@mui/x-data-grid';
const manageLeaveService = new ManageLeaveService();

function Manageleave() {
  const [teamRequests, setTeamRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openRejectDialog, setOpenRejectDialog] = useState(false);
  const [selectedLeaveId, setSelectedLeaveId] = useState(null);
  const [reason, setReason] = useState('');

  const fetchTeamRequests = async () => {
    try {
      setLoading(true);
      const response = await manageLeaveService.getTeamrequest();
      console.log('✅ Team Requests API Response:', response);

      // ✅ Fix data extraction
      const data = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : response?.data?.data || [];

      console.log('✅ Extracted Data:', data);
      setTeamRequests(data);
    } catch (err) {
      console.error('❌ Error fetching team requests:', err);
      toast.error('Failed to fetch team requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamRequests();
  }, []);

  // ✅ Approve or Reject leave
  const handleStatusChange = async (id, status, rejectionReason = '') => {
    try {
      await manageLeaveService.updateLeaveStatus(id, {
        status,
        rejectionReason,
      });
      toast.success(`Leave ${status.toLowerCase()} successfully`);
      fetchTeamRequests();
    } catch (err) {
      console.error('❌ Error updating leave:', err);
      toast.error('Failed to update leave status');
    }
  };

  // ✅ Open reject dialog
  const handleOpenRejectDialog = (id) => {
    setSelectedLeaveId(id);
    setReason('');
    setOpenRejectDialog(true);
  };

  // ✅ Confirm reject
  const handleRejectConfirm = async () => {
    if (!reason.trim()) {
      toast.warning('Please enter a rejection reason');
      return;
    }
    if (!selectedLeaveId) return;

    await handleStatusChange(selectedLeaveId, 'Rejected', reason);
    setOpenRejectDialog(false);
    setSelectedLeaveId(null);
  };
  const teamColumns = [
    {
      field: 'employee',
      headerName: 'Employee',
      flex: 1,
      renderCell: (params) => {
        return params.row?.employeeId?.name || '-';
      },
    },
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
      renderCell: ({ row }) => (
        <Typography
          sx={{
            color:
              row.status === 'Approved'
                ? 'green'
                : row.status === 'Rejected'
                  ? 'red'
                  : 'orange',
            fontWeight: 'bold',
          }}
        >
          {row.status}
        </Typography>
      ),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 1,
      sortable: false,
      renderCell: ({ row }) =>
        row.status === 'Pending' ? (
          <>
            <IconButton
              color="success"
              onClick={() => handleStatusChange(row._id, 'Approved')}
            >
              <CheckIcon />
            </IconButton>
            <IconButton
              color="error"
              onClick={() => handleOpenRejectDialog(row._id)}
            >
              <CancelIcon />
            </IconButton>
          </>
        ) : (
          '-'
        ),
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 2, fontWeight: 'bold', mt: -4 }}>
        Team Leave Requests
      </Typography>

      {loading ? (
        <Box display="flex" justifyContent="center" py={5}>
          <CircularProgress />
        </Box>
      ) : (
        <Box sx={{ height: 500, width: '100%' }}>
          <DataGrid
            rows={teamRequests.map((leave) => ({
              id: leave._id,
              ...leave,
            }))}
            columns={teamColumns}
            pageSize={10}
            rowsPerPageOptions={[10, 20, 50]}
            disableSelectionOnClick
          />
        </Box>
      )}

      {/* Reject Dialog */}
      <Dialog
        open={openRejectDialog}
        onClose={() => setOpenRejectDialog(false)}
      >
        <DialogTitle>Reject Leave Request</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Rejection Reason"
            fullWidth
            multiline
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Enter rejection reason (e.g., can't accept)"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenRejectDialog(false)}>Cancel</Button>
          <Button
            onClick={handleRejectConfirm}
            color="error"
            variant="contained"
          >
            Reject
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default Manageleave;
