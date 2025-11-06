import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Paper,
  Grid,
  TextField,
  MenuItem,
  CircularProgress,
} from "@mui/material";
import { DesignationService } from "../../API/HR Services/Designation.service";
import { EmployeService } from "../../API/HR Services/Employee.service";
import { GeneratePayrollService } from "../../API/HR Services/GeneratePayroll.Service";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const designationService = new DesignationService();
const employeService = new EmployeService();
const payrollService = new GeneratePayrollService();

function GeneratePayroll() {
  const [formData, setFormData] = useState({
    designation: "",
    employee: "",
  });
  const [loading, setLoading] = useState(false);
  const [designations, setDesignations] = useState([]);
  const [employees, setEmployees] = useState([]);

  // ✅ Fetch all designations on mount
  useEffect(() => {
    fetchDesignations();
  }, []);

  // ✅ Fetch Designations
  const fetchDesignations = async () => {
    try {
      const response = await designationService.getDesignations();
      console.log("📦 Designation API Response:", response);

      // handle response shape safely
      const data =
        Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.data)
          ? response.data.data
          : [];

      console.log("✅ Final Designation List:", data);
      setDesignations(data);
    } catch (error) {
      console.error("❌ Error fetching designations:", error);
      toast.error("Failed to load designations");
      setDesignations([]);
    }
  };

  // ✅ Fetch Employees based on designation
  const fetchEmployeesByDesignation = async (designationId) => {
    if (!designationId) {
      setEmployees([]);
      return;
    }

    try {
      const response = await employeService.getEmployeesByDesignation(designationId);
      console.log("👥 Raw Employee API Response:", response);

      // ✅ Handle different API response structures
      const data =
        Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.data)
          ? response.data.data
          : [];

      console.log("✅ Final Employee List (Array):", data);
      setEmployees(data);
    } catch (error) {
      console.error("❌ Error fetching employees:", error);
      toast.error("Failed to fetch employees");
      setEmployees([]);
    }
  };

  // ✅ Handle dropdown changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === "designation") {
      setFormData((prev) => ({ ...prev, employee: "" }));
      fetchEmployeesByDesignation(value);
    }
  };

  // ✅ Handle Submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.employee || !formData.designation) {
      toast.warn("⚠️ Please select both Designation and Employee");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        employeeId: formData.employee,
        designationId: formData.designation,
      };

      console.log("📤 Payroll Payload:", payload);

      const response = await payrollService.generateAndSavePayroll(payload);

      if (response) {
        toast.success("✅ Payroll generated successfully!");
      } else {
        toast.error("⚠️ Failed to generate payroll");
      }
    } catch (error) {
      console.error("❌ Error generating payroll:", error);
      toast.error("Something went wrong. Check console.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ UI
  return (
    <Box sx={{ p: 3, maxWidth: 800, mx: "auto" }}>
      <Typography variant="h4" fontWeight="bold" mb={3}>
        Generate Payroll
      </Typography>

      <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {/* Designation Dropdown */}
            <Grid item xs={12} sm={6}>
              <label
                htmlFor="designation"
                style={{ marginBottom: 8, display: "block" }}
              >
                Designation<span style={{ color: "red" }}> *</span>
              </label>
              <TextField
                select
                fullWidth
                name="designation"
                value={formData.designation}
                onChange={handleChange}
                required
                sx={{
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

            {/* Employee Dropdown */}
            <Grid item xs={12} sm={6}>
              <label
                htmlFor="employee"
                style={{ marginBottom: 8, display: "block" }}
              >
                Employee<span style={{ color: "red" }}> *</span>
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
                  "& .MuiInputBase-root": { height: "40px" },
                  "& .MuiOutlinedInput-input": { padding: "8px" },
                }}
              >
                <MenuItem value="">Select Employee</MenuItem>

                {employees.length > 0 ? (
                  employees.map((emp) => (
                    <MenuItem key={emp._id} value={emp._id}>
                      {emp.name}{" "}
                      {emp.code ? `(${emp.code})` : ""}{" "}
                      {emp.email ? `- ${emp.email}` : ""}
                    </MenuItem>
                  ))
                ) : (
                  <MenuItem disabled>No employees found</MenuItem>
                )}
              </TextField>
            </Grid>

            {/* Submit Button */}
            <Grid item xs={12} textAlign="right">
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={loading}
                sx={{ mt: 2, width: 220, height: 50 }}
              >
                {loading ? (
                  <>
                    <CircularProgress size={22} sx={{ mr: 1 }} />
                    Generating...
                  </>
                ) : (
                  "Generate Payroll"
                )}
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
