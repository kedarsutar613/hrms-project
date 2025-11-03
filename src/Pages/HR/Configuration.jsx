import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  TextField,
  MenuItem,
  Paper,
  Button,
  FormControlLabel,
  Stack,

  FormGroup,


} from "@mui/material";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { ConfigurationsService } from "../../API/HR Services/configurations";
import { DepartmentService } from "../../API/HR Services/Department.service";
import { DesignationService } from "../../API/HR Services/Designation.service";
import { EmployeService } from "../../API/HR Services/Employee.service";
const departmentService = new DepartmentService();
const service = new ConfigurationsService();
const employeeService = new EmployeService();
const designationService = new DesignationService();
function Configuration() {
  const basedOnOptions = ["Basic", "Gross"];

  // 🔹 State for table and OT fields
  const [configItems, setConfigItems] = useState([
    { name: "PF", value: "", addToCTC: false },
    { name: "ESIC", value: "", addToCTC: false },
    { name: "MLWF", value: "", addToCTC: false },
  ]);
  const [otApplicable, setOtApplicable] = useState(false);
  const [basedOn, setBasedOn] = useState("");
  const [departments, setDepartments] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [designations, setDesignations] = useState([]);
  const [selectedDesignation, setSelectedDesignation] = useState("");
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState("");

  const [leaveDepartment, setLeaveDepartment] = useState("");
const [leaveDesignation, setLeaveDesignation] = useState("");
const [leaveEmployee, setLeaveEmployee] = useState("");
const [leaveDesignations, setLeaveDesignations] = useState([]);
const [leaveEmployees, setLeaveEmployees] = useState([]);

  const [selectedDays, setSelectedDays] = useState([]);

  const daysOfWeek = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];

  const handleDayToggle = (day) => {
    setSelectedDays((prev) =>
      prev.includes(day)
        ? prev.filter((d) => d !== day)
        : [...prev, day]
    );
  };

  // ✅ Handle "All Days" checkbox
  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelectedDays(daysOfWeek);
    } else {
      setSelectedDays([]);
    }
  };

  const fetchconfigurations = async () => {
    try {
      const response = await service.getconfigurations();
      console.log("✅ Data fetched:", response);

      const data = response.data || response?.data?.data || {}; // handle nested structure safely

      // Update table data
      const updatedItems = [
        {
          name: "PF",
          value: data.pf ?? "",
          addToCTC: data.pfAddToCTC ?? false,
        },
        {
          name: "ESIC",
          value: data.esic ?? "",
          addToCTC: data.esicAddToCTC ?? false,
        },
        {
          name: "MLWF",
          value: data.mlwf ?? "",
          addToCTC: data.mlwfAddToCTC ?? false,
        },
      ];

      setConfigItems(updatedItems);
      setOtApplicable(data.ot ?? false);
      setBasedOn(data.otBasedOn ?? "");

    } catch (err) {
      console.error("❌ Error fetching configurations:", err);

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

      setDepartments([]);
    }
  };
  const fetchDesignationsByDepartment = async (departmentId) => {
    try {
      const response = await designationService.getDesignationsByDepartment(departmentId);
    

      const data = response?.data;
      if (Array.isArray(data)) {
        setDesignations(data);
      } else if (data && typeof data === "object") {
        setDesignations([data]);
        setLeaveDesignations(Array.isArray(data) ? data : data ? [data] : []);
      } else {
        setDesignations([]);
      }
    } catch (err) {
      console.error("❌ Error fetching designations:", err);

      setDesignations([]);
    }
  };

  const fetchEmployeesByDesignation = async (designationId) => {
    try {
      const res = await employeeService.getEmployeesByDesignation(designationId);
      console.log("✅ Employees response:", res);

      // Ensure we store the actual array
      setEmployees(Array.isArray(res) ? res : res.data || []);
        setLeaveEmployees(Array.isArray(data) ? data : data ? [data] : []);
    } catch (err) {
      console.error("❌ Error fetching employees:", err);
    }
  };


  // 🔹 On mount → load defaults
  useEffect(() => {
    fetchconfigurations();
    fetchDepartments();
    fetchDesignationsByDepartment();
    fetchEmployeesByDesignation();
  }, []);

  // 🔹 Handle input changes
  const handleChange = (index, field, value) => {
    const updated = [...configItems];
    updated[index][field] = value;
    setConfigItems(updated);
  };

  // 🔹 Save / Submit data
  const handleSubmit = async () => {
    const user = JSON.parse(localStorage.getItem("user"));
    const company = user?.company || user?._id || "";

    const payload = {
      company,
      pf: Number(configItems.find((i) => i.name === "PF")?.value || 0),
      pfAddToCTC: configItems.find((i) => i.name === "PF")?.addToCTC || false,
      esic: Number(configItems.find((i) => i.name === "ESIC")?.value || 0),
      esicAddToCTC:
        configItems.find((i) => i.name === "ESIC")?.addToCTC || false,
      mlwf: Number(configItems.find((i) => i.name === "MLWF")?.value || 0),
      mlwfAddToCTC:
        configItems.find((i) => i.name === "MLWF")?.addToCTC || false,
      ot: otApplicable,
      otBasedOn: basedOn,
    };

    try {
      const response = await service.addconfigurations(payload);
      console.log("✅ Configuration saved successfully:", response);
      toast.success("Configuration saved successfully!");
      fetchconfigurations(); // refresh data after save
    } catch (error) {
      console.error("❌ Error saving configuration:", error);
      toast.error("Failed to save configuration.");
    }
  };

  // 🔹 UI
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 2, fontWeight: "bold" }}>
        Configuration Settings
      </Typography>

      {/* Table Section */}


      {configItems.map((item, index) => (
        <TableRow key={index}>
          <TableCell>
            <Typography
              variant="body1"
              sx={{
                fontWeight: 500,
                color: "#333",
                paddingY: 1,
              }}
            >
              {item.name}
            </Typography>
          </TableCell>



          <TableCell align="center">
            <FormControlLabel
              control={
                <Checkbox
                  checked={item.addToCTC}
                  onChange={(e) =>
                    handleChange(index, "addToCTC", e.target.checked)
                  }
                />
              }
              label="Add to CTC"
            />
          </TableCell>

        </TableRow>
      ))}


      {/* OT Section */}

      <FormControlLabel
        control={
          <Checkbox
            checked={otApplicable}
            onChange={(e) => setOtApplicable(e.target.checked)}
          />
        }
        label="OT Applicable"
      />

      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Typography sx={{ fontWeight: 500 }}>Based On:</Typography>
        <TextField
          select
          size="small"
          value={basedOn}
          onChange={(e) => setBasedOn(e.target.value)}
          sx={{ width: 150 }}
          disabled={!otApplicable}
        >
          <MenuItem value="">Select</MenuItem>
          {basedOnOptions.map((option, i) => (
            <MenuItem key={i} value={option}>
              {option}
            </MenuItem>
          ))}
        </TextField>
      </Box>
      <Typography variant="body2" sx={{ mb: 1, mt: 2 }}>
        Claim Reporting Person
      </Typography>

      <TextField
        select
        fullWidth
        label="Select Department"
        value={selectedDepartment}
        onChange={(e) => {
          const departmentId = e.target.value;
          setSelectedDepartment(departmentId);
          fetchDesignationsByDepartment(departmentId);
        }}
        sx={{
          width: "230px",
          "& .MuiInputBase-root": { height: "40px" },
          "& .MuiOutlinedInput-input": { padding: "8px" },
        }}
      >
        {departments.length > 0 ? (
          departments.map((dept) => (
            <MenuItem key={dept._id} value={dept._id}>
              {dept.name}
            </MenuItem>
          ))
        ) : (
          <MenuItem disabled>No departments found</MenuItem>
        )}
      </TextField>

      <TextField
        select
        fullWidth
        label="Select Designation"
        value={selectedDesignation}
        onChange={(e) => {
          const id = e.target.value;
          setSelectedDesignation(id);
          fetchEmployeesByDesignation(id); // ✅ fetch employees here
        }}
        variant="outlined"
        sx={{
          width: "230px",
          "& .MuiInputBase-root": { height: "40px" },
          "& .MuiOutlinedInput-input": { padding: "8px" },
          mt: -0.2, ml: 3
        }}
      >
        {designations.length > 0 ? (
          designations.map((desig) => (
            <MenuItem key={desig._id} value={desig._id}>
              {desig.name}
            </MenuItem>
          ))
        ) : (
          <MenuItem disabled>No designations found</MenuItem>
        )}
      </TextField>

      <TextField
        select
        fullWidth
        label="Select Employee"
        value={selectedEmployee}
        onChange={(e) => setSelectedEmployee(e.target.value)}
        variant="outlined"
        SelectProps={{ MenuProps: { disableScrollLock: true } }}
        sx={{
          width: "230px",
          mt: 2,
          "& .MuiInputBase-root": { height: "40px" },
          "& .MuiOutlinedInput-input": { padding: "8px" },
          mt: -0.2, ml: 3
        }}
      >
        {Array.isArray(employees) && employees.length > 0 ? (
          employees.map((emp) => (
            <MenuItem key={emp._id} value={emp._id}>
              {emp.name || "Unnamed Employee"}
            </MenuItem>
          ))
        ) : (
          <MenuItem disabled>No employees found</MenuItem>
        )}
      </TextField>


