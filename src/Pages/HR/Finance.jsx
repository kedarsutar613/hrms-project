import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Grid,
  TextField,
  Button,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
} from "@mui/material";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { EmployeService } from "../../API/HR Services/Employee.service";
import { ClaimsService } from "../../API/HR Services/Finance.service";
import { Edit, Delete, Visibility } from "@mui/icons-material";

const employeService = new EmployeService();
const claimsService = new ClaimsService();

function Finance({ editData: initialEditData }) {
  const [employees, setEmployees] = useState([]);
  const [claims, setClaims] = useState([]);
  const [formData, setFormData] = useState({
    
    claimId: "",
    employeeId: "",
    category: "",
    amount: "",
    status: "",
    proof: null,
    description: "",
  });
  const [openListModal, setOpenListModal] = useState(false);

  // Populate form if editing
  useEffect(() => {
    if (initialEditData) {
      setFormData({
        // _id: initialEditData._id || "",
        claimId: initialEditData.claimId || "",
        employeeId: initialEditData.employeeId?._id || "",
        category: initialEditData.category || "",
        amount: initialEditData.amount || "",
        status: initialEditData.status || "",
        proof: null,
        description: initialEditData.description || "",
      });
    }
  }, [initialEditData]);

  // Fetch employees
  const fetchEmployees = async () => {
    try {
      const response = await employeService.getEmploye();
      const data = response?.data || response;
      setEmployees(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error("Error fetching employees:", err);
    }
  };

  // Fetch all claims
  const fetchClaims = async () => {
    try {
      const response = await claimsService.getClaims();
      const data = response?.data || response;
      console.log("Fetched claims:", data);
      setClaims(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error("Error fetching claims:", err);
    }
  };

  useEffect(() => {
    fetchEmployees();
    fetchClaims();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setFormData((prev) => ({ ...prev, [name]: files[0] }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = new FormData();
      Object.keys(formData).forEach((key) => {
        if (formData[key] !== null) payload.append(key, formData[key]);
      });

      if (formData._id) {
        await claimsService.updateClaim(formData._id, payload);
        toast.success("Finance claim updated successfully!");
      } else {
        await claimsService.addClaim(payload);
        toast.success("Finance claim added successfully!");
        setFormData({
          _id: "",
          claimId: "",
          employeeId: "",
          category: "",
          amount: "",
          status: "",
          proof: null,
          description: "",
        });
      }
      fetchClaims();
    } catch (err) {
      console.error("Error submitting claim:", err);
      toast.error("Failed to submit finance claim!");
    }
  };

  const handleEdit = (claim) => {
    setFormData({
      _id: claim._id,
      claimId: claim.claimId,
      employeeId: claim.employeeId?._id || "",
      category: claim.category,
      amount: claim.amount,
      status: claim.status,
      proof: null,
      description: claim.description,
    });
    setOpenListModal(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this claim?")) {
      try {
        await claimsService.deleteClaim(id);
        toast.success("Claim deleted successfully!");
        fetchClaims();
      } catch (err) {
        console.error("Delete error:", err);
        toast.error("Failed to delete claim");
      }
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: "auto" }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5"></Typography>
        <Button variant="outlined" onClick={() => setOpenListModal(true)}>
          View All Finance Claim
        </Button>
      </Box>

      <Typography variant="h5" >
        Finance Claim Form
      </Typography>
      <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {/* Claim ID */}
            <Grid item xs={12} sm={6}>
                  <label style={{ marginBottom: "8px", display: "block" }}>Claim ID</label>
              <TextField
                
                fullWidth
                name="claimId"
                value={formData.claimId}
                onChange={handleChange}
                required
                sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
              />
            </Grid>

            {/* Employee Dropdown */}
            <Grid item xs={12} sm={6}>
                <label style={{ marginBottom: "8px", display: "block" }}>Employee Name</label>
              <TextField
                select
                
                fullWidth
                name="employeeId"
                value={formData.employeeId}
                onChange={handleChange}
                required
                sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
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
                 <label style={{ marginBottom: "8px", display: "block" }}>Category</label>
              <TextField
                select
                
                fullWidth
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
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
                 <label style={{ marginBottom: "8px", display: "block" }}>Amount</label>
              <TextField
        
                type="number"
                fullWidth
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                required
                sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
              />
            </Grid>

            {/* Status */}
            <Grid item xs={12} sm={6}>
                 <label style={{ marginBottom: "8px", display: "block" }}>Status</label>
              <TextField
                select
              
                fullWidth
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
                sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
              >
                <MenuItem value="">Select Status</MenuItem>
                {["Pending", "Approved", "Rejected"].map((status) => (
                  <MenuItem key={status} value={status}>
                    {status}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Proof Upload */}
            <Grid item xs={12} sm={6}> <label style={{ marginBottom: "8px", display: "block" }}>Proof (Upload)</label>
              <TextField
                type="file"
               
                name="proof"
                inputProps={{ accept: "image/*,application/pdf" }}
                onChange={handleChange}
                fullWidth
                sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
              />
            </Grid>

            {/* Description */}
           <Grid item xs={12}>
  <label style={{ marginBottom: "8px", display: "block" }}>Description</label>
  <TextField
    multiline
    rows={3}
    fullWidth
    name="description"
    value={formData.description}
    onChange={handleChange}
    sx={{
      width: "330px",
      "& .MuiOutlinedInput-input": { padding: "8px" },
    }}
  />
</Grid>


            {/* Submit Button */}
            <Grid item xs={12}>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                sx={{ mt: 3, width: '200px', height: '50px', ml: 100 }}
              >
                {formData._id ? "Update Claim" : "Submit Claim"}
              </Button>
            </Grid>
          </Grid>
        </form>
        <ToastContainer position="top-right" autoClose={3000} />
      </Paper>

      {/* View All Claims Dialog */}
      <Dialog open={openListModal} onClose={() => setOpenListModal(false)} maxWidth="md" fullWidth>
        <DialogTitle>All Finance Claims</DialogTitle>
        <DialogContent>
          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Claim ID</TableCell>
                  <TableCell>Employee</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Proof</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
             <TableBody>
  {claims.map((claim) => (
    <TableRow key={claim._id}>
      <TableCell>{claim.claimId}</TableCell>
      <TableCell>{claim.employeeId?.name}</TableCell>
      <TableCell>{claim.category}</TableCell>
      <TableCell>{claim.amount}</TableCell>
      <TableCell>{claim.status}</TableCell>
         <TableCell>
        {claim.proof ? (
          <a
          
            href={`https://backend.revo.co.in${claim.proof.replace(/^public[\\/]+/, '/')}`}
            target="_blank"
            rel="noreferrer"
            style={{ color: '#1976d2', textDecoration: 'none', fontWeight: 500 }}
          >
            View Proof
          </a>
        ) : (
          <Typography color="textSecondary">No File</Typography>
        )}
      </TableCell>

      <TableCell>{claim.description}</TableCell>
      <TableCell>
        <IconButton onClick={() => handleEdit(claim)} color="primary">
          <Edit />
        </IconButton>
        <IconButton onClick={() => handleDelete(claim._id)} color="error">
          <Delete />
        </IconButton>
      </TableCell>
    </TableRow>
  ))}

  {claims.length === 0 && (
    <TableRow>
      <TableCell colSpan={7}>
        <Typography align="center">No claims found</Typography>
      </TableCell>
    </TableRow>
  )}
</TableBody>

            </Table>
          </TableContainer>
        </DialogContent>
      </Dialog>
    </Box>
  );
}

export default Finance;
