import React, { useState, useEffect } from "react";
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
} from "@mui/material";
import CancelIcon from "@mui/icons-material/Cancel";
import CheckIcon from "@mui/icons-material/Check";
import { toast } from "react-toastify";
import { ManageLeaveService } from "../../API/Employee/ManageLeave.Service";

const manageLeaveService = new ManageLeaveService();

function Manageleave() {
  const [teamRequests, setTeamRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openRejectDialog, setOpenRejectDialog] = useState(false);
  const [selectedLeaveId, setSelectedLeaveId] = useState(null);
  const [reason, setReason] = useState("");

const fetchTeamRequests = async () => {
  try {
    setLoading(true);
    const response = await manageLeaveService.getTeamrequest();
    console.log("✅ Team Requests API Response:", response);

    // ✅ Fix data extraction
    const data =
      Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
        ? response.data
        : response?.data?.data || [];

    console.log("✅ Extracted Data:", data);
    setTeamRequests(data);
  } catch (err) {
    console.error("❌ Error fetching team requests:", err);
    toast.error("Failed to fetch team requests");
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    fetchTeamRequests();
  }, []);

  // ✅ Approve or Reject leave
  const handleStatusChange = async (id, status, rejectionReason = "") => {
    try {
      await manageLeaveService.updateLeaveStatus(id, {
        status,
        rejectionReason,
      });
      toast.success(`Leave ${status.toLowerCase()} successfully`);
      fetchTeamRequests();
    } catch (err) {
      console.error("❌ Error updating leave:", err);
      toast.error("Failed to update leave status");
    }
  };

  // ✅ Open reject dialog
  const handleOpenRejectDialog = (id) => {
    setSelectedLeaveId(id);
    setReason("");
    setOpenRejectDialog(true);
  };

  // ✅ Confirm reject
  const handleRejectConfirm = async () => {
    if (!reason.trim()) {
      toast.warning("Please enter a rejection reason");
      return;
    }
    if (!selectedLeaveId) return;

    await handleStatusChange(selectedLeaveId, "Rejected", reason);
    setOpenRejectDialog(false);
    setSelectedLeaveId(null);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Team Leave Requests
      </Typography>

      {loading ? (
        <Box display="flex" justifyContent="center" py={5}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: "bold" }}>Employee</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Leave Type</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>From</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>To</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Days</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Description</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Status</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {Array.isArray(teamRequests) && teamRequests.length > 0 ? (
                teamRequests.map((leave) => (
                  <TableRow key={leave._id}>
                    <TableCell>{leave.employeeId?.name || "-"}</TableCell>
                    <TableCell>{leave.leaveType?.title || "-"}</TableCell>
                    <TableCell>{leave.fromDate?.split("T")[0]}</TableCell>
                    <TableCell>{leave.toDate?.split("T")[0]}</TableCell>
                    <TableCell>{leave.numberOfDays}</TableCell>
                    <TableCell>{leave.description}</TableCell>
                    <TableCell>
                      <Typography
                        sx={{
                          color:
                            leave.status === "Approved"
                              ? "green"
                              : leave.status === "Rejected"
                              ? "red"
                              : "orange",
                          fontWeight: "bold",
                        }}
                      >
                        {leave.status}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {leave.status === "Pending" && (
                        <>
                          <IconButton
                            color="success"
                            onClick={() =>
                              handleStatusChange(leave._id, "Approved")
                            }
                          >
                            <CheckIcon />
                          </IconButton>
                          <IconButton
                            color="error"
                            onClick={() =>
                              handleOpenRejectDialog(leave._id)
                            }
                          >
                            <CancelIcon />
                          </IconButton>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    No team leave requests found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* 🗨️ Reject Dialog */}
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