<Typography variant="body2" sx={{ mb: 1, mt: 3, fontWeight: 500 }}>
  Leave Reporting Person
</Typography>

<Box display="flex" gap={2} flexWrap="wrap" alignItems="center">
  {/* Department */}
  <TextField
    select
    label="Department"
    value={leaveDepartment || ""}
    onChange={(e) => {
      const departmentId = e.target.value;
      setLeaveDepartment(departmentId);
      setLeaveDesignation("");
      setLeaveEmployee("");
      fetchDesignationsByDepartment(departmentId);
    }}
    sx={{
      width: "230px",
      "& .MuiInputBase-root": { height: "40px" },
      "& .MuiOutlinedInput-input": { padding: "8px" },
    }}
    size="small"
  >
    {departments.length > 0 ? (
      departments.map((dept) => (
        <MenuItem key={dept._id} value={dept._id}>
          {dept.name}
        </MenuItem>
      ))
    ) : (
      <MenuItem disabled>No Departments Found</MenuItem>
    )}
  </TextField>

  {/* Designation */}
  <TextField
    select
    label="Designation"
    value={leaveDesignation || ""}
    onChange={(e) => {
      const designationId = e.target.value;
      setLeaveDesignation(designationId);
      setLeaveEmployee("");
      fetchEmployeesByDesignation(designationId);
    }}
    sx={{
      width: "230px",
      "& .MuiInputBase-root": { height: "40px" },
      "& .MuiOutlinedInput-input": { padding: "8px" },
    }}
    size="small"
  >
    {leaveDesignations.length > 0 ? (
      leaveDesignations.map((desig) => (
        <MenuItem key={desig._id} value={desig._id}>
          {desig.name}
        </MenuItem>
      ))
    ) : (
      <MenuItem disabled>No Designations Found</MenuItem>
    )}
  </TextField>

  {/* Employee */}
  <TextField
    select
    label="Employee"
    value={leaveEmployee || ""}
    onChange={(e) => setLeaveEmployee(e.target.value)}
    SelectProps={{ MenuProps: { disableScrollLock: true } }}
    sx={{
      width: "230px",
      "& .MuiInputBase-root": { height: "40px" },
      "& .MuiOutlinedInput-input": { padding: "8px" },
    }}
    size="small"
  >
    {leaveEmployees.length > 0 ? (
      leaveEmployees.map((emp) => (
        <MenuItem key={emp._id} value={emp._id}>
          {emp.name || "Unnamed Employee"}
        </MenuItem>
      ))
    ) : (
      <MenuItem disabled>No Employees Found</MenuItem>
    )}
  </TextField>
