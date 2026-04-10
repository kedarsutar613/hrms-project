import React, { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  CircularProgress,
  Typography,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AdvancesService } from '../../API/Employee/Advances.service';
import CommonPageLayout from "../HR/CommonPageLayout";
const advancesService = new AdvancesService();

function HrAdvancerequest() {
  const [advanceList, setAdvanceList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  // ✅ Fetch advance requests for team
  const fetchAdvancesTeam = async () => {
    try {
      setLoading(true);
      const response = await advancesService.getAdvancesteam();
     console.log('💡 Fetched advance requests response:', response);
      const data = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.data)
            ? response.data.data
            : [];

      setAdvanceList(data);
    } catch (err) {
      console.error('❌ Error fetching advance requests:', err);
      toast.error('Failed to fetch advance requests');
      setAdvanceList([]);
    } finally {
      setLoading(false);
    }
  };
  const handleStatusUpdate = async (id, status) => {
  try {
    const payload = {
      status: status,
    };

    await advancesService.updateAdvanceStatus(id, payload);

    toast.success(`Advance ${status} successfully!`);

    fetchAdvancesTeam(); // refresh table
  } catch (err) {
    console.error("❌ Error updating status:", err);
    toast.error("Failed to update status");
  }
};

  const handleRejectConfirm = async () => {
    try {
      const payload = {
        status: 'Rejected',
        rejectionReason,
      };

      const response = await advancesService.updateAdvanceStatus(
        selectedId,
        payload
      );
      toast.success('Advance rejected successfully!');

      setRejectDialogOpen(false);
      setRejectionReason('');
      setSelectedId(null);

      fetchAdvancesTeam(); // refresh list
    } catch (err) {
      console.error('❌ Error updating status:', err);
      toast.error('Failed to reject advance');
    }
  };

  useEffect(() => {
    fetchAdvancesTeam();
  }, []);

  return (
       <CommonPageLayout title= {' Team Advance Requests'}>
      <ToastContainer position="top-right" autoClose={3000} />
      {/* <Typography variant="h4" gutterBottom mt={-5} fontWeight="bold" ml={-1}>
        Team Advance Requests
      </Typography> */}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : advanceList.length > 0 ? (
        // <TableContainer component={Paper} sx={{ borderRadius: 2, mt: 2 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>
                  <b>Employee Name</b>
                </TableCell>
                <TableCell>
                  <b>Amount</b>
                </TableCell>
                <TableCell>
                  <b>Reason</b>
                </TableCell>
                <TableCell>
                  <b>Status</b>
                </TableCell>
                <TableCell align="center">
                  <b>Actions</b>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {advanceList.map((item) => (
                <TableRow key={item._id}>
             <TableCell>
  {item.employeeId
    ? `${item.employeeId.firstName} ${item.employeeId.lastName}`
    : 'N/A'}
</TableCell>

                  <TableCell>₹{item.amount}</TableCell>
                  <TableCell>{item.reason}</TableCell>
                  <TableCell>{item.status}</TableCell>
                  <TableCell align="center">
                    <Button
                      variant="contained"
                      color="success"
                      size="small"
                      sx={{ mr: 1 }}
                      disabled={item.status === 'Approved'}
                      onClick={() => handleStatusUpdate(item._id, 'Approved')}
                    >
                      Accept
                    </Button>
                    <Button
                      variant="contained"
                      color="error"
                      size="small"
                      disabled={item.status === 'Rejected'}
                      onClick={() => {
                        setSelectedId(item._id);
                        setRejectDialogOpen(true);
                      }}
                    >
                      Reject
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        // </TableContainer>
      ) : (
        <Typography sx={{ mt: 2 }}>No advance requests found.</Typography>
      )}

      <Dialog
        open={rejectDialogOpen}
        onClose={() => setRejectDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Reject Advance</DialogTitle>

        <DialogContent>
          <Typography mb={1}>Please provide a reason for rejection</Typography>

          <TextField
            fullWidth
            multiline
            rows={3}
            placeholder="Enter rejection reason"
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
          />
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => {
              setRejectDialogOpen(false);
              setRejectionReason('');
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            color="error"
            disabled={!rejectionReason.trim()}
            onClick={() => handleRejectConfirm()}
          >
            Confirm Reject
          </Button>
        </DialogActions>
      </Dialog>
    </CommonPageLayout>
  );
}

export default HrAdvancerequest;
