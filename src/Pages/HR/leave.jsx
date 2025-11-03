import React, { useEffect, useState } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  Grid,
  Paper,
  Checkbox,
  FormControlLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,IconButton
} from "@mui/material";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { LeaveService } from "../../API/HR Services/Leave.service";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";


const leaveService = new LeaveService();

const initialLeaveData = {
  title: "",
  annualQuota: "",
  noticePeriodInDays: "",
  isCarryForwardAllowed: false,
};

const Leave = () => {
  const [leaveData, setLeaveData] = useState(initialLeaveData);
  const [openListModal, setOpenListModal] = useState(false);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
const [editingId, setEditingId] = useState(null);

  // ✅ Handle text input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setLeaveData((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ Handle checkbox toggle
  const handleCheckbox = (e) => {
    const { checked } = e.target;
    setLeaveData((prev) => ({ ...prev, isCarryForwardAllowed: checked }));
  };

 const handleSubmit = async (e) => {
  e.preventDefault();

  if (!leaveData.title || !leaveData.annualQuota || !leaveData.noticePeriodInDays) {
    toast.error("Please fill all required fields");
    return;
  }

  const payload = {
    title: leaveData.title,
    annualQuota: Number(leaveData.annualQuota),
    noticePeriodInDays: Number(leaveData.noticePeriodInDays),
    isCarryForwardAllowed: leaveData.isCarryForwardAllowed,
  };

  try {
    if (editingId) {
      await leaveService.updateLeave(editingId, payload);
      toast.success("Leave updated successfully!");
    } else {
      await leaveService.addLeave(payload);
      toast.success("Leave added successfully!");
    }
    setLeaveData(initialLeaveData);
    setEditingId(null);
    fetchLeaves();
  } catch (err) {
    console.error("❌ Error saving leave:", err);
    toast.error("Failed to save leave");
  }
};


 const fetchLeaves = async () => {
  try {
    setLoading(true);
    const response = await leaveService.getLeaves();
    console.log("✅ Full API Response:", response);

    
    const data = Array.isArray(response)
      ? response
      : Array.isArray(response?.data)
      ? response.data
      : Array.isArray(response?.data?.data)
      ? response.data.data
      : [];

    console.log("✅ Final Parsed Leaves:", data);
    setLeaves(data);
  } catch (err) {
    console.error("❌ Error fetching leaves:", err);
  } finally {
    setLoading(false);
  }
};

const handleEdit = (leave) => {
  setLeaveData({
    title: leave.title,
    annualQuota: leave.annualQuota,
    noticePeriodInDays: leave.noticePeriodInDays,
    isCarryForwardAllowed: leave.isCarryForwardAllowed,
  });
  setEditingId(leave._id); // store id to know we’re editing
  setOpenListModal(false);
};

const handleDelete = async (id) => {
  if (window.confirm("Are you sure you want to delete this leave?")) {
    try {
      await leaveService.deleteLeave(id);
      toast.success("Leave deleted successfully!");
      fetchLeaves(); // refresh list
    } catch (err) {
      console.error("❌ Error deleting leave:", err);
      toast.error("Failed to delete leave");
    }
  }
};
  // ✅ Auto-fetch leaves on mount
  useEffect(() => {
    fetchLeaves();
  }, []);

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: "auto" }}>
      {/* Header + Button */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4" fontWeight="bold">
          Add Leave
        </Typography>
      <Button
  variant="outlined"
  onClick={async () => {
    await fetchLeaves(); // ✅ Wait for data
    setOpenListModal(true); // ✅ Then open dialog
  }}
>
  View Leave
</Button>

      </Box>

      {/* Add Leave Form */}
      <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            {/* Title */}
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Leave Title<span style={{ color: "red" }}>*</span>
              </Typography>
              <TextField
                fullWidth
                name="title"
                value={leaveData.title}
                onChange={handleChange}
                variant="outlined"
                required
                sx={{
                  width: "230px",
                  "& .MuiInputBase-root": { height: "40px" },
                  "& .MuiOutlinedInput-input": { padding: "8px" },
                }}
              />
            </Grid>

            {/* Annual Quota */}
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Annual Quota<span style={{ color: "red" }}>*</span>
              </Typography>
              <TextField
                fullWidth
                name="annualQuota"
                type="number"
                value={leaveData.annualQuota}
                onChange={handleChange}
                variant="outlined"
                required
                sx={{
                  width: "230px",
                  "& .MuiInputBase-root": { height: "40px" },
                  "& .MuiOutlinedInput-input": { padding: "8px" },
                }}
              />
            </Grid>

            {/* Notice Period */}
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Notice Period (Days)<span style={{ color: "red" }}>*</span>
              </Typography>
              <TextField
                fullWidth
                name="noticePeriodInDays"
                type="number"
                value={leaveData.noticePeriodInDays}
                onChange={handleChange}
                variant="outlined"
                required
                sx={{
                  width: "230px",
                  "& .MuiInputBase-root": { height: "40px" },
                  "& .MuiOutlinedInput-input": { padding: "8px" },
                }}
              />
            </Grid>

            {/* Carry Forward */}
            <Grid item xs={12} sm={6} mt={3}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={leaveData.isCarryForwardAllowed}
                    onChange={handleCheckbox}
                  />
                }
                label="Carry Forward Allowed"
              />
            </Grid>
          </Grid>

          <Box display="flex" justifyContent="flex-end" mt={3}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              sx={{ px: 6, py: 1.2 }}
            >
              Save
            </Button>
          </Box>
        </form>
      </Paper>

      {/* ✅ Leave List Dialog */}
      <Dialog
        open={openListModal}
        onClose={() => setOpenListModal(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>All Leave Records</DialogTitle>
        <DialogContent dividers>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><b>Title</b></TableCell>
                  <TableCell><b>Annual Quota</b></TableCell>
                  <TableCell><b>Approve Period(Days)</b></TableCell>
                  <TableCell><b>Carry Forward</b></TableCell>
                  <TableCell><b>Action</b></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {leaves.length > 0 ? (
                  leaves.map((leave) => (
                    <TableRow key={leave._id}>
                      <TableCell>{leave.title}</TableCell>
                      <TableCell>{leave.annualQuota}</TableCell>
                      <TableCell>{leave.noticePeriodInDays}</TableCell>
                      <TableCell>
                        {leave.isCarryForwardAllowed ? "Yes" : "No"}
                      </TableCell>
                     <TableCell>
  <IconButton
    color="primary"
    onClick={() => handleEdit(leave)} // ✅ Fills the form with that row’s data
  >
    <EditIcon />
  </IconButton>

  <IconButton
    color="error"
    onClick={() => handleDelete(leave._id)} // ✅ Deletes that leave
  >
    <DeleteIcon />
  </IconButton>
</TableCell>

                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      No Leave Records Found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>

        <Box display="flex" justifyContent="flex-end" p={2}>
          <Button
            onClick={() => setOpenListModal(false)}
            variant="contained"
            color="primary"
          >
            Close
          </Button>
        </Box>
      </Dialog>

      <ToastContainer position="top-right" autoClose={3000} />
    </Box>
  );
};

export default Leave;
