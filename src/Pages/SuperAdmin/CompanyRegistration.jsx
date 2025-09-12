import React, { useState, useEffect } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  Grid,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { PlanService } from "../../API/PlanSubcription.Service";
import { CompanyService } from "../../API/Company.Service";

const planService = new PlanService();
const companyService = new CompanyService();

const CompanyManagement = () => {
  const [plans, setPlans] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [companyData, setCompanyData] = useState({
    companyName: "",
    email: "",
    phone: "",
    address: "",
    industry: "",
    plan: "",
    userName: "",
    userEmail: "",
    designation: "",
    password: "",
  });
  const [editId, setEditId] = useState(null);

  // Fetch plans and companies on mount
  useEffect(() => {
    fetchPlans();
    fetchCompanies();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await planService.getPlans();
      const plansArray = response?.data || response;
      setPlans(Array.isArray(plansArray) ? plansArray : []);
    } catch (err) {
      console.error("Error fetching plans:", err.response?.data || err.message);
    }
  };

  const fetchCompanies = async () => {
    try {
      const response = await companyService.getCompanies();
      console.log(response);
      const companiesArray = response?.data || response;
      setCompanies(Array.isArray(companiesArray) ? companiesArray : []);
    } catch (err) {
      console.error("Error fetching companies:", err.response?.data || err.message);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCompanyData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await companyService.updateCompany(editId, companyData);
        setEditId(null);
      } else {
        await companyService.addCompany(companyData);
      }
      setCompanyData({
        companyName: "",
        email: "",
        phone: "",
        address: "",
        industry: "",
        plan: "",
        userName: "",
        userEmail: "",
        designation: "",
        password: "",
      });
      fetchCompanies();
    } catch (err) {
      console.error("Error saving company:", err.response?.data || err.message);
    }
  };

  const handleEdit = (company) => {
    setCompanyData({
      companyName: company.companyName,
      email: company.email,
      phone: company.phone,
      address: company.address,
      industry: company.industry,
      plan: company.plan?._id || company.plan,
      userName: company.userName,
      userEmail: company.userEmail,
      designation: company.designation,
      password: "", // leave empty
    });
    setEditId(company._id);
  };

 const handleDelete = async (id) => {
  // Confirm deletion
  const confirmDelete = window.confirm("Are you sure you want to delete this company?");
  if (!confirmDelete) return;

  try {
    // Call API to delete company
    await companyService.deleteCompany(id);

    // Refresh the company list after deletion
    fetchCompanies();

    // Optional: show success message
    alert("Company deleted successfully!");
  } catch (err) {
    // Log the error and show a user-friendly message
    console.error("Error deleting company:", err.response?.data || err.message);
    alert(err.response?.data?.message || "Failed to delete the company. Please try again.");
  }
};


  return (
    <Box p={3}>
      <Typography variant="h5" mb={2}>
        {editId ? "Update Company" : "Add Company"}
      </Typography>

      {/* Company Form */}
      <form onSubmit={handleSubmit}>
        <Grid container spacing={2} mb={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Company Name"
              name="companyName"
              value={companyData.companyName}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Company Email"
              name="email"
              type="email"
              value={companyData.email}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Phone"
              name="phone"
              value={companyData.phone}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Address"
              name="address"
              value={companyData.address}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Industry"
              name="industry"
              value={companyData.industry}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              select
              label="Select Plan"
              name="plan"
              value={companyData.plan}
              onChange={handleChange}
              fullWidth
              required
            >
              <MenuItem value="">Select Plan</MenuItem>
              {plans.map((plan) => (
                <MenuItem key={plan._id} value={plan._id}>
                  {plan.planName} - ₹{plan.amount}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="User Name"
              name="userName"
              value={companyData.userName}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="User Email"
              name="userEmail"
              type="email"
              value={companyData.userEmail}
              onChange={handleChange}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Designation"
              name="designation"
              value={companyData.designation}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Password"
              name="password"
              type="password"
              value={companyData.password}
              onChange={handleChange}
              fullWidth
              required={!editId}
            />
          </Grid>
        </Grid>

        <Button type="submit" variant="contained" color="primary">
          {editId ? "Update Company" : "Add Company"}
        </Button>
      </form>

      {/* Company Table */}
      <Box mt={4}>
        <Typography variant="h6" mb={2}>
          Company List
        </Typography>

 <Box sx={{ overflowX: "auto" }}> {/* Only table scrolls horizontally */}
  <TableContainer component={Paper} sx={{ minWidth: 900 }}>
    <Table>
      <TableHead>
        <TableRow>
          <TableCell>Company Name</TableCell>
          <TableCell>Email</TableCell>
          <TableCell>Phone</TableCell>
          <TableCell>Address</TableCell>
          <TableCell>Industry</TableCell>
          <TableCell>Plan</TableCell>
          <TableCell>User Name</TableCell>
          <TableCell>User Email</TableCell>
          <TableCell>Designation</TableCell>
          <TableCell
            sx={{ position: "sticky", right: 0, background: "#fff", zIndex: 1 }}
          >
            Actions
          </TableCell>
        </TableRow>
      </TableHead>

      <TableBody>
        {companies.map((company) => (
          <TableRow key={company._id}>
            <TableCell>{company.companyName}</TableCell>
            <TableCell>{company.email}</TableCell>
            <TableCell>{company.phone}</TableCell>
            <TableCell>{company.address}</TableCell>
            <TableCell>{company.industry}</TableCell>
            <TableCell>{company.plan?.planName || company.plan}</TableCell>
            <TableCell>{company.userName}</TableCell>
            <TableCell>{company.userEmail}</TableCell>
            <TableCell>{company.designation}</TableCell>
            <TableCell
              sx={{ position: "sticky", right: 0, background: "#fff", zIndex: 1 }}
            >
              <IconButton color="primary" onClick={() => handleEdit(company)}>
                <EditIcon />
              </IconButton>
              <IconButton color="error" onClick={() => handleDelete(company._id)}>
                <DeleteIcon />
              </IconButton>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </TableContainer>
</Box>

      </Box>
    </Box>
  );
};

export default CompanyManagement;
