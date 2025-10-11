import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Grid,
  TextField,
  Button,
  MenuItem,
} from "@mui/material";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { EmployeService } from "../../API/HR Services/Employee.service";

const employeService = new EmployeService();

function Finance() {
  const [employees, setEmployees] = useState([]);
  const [formData, setFormData] = useState({
    claimId: "",
    employeeId: "",
    category: "",
    amount: "",
    status: "",
    proof: null,
    description: "",
  });

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setFormData((prev) => ({ ...prev, [name]: files[0] }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Submit form
  const handleSubmit = (e) => {
    e.preventDefault();

    // Prepare form data for API submission
    const payload = new FormData();
    Object.keys(formData).forEach((key) => {
      if (formData[key]) payload.append(key, formData[key]);
    });

    console.log("Submitted data:", formData);
    toast.success("Finance claim submitted successfully!");
  };

  // Fetch employees for dropdown
  const fetchEmployees = async () => {
    try {
      const response = await employeService.getEmploye();
      const data = response?.data || response;
      setEmployees(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error("Error fetching employees:", err);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: "auto" }}>
      <Typography variant="h5" fontWeight="bold" mb={2}>
        Finance Claim Form
      </Typography>
      <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {/* Claim ID */}
            <Grid item xs={12} sm={6}>
              <label htmlFor="claimId" style={{ marginBottom: "8px", display: "block" }}>
                Claim ID
              </label>
              <TextField
                fullWidth
                name="claimId"
                value={formData.claimId}
                onChange={handleChange}
                required
                sx={{
                  width: '330px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Grid>

            {/* Employee Dropdown */}
            <Grid item xs={12} sm={6}>
              <label htmlFor="employeeId" style={{ marginBottom: "8px", display: "block" }}>
                Employee
              </label>
              <TextField
                select
                fullWidth
                name="employeeId"
                value={formData.employeeId}
                onChange={handleChange}
                required
                sx={{
                  width: '330px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              >
                <MenuItem value="">Select Employee</MenuItem>
                {employees.map((emp) => (
                  <MenuItem key={emp._id} value={emp._id}>
                    {emp.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Category */}
            <Grid item xs={12} sm={6}>
              <label htmlFor="category" style={{ marginBottom: "8px", display: "block" }}>
                Category
              </label>
              <TextField
                select
                fullWidth
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                sx={{
                  width: '330px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              >
                <MenuItem value="">Select Category</MenuItem>
                <MenuItem value="Travel">Travel</MenuItem>
                <MenuItem value="Food">Food</MenuItem>
                <MenuItem value="Medical">Medical</MenuItem>
                <MenuItem value="Accommodation">Accommodation</MenuItem>
                <MenuItem value="Office Supplies">Office Supplies</MenuItem>
                <MenuItem value="Other">Other</MenuItem>
              </TextField>
            </Grid>

            {/* Amount */}
            <Grid item xs={12} sm={6}>
              <label htmlFor="amount" style={{ marginBottom: "8px", display: "block" }}>
                Amount
              </label>
              <TextField
                type="number"
                fullWidth
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                required
                sx={{
                  width: '330px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Grid>

            {/* Status */}
            <Grid item xs={12} sm={6}>
              <label htmlFor="status" style={{ marginBottom: "8px", display: "block" }}>
                Status
              </label>
              <TextField
                select
                fullWidth
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
                sx={{
                  width: '330px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              >
                <MenuItem value="">Select Status</MenuItem>
                {['Pending', 'Approved', 'Rejected'].map((status) => (
                  <MenuItem key={status} value={status}>
                    {status}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Proof Upload */}
            <Grid item xs={12} sm={6}>
              <label htmlFor="proof" style={{ marginBottom: "8px", display: "block" }}>
                Proof (Upload)
              </label>
              <TextField
                type="file"
                name="proof"
                inputProps={{ accept: "image/*,application/pdf" }}
                onChange={handleChange}
                fullWidth
                sx={{
                  width: '330px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Grid>

            {/* Description */}
            <Grid item xs={12}>
              <label htmlFor="description" style={{ marginBottom: "8px", display: "block" }}>
                Description
              </label>
              <TextField
                multiline
                rows={3}
                fullWidth
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter description"
                sx={{
                  width: '100%',
                  '& .MuiInputBase-root': { minHeight: '60px', padding: '8px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Grid>

            {/* Submit Button */}
            <Grid item xs={12}>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                sx={{ mt: 4, width: '200px', height: '50px', ml: 80 }}
              >
                Submit Claim
              </Button>
            </Grid>
          </Grid>
        </form>

        <ToastContainer position="top-right" autoClose={3000} />
      </Paper>
    </Box>
  );
}

export default Finance;
