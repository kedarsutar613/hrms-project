import React, { useEffect, useState } from "react";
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
} from "@mui/material";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AdvancesService } from "../../API/Employee/Advances.service";

const advancesService = new AdvancesService();

function Payrolladvance() {
  const [formData, setFormData] = useState({
    amount: "",
    reason: "",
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
      toast.warning("Please fill in all fields!");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        amount: Number(formData.amount),
        reason: formData.reason,
      };

      const response = await advancesService.addAdvance(payload);
      console.log("✅ Advance Saved:", response);

      toast.success("Advance request submitted successfully!");

      // ✅ Reset form
      setFormData({
        amount: "",
        reason: "",
      });
    } catch (err) {
      console.error("❌ Error submitting advance:", err);
      toast.error("Failed to submit advance request!");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Fetch advances for dialog list
  const fetchAdvance = async () => {
    try {
      setLoadingList(true);
      const response = await advancesService.getAdvances();
      console.log("✅ Advance API Response:", response);

      // Normalize response shape
      const data =
        Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.data)
          ? response.data.data
          : [];

      setAdvanceList(data);
    } catch (err) {
      console.error("❌ Error fetching advances:", err);
      toast.error("Failed to fetch advances");
      setAdvanceList([]);
    } finally {
      setLoadingList(false);
    }
  };

  // ✅ Fetch only once when dialog opens
  useEffect(() => {
    if (openListModal) {
      fetchAdvance();
    }
  }, [openListModal]);

  return (
    <Box
      sx={{
        maxWidth: 1200,
        margin: "40px auto",
        padding: 3,
      }}
    >
      {/* Header + Button */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h4" fontWeight="bold">
       Advance
        </Typography>
        <Button
          variant="outlined"
          onClick={() => setOpenListModal(true)}
        >
          View Payroll
        </Button>
      </Box>

      {/* Form */}
      <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
        <form onSubmit={handleSubmit}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 3,
            }}
          >
            {/* Amount Field */}
            <Box>
              <Typography variant="body2">Amount</Typography>
              <TextField
                name="amount"
                type="number"
                value={formData.amount}
                onChange={handleChange}
                required
                sx={{
                  width: "200px",
                  "& .MuiInputBase-root": { height: "40px" },
                  "& .MuiOutlinedInput-input": { padding: "8px" },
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
                  width: "300px",
                  "& .MuiInputBase-root": { height: "40px" },
                  "& .MuiOutlinedInput-input": { padding: "8px" },
                }}
              />
            </Box>

            {/* Save Button */}
            <Button
              variant="contained"
              color="primary"
              type="submit"
              disabled={loading}
              sx={{ height: "40px", mt: 3, ml: 55 }}
            >
              {loading ? "Saving..." : "Save"}
            </Button>
          </Box>
        </form>
      </Paper>

      {/* ✅ Advance List Dialog */}
      <Dialog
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
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell><b>Amount (₹)</b></TableCell>
                    <TableCell><b>Reason</b></TableCell>
                    <TableCell><b>Status</b></TableCell>
                    <TableCell><b>Approver</b></TableCell>
                    <TableCell><b>Date</b></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {advanceList.map((item) => (
                    <TableRow key={item._id}>
                      <TableCell>{item.amount}</TableCell>
                      <TableCell>{item.reason}</TableCell>
                      <TableCell>{item.status || "Pending"}</TableCell>
                      <TableCell>{item.approverId?.name || "-"}</TableCell>
                      <TableCell>
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleString()
                          : "-"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Typography sx={{ p: 2 }}>No advance records found.</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenListModal(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* ✅ Toast Notifications */}
      <ToastContainer position="top-right" autoClose={3000} />
    </Box>
  );
}

export default Payrolladvance;
