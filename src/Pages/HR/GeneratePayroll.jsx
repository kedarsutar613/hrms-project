import React, { useState ,useEffect} from "react";
import {
  Box,
  Typography,
  Button,
  Paper,
  Grid,
  TextField,
  MenuItem,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import { DepartmentService } from "../../API/HR Services/Department.service";
import { DesignationService } from "../../API/HR Services/Designation.service";
import {EmployeService} from "../../API/HR Services/Employee.service"

const employeService = new EmployeService()
const designationService = new DesignationService();
const departmentService = new DepartmentService();

function GeneratePayroll() {
  const [formData, setFormData] = useState({
    month: "",
    year: "",
    department: "",
    designation: "",
    employee: "",
    taxable: false,
    status: true,
  });

  const [loading, setLoading] = useState(false);
  const [editId, setEditId] = useState(null);
   const [departments, setDepartments] = React.useState([]); 
    const [designations, setDesignations] = useState([]);   
const [employees, setEmployees] = useState([]);

   

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setFormData({ ...formData, [name]: checked });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

   
    setTimeout(() => {
      console.log("Form submitted:", formData);
      setLoading(false);
    }, 1000);
  };
useEffect(() => {
  fetchDepartments ();
 fetchDesignations ();
fetchEmployees();
}, []); 



const fetchEmployees = async () => {
  try {
    const response = await employeService.getEmploye();
    console.log("Full response from APIEEE:", response);

    const data = response?.data || []; 
    setEmployees(Array.isArray(data) ? data : [data]);
  } catch (err) {
    console.error("Error fetching employees:", err);
    setEmployees([]);
  }
};




 const fetchDesignations = async () => {
    try {
      const response = await designationService.getDesignations();
      console.log("Full response from API:ddd", response);
      
      const data = response?.data;
      if (Array.isArray(data)) {
        setDesignations(data);
      } else if (data && typeof data === 'object') {
        setDesignations([data]);
      } else {
        setDesignations([]);
      }
    } catch (err) {
      console.error("Error fetching designations:", err);
      toast.error("Failed to fetch designations");
      setDesignations([]);
    }
  };

   const fetchDepartments = async () => {
  try {
    const response = await departmentService.getDepartments();
    console.log("Full response from API:", response);

    const data = response?.data;
    if (Array.isArray(data)) {
      setDepartments(data);
    } else if (data && typeof data === "object") {
      setDepartments([data]);
    } else {
      setDepartments([]);
    }
  } catch (err) {
    console.error("Error fetching departments:", err);
    toast.error("Failed to fetch departments");
    setDepartments([]);
  }
};


  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: "auto" }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5" fontWeight="bold">
          {editId ? "Update Payroll" : "Generate Payroll"}
        </Typography>
        <Button
          variant="outlined"
          onClick={() => {
            // Open modal / fetch list logic here
            console.log("View All Generate Payroll");
          }}
        >
          View All Payroll
        </Button>
      </Box>

      {/* Form */}
      <Paper elevation={3} sx={{ p: 3, borderRadius: 1 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} alignItems="center">
            {/* Month */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Month
              </Typography>
             <TextField
  select
  fullWidth
  name="month"
  value={formData.month}
  onChange={handleChange}
  sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" }, "& .MuiOutlinedInput-input": { padding: "8px" } }}
  required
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
    <MenuItem key={m.value} value={m.value}>
      {m.label}
    </MenuItem>
  ))}
</TextField>

            </Grid>

            {/* Year */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Year
              </Typography>
              <TextField
                type="number"
                fullWidth
                name="year"
                value={formData.year}
                onChange={handleChange}
                placeholder="2025"
                required
                 sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
              />
            </Grid>

            {/* Department */}
           <Grid item xs={12} sm={4}>
  <Typography variant="body2" sx={{ mb: 1 }}>
    Department
  </Typography>
  <TextField
    select
    fullWidth
    name="department"
    value={formData.department}
    onChange={handleChange}
    required
    sx={{
      width: "330px",
      "& .MuiInputBase-root": { height: "40px" },
      "& .MuiOutlinedInput-input": { padding: "8px" },
    }}
  >
    <MenuItem value="">Select Department</MenuItem>
  {departments.length > 0 &&
  departments.map((dept) => (
    <MenuItem key={dept.departmentId} value={dept.departmentId}>
      {dept.name}
    </MenuItem>
  ))}

  </TextField>
</Grid>


            {/* Designation */}
          <Grid item xs={12} sm={4}>
  <Typography variant="body2" sx={{ mb: 1 }}>
    Designation
  </Typography>
  <TextField
    select
    fullWidth
    name="designation"
    value={formData.designation}
    onChange={handleChange}
    required
    sx={{
      width: "330px",
      "& .MuiInputBase-root": { height: "40px" },
      "& .MuiOutlinedInput-input": { padding: "8px" },
    }}
  >
    <MenuItem value="">Select Designation</MenuItem>
    {designations.map((desig) => (
      <MenuItem key={desig.designationId} value={desig.designationId}>
        {desig.name}
      </MenuItem>
    ))}
  </TextField>
</Grid>

<Grid item xs={12} sm={4}>
  <Typography variant="body2" sx={{ mb: 1 }}>
    Employee
  </Typography>
  <TextField
    select
    fullWidth
    name="employee"
    value={formData.employee || ""}
    onChange={handleChange}
    required
    sx={{ width: '330px', '& .MuiInputBase-root': { height: '40px' }, '& .MuiOutlinedInput-input': { padding: '8px' } }}
  >
    <MenuItem value="">Select Employee</MenuItem>
    {employees.length > 0 ? (
      employees.map(emp => (
        <MenuItem key={emp._id} value={emp._id}>
          {emp.name || emp.internalId || "No Name"}
        </MenuItem>
      ))
    ) : (
      <MenuItem disabled>No employees found</MenuItem>
    )}
  </TextField>
</Grid>



            {/* Taxable */}
        
           

            {/* Submit */}
            <Grid item xs={12} sx={{ display: "flex", justifyContent: "flex-end" }}>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                sx={{ mt: 2, px: 8, py: 1 }}
                disabled={loading}
              >
                {loading ? "Saving..." : editId ? "Update Payroll" : "Generate Payroll"}
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
}

export default GeneratePayroll;