</Box>


      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 2 }}>
        <Typography sx={{ fontWeight: 500 }}>Working Days in Month:</Typography>
        <TextField
          type="number"
          size="small"
          value={basedOn}
          onChange={(e) => setBasedOn(e.target.value)}
          sx={{ width: 150 }}
          disabled={!otApplicable}
          inputProps={{ min: 0, max: 31 }}
          placeholder="Enter days"
        />
      </Box>
      <Box sx={{ mt: 2 }}>
        {/* ✅ Manual Working Days Input */}


        {/* ✅ Show All Day Checkboxes */}
        <Typography sx={{ fontWeight: 500, mb: 1 }}>Select Weekdays:</Typography>
        <FormGroup row>
          <FormControlLabel
            control={
              <Checkbox
                checked={selectedDays.length === daysOfWeek.length}
                indeterminate={
                  selectedDays.length > 0 &&
                  selectedDays.length < daysOfWeek.length
                }
                onChange={handleSelectAll}
              />
            }
            label="All Days"
          />
          {daysOfWeek.map((day) => (
            <FormControlLabel
              key={day}
              control={
                <Checkbox
                  checked={selectedDays.includes(day)}
                  onChange={() => handleDayToggle(day)}
                />
              }
              label={day}
            />
          ))}
        </FormGroup>
      </Box>



      <Button
        variant="contained"
        color="primary"
        sx={{ ml: "auto", ml: 130 }}
        onClick={handleSubmit}

      >
        Save
      </Button>


      <ToastContainer position="top-right" autoClose={3000} />
    </Box>
  );
}

export default Configuration;
