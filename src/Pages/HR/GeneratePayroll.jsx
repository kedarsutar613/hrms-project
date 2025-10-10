import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Paper,
  Grid,
  TextField,
  MenuItem,
} from "@mui/material";
import { DepartmentService } from "../../API/HR Services/Department.service";
import { DesignationService } from "../../API/HR Services/Designation.service";
import { EmployeService } from "../../API/HR Services/Employee.service";

const employeService = new EmployeService();
const designationService = new DesignationService();
const departmentService = new DepartmentService();

function GeneratePayroll() {
  const [formData, setFormData] = useState({
    month: "",
    year: "",
    department: "",
    designation: "",
    employee: "",
  });

  const [loading, setLoading] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    fetchDepartments();
  }, []);

  
  const fetchDepartments = async () => {
    try {
      const response = await departmentService.getDepartments();
      const data = response?.data || [];
      setDepartments(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error("Error fetching departments:", err);
      setDepartments([]);
    }
  };

  const fetchDesignationsByDepartment = async (departmentId) => {
    if (!departmentId) {
      setDesignations([]);
      return;
    }
    try {
      const response = await designationService.getDesignationsByDepartment(departmentId);
      const data = response?.data || [];
      console.log("sss",data)
      setDesignations(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error("Error fetching designations:", err);
      setDesignations([]);
    }
  };

const fetchEmployeesByDesignation = async (designationId) => {
  if (!designationId) {
    setEmployees([]);
    return;
  }
  try {
    const response = await employeService.getEmployeByDesignation(designationId);
    const data = response?.data || [];
    console.log("emp",data)
    setEmployees(Array.isArray(data) ? data : [data]);
  } catch (err) {
    console.error("Error fetching employees:", err);
    setEmployees([]);
  }
};



  // ------------------- Handlers -------------------
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDepartmentChange = (e) => {
    const departmentId = e.target.value;
    setFormData((prev) => ({
      ...prev,
      department: departmentId,
      designation: "",
      employee: "",
    }));
    setEmployees([]);
    fetchDesignationsByDepartment(departmentId);
  };

const handleDesignationChange = (e) => {
  const designationId = e.target.value;
  setFormData((prev) => ({
    ...prev,
    designation: designationId,
    employee: "",
  }));
  fetchEmployeesByDesignation(designationId); // fetch employees when designation changes
};

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      console.log("Form submitted:", formData);
      setLoading(false);
    }, 1000);
  };

  // ------------------- Render -------------------
  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: "auto" }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5" fontWeight="bold">Generate Payroll</Typography>
        <Button variant="outlined" onClick={() => console.log("View All Generate Payroll")}>
          View All Payroll
        </Button>
      </Box>

      <Paper elevation={3} sx={{ p: 3, borderRadius: 1 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} alignItems="center">

            {/* Month */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>Month</Typography>
              <TextField
                select
                fullWidth
                name="month"
                value={formData.month}
                onChange={handleChange}
                required
                sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" }, "& .MuiOutlinedInput-input": { padding: "8px" } }}
              >
                {[
                  { label: "January", value: 1 },
                  { label: "February", value: 2 },
                  { label: "March", value: 3 },
                  { label: "April", value: 4 },
                  { label: "May", value: 5 },
                  { label: "June", value: 6 },
                  { label: "July", value: 7 },
                  { label: "August", value: 8 },
                  { label: "September", value: 9 },
                  { label: "October", value: 10 },
                  { label: "November", value: 11 },
                  { label: "December", value: 12 },
                ].map((m) => (
                  <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Year */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>Year</Typography>
              <TextField
                type="number"
                fullWidth
                name="year"
                value={formData.year}
                onChange={handleChange}
                placeholder="2025"
                required
                sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" }, "& .MuiOutlinedInput-input": { padding: "8px" } }}
              />
            </Grid>

            {/* Department */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>Department</Typography>
              <TextField
                select
                fullWidth
                name="department"
                value={formData.department}
                onChange={handleDepartmentChange}
                required
                sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" }, "& .MuiOutlinedInput-input": { padding: "8px" } }}
              >
                <MenuItem value="">Select Department</MenuItem>
                {departments.map((dept) => (
                  <MenuItem key={dept._id} value={dept._id}>{dept.name}</MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Designation */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>Designation</Typography>
              <TextField
                select
                fullWidth
                name="designation"
                value={formData.designation}
                onChange={handleDesignationChange}
                required
                sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" }, "& .MuiOutlinedInput-input": { padding: "8px" } }}
              >
                <MenuItem value="">Select Designation</MenuItem>
                {designations.map((desig) => (
                  <MenuItem key={desig._id} value={desig._id}>{desig.name}</MenuItem>
                ))}
              </TextField>
            </Grid>
<Grid item xs={12} sm={4}>
  <Typography variant="body2" sx={{ mb: 1 }}>Employee</Typography>
  <TextField
    select
    fullWidth
    name="employee"
    value={formData.employee}
    onChange={handleChange}
    required
    sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" }, "& .MuiOutlinedInput-input": { padding: "8px" } }}
  >
    <MenuItem value="">Select Employee</MenuItem>
    {employees.length > 0 ? (
      employees.map((emp) => (
        <MenuItem key={emp._id} value={emp._id}>
          {emp.name || emp.internalId || "No Name"}
        </MenuItem>
      ))
    ) : (
      <MenuItem disabled>No employees found</MenuItem>
    )}
  </TextField>
</Grid>


            {/* Submit */}
            <Grid item xs={12} sx={{ display: "flex", justifyContent: "flex-end" }}>
              <Button type="submit" variant="contained" color="primary" sx={{ mt: 2, px: 8, py: 1 }} disabled={loading}>
                {loading ? "Saving..." : "Generate Payroll"}
              </Button>
            </Grid>

          </Grid>
        </form>
      </Paper>
    </Box>
  );
}

export default GeneratePayroll;
