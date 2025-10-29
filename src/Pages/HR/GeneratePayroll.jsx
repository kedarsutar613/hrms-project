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
import { GeneratePayrollService } from "../../API/HR Services/GeneratePayroll.Service";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { SalaryTemplateService } from "../../API/HR Services/SalaryTemplate.Service";

const employeService = new EmployeService();
const designationService = new DesignationService();
const departmentService = new DepartmentService();
const payrollService = new GeneratePayrollService();
const salaryTemplateService = new SalaryTemplateService();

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
      setDepartments(Array.isArray(response?.data) ? response.data : []);
    } catch {
      setDepartments([]);
    }
  };

  const fetchDesignationsByDepartment = async (departmentId) => {
    if (!departmentId) return setDesignations([]);
    try {
      const response = await designationService.getDesignationsByDepartment(departmentId);
      console.log("Designations for department", departmentId, response);
      setDesignations(Array.isArray(response?.data) ? response.data : []);
    } catch {
      setDesignations([]);
    }
  };

const fetchEmployeesByDesignation = async (designationId) => {
  console.log("Selected Designation ID:", designationId);

  if (!designationId) {
    setEmployees([]);
    return;
  }

  try {
    const response = await employeService.getEmployeesByDesignation(designationId);
console.log("sd",response)
    const data = Array.isArray(response) ? response : response?.data || [];
    if (data.length === 0) {
      console.warn("⚠️ No employees found for this designation.");
    } else {
      console.log("✅ Employees fetched:", data);
    }

    setEmployees(data);
  } catch (err) {
    console.error("❌ Error fetching employees:", err);
    setEmployees([]);
  }
};


  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDepartmentChange = (e) => {
    const departmentId = e.target.value;
    setFormData((prev) => ({ ...prev, department: departmentId, designation: "", employee: "" }));
    setEmployees([]);
    fetchDesignationsByDepartment(departmentId);
  };

  const handleDesignationChange = (e) => {
    const designationId = e.target.value;
    setFormData((prev) => ({ ...prev, designation: designationId, employee: "" }));
    fetchEmployeesByDesignation(designationId);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.employee || !formData.month || !formData.year) {
      alert("Please select Employee, Month, and Year");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        employeeId: formData.employee,
        month: parseInt(formData.month, 10),
        year: parseInt(formData.year, 10),
      };

      const response = await payrollService.generateAndSavePayroll(payload);
  toast.success("Payroll generated successfully!");
      if (response) {
      
      } else {
        
      }
    } catch (err) {
      console.error("Error generating payroll:", err);
      alert("Error generating payroll. Check console.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: "auto" }}>
       <Typography variant="h4" fontWeight="bold" mb={2}>
          Generate Payroll
        </Typography>
      <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
        
        <form onSubmit={handleSubmit}>
         <Grid container spacing={3}>
  {/* Month */}
  <Grid item xs={12} sm={4}>
    <label htmlFor="month" style={{ marginBottom: "8px", display: "block" }}>
      Month<span style={{ color: 'red' }}>*</span>
    </label>
    <TextField
      select
      fullWidth
      name="month"
      value={formData.month}
      onChange={handleChange}
      required
      sx={{
        width: '130px',
        '& .MuiInputBase-root': { height: '40px' },
        '& .MuiOutlinedInput-input': { padding: '8px' }
      }}
    >
      {[
        { label: "January", value: 1 }, { label: "February", value: 2 },
        { label: "March", value: 3 }, { label: "April", value: 4 },
        { label: "May", value: 5 }, { label: "June", value: 6 },
        { label: "July", value: 7 }, { label: "August", value: 8 },
        { label: "September", value: 9 }, { label: "October", value: 10 },
        { label: "November", value: 11 }, { label: "December", value: 12 },
      ].map((m) => (
        <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>
      ))}
    </TextField>
  </Grid>

  {/* Year */}
  <Grid item xs={12} sm={4}>
    <label htmlFor="year" style={{ marginBottom: "8px", display: "block" }}>
      Year<span style={{ color: 'red' }}>*</span>
    </label>
    <TextField
      type="number"
      fullWidth
      name="year"
      value={formData.year}
      onChange={handleChange}
      placeholder="2025"
      required
      sx={{
        width: '130px',
        '& .MuiInputBase-root': { height: '40px' },
        '& .MuiOutlinedInput-input': { padding: '8px' }
      }}
    />
  </Grid>

  {/* Department */}
  <Grid item xs={12} sm={4}>
    <label htmlFor="department" style={{ marginBottom: "8px", display: "block" }}>
      Department
    </label>
    <TextField
      select
      fullWidth
      name="department"
      value={formData.department}
      onChange={handleDepartmentChange}
      required
      sx={{
        width: '230px',
        '& .MuiInputBase-root': { height: '40px' },
        '& .MuiOutlinedInput-input': { padding: '8px' }
      }}
    >
      <MenuItem value="">Select Department</MenuItem>
      {departments.map((dept) => (
        <MenuItem key={dept._id} value={dept._id}>{dept.name}</MenuItem>
      ))}
    </TextField>
  </Grid>

  {/* Designation */}
  <Grid item xs={12} sm={4}>
    <label htmlFor="designation" style={{ marginBottom: "8px", display: "block" }}>
      Designation
    </label>
   <TextField
  select
  fullWidth
  name="designation"
  value={formData.designation || ""}
  onChange={(e) => {
    const designationId = e.target.value; // 👈 this will be desig._id
    setFormData((prev) => ({ ...prev, designation: designationId }));

    // Fetch employees/templates for that designation
    fetchEmployeesByDesignation(designationId);
  }}
  required
  disabled={!formData.department}
  sx={{
    width: "230px",
    "& .MuiInputBase-root": { height: "40px" },
    "& .MuiOutlinedInput-input": { padding: "8px" },
  }}
>
  <MenuItem value="">Select Designation</MenuItem>
  {designations.map((desig) => (
    <MenuItem key={desig._id} value={desig._id}>
      {desig.name || desig.designationName}
    </MenuItem>
  ))}
</TextField>

  </Grid>

  {/* Employee */}
  <Grid item xs={12} sm={4}>
    <label htmlFor="employee" style={{ marginBottom: "8px", display: "block" }}>
      Employee<span style={{ color: 'red' }}>*</span>
    </label>
    <TextField
      select
      fullWidth
      name="employee"
      value={formData.employee}
      onChange={handleChange}
      required
      disabled={!formData.designation}
      sx={{
        width: '230px',
        '& .MuiInputBase-root': { height: '40px' },
        '& .MuiOutlinedInput-input': { padding: '8px' }
      }}
    >
      <MenuItem value="">Select Employee</MenuItem>
      {employees.length > 0 ? (
        employees.map((emp) => (
          <MenuItem key={emp._id} value={emp._id}>
            {emp.name || "No Name"}
          </MenuItem>
        ))
      ) : (
        <MenuItem disabled>No employees found</MenuItem>
      )}
    </TextField>
  </Grid>

  {/* Submit Button */}
  <Grid >
    <Button
      type="submit"
      variant="contained"
      color="primary"
      disabled={loading}
      sx={{ mt: 2, width: '200px', height: '50px',ml:110 }}
    >
      {loading ? "Generating..." : "Generate Payroll"}
    </Button>
  </Grid>
</Grid>

        </form>
         <ToastContainer position="top-right" autoClose={3000} />
      </Paper>
    </Box>
  );
}

export default GeneratePayroll;
