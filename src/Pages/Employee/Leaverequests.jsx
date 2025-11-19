import React, { useEffect, useState } from "react";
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
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { LeaveService } from "../../API/HR Services/Leave.service";
import { LeaverequestService } from "../../API/Employee/leaveRequest.service";

const leaveService = new LeaveService();
const leaveRequestService = new LeaverequestService();

function Leaverequests() {
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [openListModal, setOpenListModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    leaveType: "",
    description: "",
    fromDate: "",
    toDate: "",
    numberOfDays: 0,
  });
  const fetchLeaveTypes = async () => {
    try {
      const response = await leaveService.getLeaves();
      console.log("✅ Leave Types Response:", response);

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
      console.error("❌ Error fetching leave types:", err);
      toast.error("Failed to load leave types");
    }
  };


  // ✅ Fetch all user's leave requests
  const fetchLeaveRequests = async () => {
    try {
      const response = await leaveRequestService.getMyLeaveRequests();
      console.log("✅ Full API Response:", response);

      // 🟢 Handle all possible formats
      const data = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.data)
            ? response.data.data
            : [];

      console.log("✅ Final Parsed Leave Requests:", data);

      setLeaveRequests(data);
    } catch (err) {
      console.error("❌ Error fetching leave requests:", err);
    }
  };

    // ✅ Fetch all user's leave requests
  const fetchLeavebalance = async () => {
    try {
      const response = await leaveRequestService.getMyLeaveBamnce();
      console.log("✅ Full API aaa:", response);

      // 🟢 Handle all possible formats
      const data = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.data)
            ? response.data.data
            : [];

      console.log("✅ Final Parsed Leave Requests:", data);

      setLeaveRequests(data);
    } catch (err) {
      console.error("❌ Error fetching leave requests:", err);
    }
  };


  useEffect(() => {
    fetchLeaveTypes();
    fetchLeavebalance ();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      // ✅ Auto-calculate number of days if both dates exist
      if (updated.fromDate && updated.toDate) {
        const from = new Date(updated.fromDate);
        const to = new Date(updated.toDate);

        if (!isNaN(from) && !isNaN(to) && to >= from) {
          const diff = Math.ceil((to - from) / (1000 * 60 * 60 * 24)) + 1;
          updated.numberOfDays = diff;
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
      toast.success("Leave request submitted successfully!");
      setFormData({
        leaveType: "",
        description: "",
        fromDate: "",
        toDate: "",
        numberOfDays: 0,
      });
      fetchLeaveRequests();
    } catch (err) {
      console.error("❌ Error submitting leave:", err);
      toast.error("Error submitting leave request!");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Cancel leave request
  const handleCancel = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this request?")) return;
    try {
      await leaveRequestService.cancelLeaveRequest(id);
      toast.success("Leave request cancelled!");
      fetchLeaveRequests();
    } catch (err) {
      console.error("❌ Error cancelling leave:", err);
      toast.error("Failed to cancel leave request!");
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: "auto" }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4" fontWeight="bold">
          Request Leave
        </Typography>
        <Button
          variant="outlined"
          onClick={() => {
            setOpenListModal(true);
            fetchLeaveRequests();
          }}
        >
          View All Requests
        </Button>
      </Box>

      {/* Form Section */}
      <Paper elevation={3} sx={{ p: 3, borderRadius: 1 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} alignItems="center">
            {/* Leave Type */}
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Leave Type<span style={{ color: "red" }}>*</span>
              </Typography>
              <TextField
                select
                fullWidth
                name="leaveType"
                value={formData.leaveType}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: "230px",
                  "& .MuiInputBase-root": { height: "40px" },
                  "& .MuiOutlinedInput-input": { padding: "8px" },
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
                Description<span style={{ color: "red" }}>*</span>
              </Typography>
              <TextField
                fullWidth
                name="description"
                value={formData.description}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: "330px",
                  "& .MuiInputBase-root": { height: "40px" },
                  "& .MuiOutlinedInput-input": { padding: "8px" },
                }}
                required
              />
            </Grid>

            {/* From Date */}
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                From Date<span style={{ color: "red" }}>*</span>
              </Typography>
              <TextField
                fullWidth
                type="date"
                name="fromDate"
                value={formData.fromDate}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: "150px",
                  "& .MuiInputBase-root": { height: "40px" },
                  "& .MuiOutlinedInput-input": { padding: "8px" },
                }}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>

            {/* To Date */}
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                To Date<span style={{ color: "red" }}>*</span>
              </Typography>
              <TextField
                fullWidth
                type="date"
                name="toDate"
                value={formData.toDate}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: "150px",
                  "& .MuiInputBase-root": { height: "40px" },
                  "& .MuiOutlinedInput-input": { padding: "8px" },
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
                  width: "100px",
                  "& .MuiInputBase-root": { height: "40px" },
                  "& .MuiOutlinedInput-input": { padding: "8px" },
                }}
              />
            </Grid>
                <Grid item xs={12} sm={6}>
              <Typography variant="body2" sx={{ mb: 1 }}>
              Remaining Days
              </Typography>
              <TextField
                fullWidth
                name="numberOfDays"
                value={formData.numberOfDays}
                variant="outlined"
                InputProps={{ readOnly: true }}
                sx={{
                  width: "100px",
                  "& .MuiInputBase-root": { height: "40px" },
                  "& .MuiOutlinedInput-input": { padding: "8px" },
                }}
              />
            </Grid>
          </Grid>

          <Box display="flex" justifyContent="flex-end" mt={8}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              sx={{ mt: -5, px: 5, py: 1 }}
            >
              {loading ? "Submitting..." : "Save"}
            </Button>
          </Box>
        </form>
      </Paper>

      {/* All Requests Dialog */}
      <Dialog
        open={openListModal}
        onClose={() => setOpenListModal(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>All Leave Requests</DialogTitle>
        <DialogContent dividers>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: "bold", fontSize: "18px" }}>Leave Type</TableCell>
                  <TableCell sx={{ fontWeight: "bold", fontSize: "18px" }}>From</TableCell>
                  <TableCell sx={{ fontWeight: "bold", fontSize: "18px" }}>To</TableCell>
                  <TableCell sx={{ fontWeight: "bold", fontSize: "18px" }}>Days</TableCell>
                  <TableCell sx={{ fontWeight: "bold", fontSize: "18px" }}>Description</TableCell>
                  <TableCell sx={{ fontWeight: "bold", fontSize: "18px" }}>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {Array.isArray(leaveRequests) && leaveRequests.length > 0 ? (
                  leaveRequests.map((leave) => (
                    <TableRow key={leave._id}>
                      <TableCell>{leave.leaveType?.title || "-"}</TableCell>
                      <TableCell>{leave.fromDate?.split("T")[0]}</TableCell>
                      <TableCell>{leave.toDate?.split("T")[0]}</TableCell>
                      <TableCell>{leave.numberOfDays}</TableCell>
                      <TableCell>{leave.description}</TableCell>
                      <TableCell> {leave.status} </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      No leave requests found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <Box display="flex" justifyContent="flex-end" p={2}>
          <Button onClick={() => setOpenListModal(false)} variant="contained">
            Close
          </Button>
        </Box>
      </Dialog>

      <ToastContainer position="top-right" autoClose={3000} />
    </Box>
  );
}

export default Leaverequests;
