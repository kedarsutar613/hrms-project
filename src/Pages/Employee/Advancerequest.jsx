import React, { useState, useEffect } from "react";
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
} from "@mui/material";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AdvancesService } from "../../API/Employee/Advances.service";

const advancesService = new AdvancesService();

function Advancerequest() {
  const [advanceList, setAdvanceList] = useState([]);
  const [loading, setLoading] = useState(false);

  // ✅ Fetch advance requests for team
  const fetchAdvancesTeam = async () => {
    try {
      setLoading(true);
      const response = await advancesService.getAdvancesteam();
      console.log("📦 Raw API Response:", response);

      const data =
        Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.data)
          ? response.data.data
          : [];

      console.log("✅ Final Parsed Data:", data);
      setAdvanceList(data);
    } catch (err) {
      console.error("❌ Error fetching advance requests:", err);
      toast.error("Failed to fetch advance requests");
      setAdvanceList([]);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Update advance request status (Accept / Reject)
  const handleStatusUpdate = async (id, status) => {
    try {
      const payload = { status }; // backend expects { status: "Approved" } or "Rejected"
      const response = await advancesService.updateAdvanceStatus(id, payload);

      console.log("✅ Status updated:", response);
      toast.success(`Advance ${status.toLowerCase()} successfully!`);

      fetchAdvancesTeam(); // refresh table after update
    } catch (err) {
      console.error("❌ Error updating status:", err);
      toast.error("Failed to update advance status");
    }
  };

  useEffect(() => {
    fetchAdvancesTeam();
  }, []);

  return (
    <Box sx={{ p: 3 }}>
      <ToastContainer position="top-right" autoClose={3000} />
      <Typography variant="h4" gutterBottom mt={-5} fontWeight="bold">
        Team Advance Requests
      </Typography>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : advanceList.length > 0 ? (
        <TableContainer component={Paper} sx={{ borderRadius: 2, mt: 2 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><b>Employee Name</b></TableCell>
                <TableCell><b>Amount</b></TableCell>
                <TableCell><b>Reason</b></TableCell>
                <TableCell><b>Status</b></TableCell>
                <TableCell align="center"><b>Actions</b></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {advanceList.map((item) => (
                <TableRow key={item._id}>
                  <TableCell>{item.employeeId?.name || "N/A"}</TableCell>
                  <TableCell>₹{item.amount}</TableCell>
                  <TableCell>{item.reason}</TableCell>
                  <TableCell>{item.status}</TableCell>
                  <TableCell align="center">
                    <Button
                      variant="contained"
                      color="success"
                      size="small"
                      sx={{ mr: 1 }}
                      disabled={item.status === "Approved"}
                      onClick={() => handleStatusUpdate(item._id, "Approved")}
                    >
                      Accept
                    </Button>
                    <Button
                      variant="contained"
                      color="error"
                      size="small"
                      disabled={item.status === "Rejected"}
                      onClick={() => handleStatusUpdate(item._id, "Rejected")}
                    >
                      Reject
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Typography sx={{ mt: 2 }}>No advance requests found.</Typography>
      )}
    </Box>
  );
}

export default Advancerequest;
