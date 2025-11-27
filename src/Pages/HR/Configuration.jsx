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
  Stepper,
  Step,
  StepLabel,
  StepContent,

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
  const [designations, setDesignations] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [activeStep, setActiveStep] = useState(0);


  const [selectedDesignation, setSelectedDesignation] = useState("");



  const [leaveDepartment, setLeaveDepartment] = useState("");
  const [leaveDesignations, setLeaveDesignations] = useState([]);
  const [leaveDesignation, setLeaveDesignation] = useState("");
  const [leaveEmployees, setLeaveEmployees] = useState([]);
  const [leaveEmployee, setLeaveEmployee] = useState([]);


  const [selectedDepartment, setSelectedDepartment] = useState([]);

  const [daysInMonth, setDaysInMonth] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState([]);

  const [selectedDays, setSelectedDays] = useState([]);
  const [advanceDepartment, setAdvanceDepartment] = useState("");
  const [advanceDesignations, setAdvanceDesignations] = useState([]);
  const [advanceDesignation, setAdvanceDesignation] = useState("");
  const [advanceEmployees, setAdvanceEmployees] = useState([]);
  const [advanceEmployee, setAdvanceEmployee] = useState([]);




  const [claimReporting, setClaimReporting] = useState(false);
  const [leaveReporting, setLeaveReporting] = useState(false);
  const [advanceReporting, setAdvanceReporting] = useState(false);

  const [timesheetDepts, setTimesheetDepts] = useState([]);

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

      // Safely handle data structure
      const data = response?.data?.data || response?.data || {};

      // ✅ Update PF, ESIC, MLWF table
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

      // ✅ OT fields
      setOtApplicable(data.ot ?? false);
      setBasedOn(data.otBasedOn ?? "");

      // ✅ Working days and week selection
      setDaysInMonth(data.payrollDaysInMonth ?? "");
      setSelectedDays(data.workWeek || []); // default selected weekdays

      // ✅ Claim approvers (department → designation → employee)
      if (data.approvers && data.approvers.length > 0) {
        const claim = data.approvers[0];
        setSelectedDepartment(claim.department || "");
        setSelectedDesignation(claim.designation || "");
        setSelectedEmployee(claim.employee || "");
      }

      // ✅ Leave approvers (second approver)
      if (data.approvers && data.approvers.length > 1) {
        const leave = data.approvers[1];
        setLeaveDepartment(leave.department || "");
        setLeaveDesignation(leave.designation || "");
        setLeaveEmployee(leave.employee || "");
      }

    } catch (err) {
      console.error("❌ Error fetching configurations:", err);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await departmentService.getDepartments();
      console.log("✅ Departments fetched:", res);
      const data = res?.data;
      setDepartments(Array.isArray(data) ? data : data ? [data] : []);
    } catch (err) {
      console.error("❌ Error fetching departments:", err);
      setDepartments([]);
    }
  };


  const fetchDesignationsByDepartment = async (departmentId, isLeave = false) => {
    try {
      const res = await designationService.getDesignationsByDepartment(departmentId);
      const data = res?.data;
      const formatted = Array.isArray(data) ? data : data ? [data] : [];

      if (isLeave) setLeaveDesignations(formatted);
      else setDesignations(formatted);
    } catch (err) {
      console.error("❌ Error fetching designations:", err);
      if (isLeave) setLeaveDesignations([]);
      else setDesignations([]);
    }
  };

  // ✅ Fetch employees (shared by Claim & Leave sections)
  const fetchEmployeesByDesignation = async (designationId, isLeave = false) => {
    try {
      const res = await employeeService.getEmployeesByDesignation(designationId);
      console.log("✅ Employees fetched:", res);

      const data = res?.data;
      const list = Array.isArray(data)
        ? data
        : Array.isArray(res)
          ? res
          : [];

      if (isLeave) setLeaveEmployees(list);
      else setEmployees(list);
    } catch (err) {
      console.error("❌ Error fetching employees:", err);
      if (isLeave) setLeaveEmployees([]);
      else setEmployees([]);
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

  const handleSubmit = async () => {
    const user = JSON.parse(localStorage.getItem("user"));
    const company = user?.company || user?._id || "";

    const payload = {
      company,

      pf: Number(configItems.find((i) => i.name === "PF")?.value || 0),
      pfAddToCTC: configItems.find((i) => i.name === "PF")?.addToCTC || false,

      esic: Number(configItems.find((i) => i.name === "ESIC")?.value || 0),
      esicAddToCTC: configItems.find((i) => i.name === "ESIC")?.addToCTC || false,

      mlwf: Number(configItems.find((i) => i.name === "MLWF")?.value || 0),
      mlwfAddToCTC: configItems.find((i) => i.name === "MLWF")?.addToCTC || false,

      ot: otApplicable,
      otBasedOn: basedOn,

      approvers: [
        {
          requestType: "Leave",
          approverIds: leaveEmployee,
          isReportingPerson: leaveReporting
        },
        {
          requestType: "Claim",
          approverIds: selectedEmployee,
          isReportingPerson: claimReporting
        },
        {
          requestType: "Advance",
          approverIds: advanceEmployee,
          isReportingPerson: advanceReporting
        }
      ],

      workWeek: selectedDays,
      payrollDaysInMonth: Number(daysInMonth || 0),

      timesheetMandatoryForDepts: timesheetDepts,
    };


    try {
      const response = await service.addconfigurations(payload);
      toast.success("Configuration saved successfully!");
      fetchconfigurations();
    } catch (error) {
      console.error("❌ Error saving configuration:", error);
      toast.error("Failed to save configuration.");
    }
  };


  const steps = [
    "Salary ",
    "Claim ",
    "Leave ",
    "Working Days & Weekdays",
    "General",
    "Advanvce",
  ];

  return (
    <Box sx={{ p: 3, mt: -3, mr: -4, ml: -4 }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: "bold" }}>
        Configuration Settings
      </Typography>





      <Box
        sx={{
          p: 3,
          border: "1px solid #ddd",

          boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
        }}
      >

        <Stepper activeStep={activeStep} sx={{ mb: 3 }}>
          {steps.map((label, index) => (
            <Step key={label}>
              <StepLabel onClick={() => setActiveStep(index)} sx={{ cursor: 'pointer' }}>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
        {activeStep === 0 && (
          <>
            {configItems.map((item, index) => (
              <TableRow key={index}>
                <TableCell>
                  <Typography sx={{ fontWeight: 500 }}>{item.name}</Typography>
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

            <Button variant="contained" sx={{ mt: 2, ml: 120 }} onClick={() => setActiveStep(1)}>
              Next
            </Button>
          </>
        )}


        {activeStep === 1 && (
          <>
            <Typography sx={{ mb: 1 }}></Typography>

            <Box display="flex" gap={2} flexWrap="wrap">
              {/* Department */}
              <TextField
                select
                label="Department"
                value={selectedDepartment}
                onChange={(e) => {
                  const id = e.target.value;
                  setSelectedDepartment(id);
                  setSelectedDesignation("");
                  setSelectedEmployee("");
                  fetchDesignationsByDepartment(id, false);
                }}
                sx={{ width: 230 }}
                size="small"
              >
                {departments.map((dept) => (
                  <MenuItem key={dept._id} value={dept._id}>
                    {dept.name}
                  </MenuItem>
                ))}
              </TextField>

              {/* Designation */}
              <TextField
                select
                label="Designation"
                value={selectedDesignation}
                onChange={(e) => {
                  const id = e.target.value;
                  setSelectedDesignation(id);
                  setSelectedEmployee("");
                  fetchEmployeesByDesignation(id, false);
                }}
                sx={{ width: 230 }}
                size="small"
              >
                {designations.map((d) => (
                  <MenuItem key={d._id} value={d._id}>
                    {d.name}
                  </MenuItem>
                ))}
              </TextField>

              {/* Employee */}
              <Box
                sx={{
                  width: 300,
                  border: "1px solid #ccc",
                  borderRadius: 2,
                  p: 2,
                  maxHeight: 200,
                  overflowY: "auto",
                }}
              >
                <Typography sx={{ fontWeight: 500, mb: 1 }}>Select Employee</Typography>

                {employees.map((emp) => (
                  <FormControlLabel
                    key={emp._id}
                    control={
                      <Checkbox
                        checked={selectedEmployee.includes(emp._id)}
                        onChange={() => {
                          if (selectedEmployee.includes(emp._id)) {
                            setSelectedEmployee(
                              selectedEmployee.filter((id) => id !== emp._id)
                            );
                          } else {
                            setSelectedEmployee([...selectedEmployee, emp._id]);
                          }
                        }}
                      />
                    }
                    label={emp.name}
                    sx={{ display: "block" }}
                  />

                ))}


              </Box>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={claimReporting}
                    onChange={(e) => setClaimReporting(e.target.checked)}
                  />
                }
                label="Is Reporting Person"
              />


            </Box>

            <Box mt={2}>
              <Button sx={{ ml: 115 }} onClick={() => setActiveStep(0)}>Back</Button>
              <Button variant="contained" onClick={() => setActiveStep(2)} sx={{ mr: 2 }}>
                Next
              </Button>

            </Box>
          </>
        )}

        {/* ---------------- STEP 3 ---------------- */}
        {activeStep === 2 && (
          <>
            <Typography sx={{ mb: 1 }}></Typography>

            <Box display="flex" gap={2} flexWrap="wrap">
              {/* Department */}
              <TextField
                select
                label="Department"
                value={leaveDepartment}
                onChange={(e) => {
                  const id = e.target.value;
                  setLeaveDepartment(id);
                  setLeaveDesignation("");
                  setLeaveEmployee("");
                  fetchDesignationsByDepartment(id, true);
                }}
                sx={{ width: 230 }}
                size="small"
              >
                {departments.map((dept) => (
                  <MenuItem key={dept._id} value={dept._id}>
                    {dept.name}
                  </MenuItem>
                ))}
              </TextField>

              {/* Designation */}
              <TextField
                select
                label="Designation"
                value={leaveDesignation}
                onChange={(e) => {
                  const id = e.target.value;
                  setLeaveDesignation(id);
                  setLeaveEmployee("");
                  fetchEmployeesByDesignation(id, true);
                }}
                sx={{ width: 230 }}
                size="small"
              >
                {leaveDesignations.map((d) => (
                  <MenuItem key={d._id} value={d._id}>
                    {d.name}
                  </MenuItem>
                ))}
              </TextField>

              {/* Employee */}
              <Box
                sx={{
                  width: 300,
                  border: "1px solid #ccc",
                  borderRadius: 2,
                  p: 2,
                  maxHeight: 200,
                  overflowY: "auto",
                }}
              >
                <Typography sx={{ fontWeight: 500, mb: 1 }}>Select Employee</Typography>

                {leaveEmployees.map((emp) => (
                  <FormControlLabel
                    key={emp._id}
                    control={
                      <Checkbox
                        checked={leaveEmployee.includes(emp._id)}
                        onChange={() => {
                          if (leaveEmployee.includes(emp._id)) {
                            setLeaveEmployee(
                              leaveEmployee.filter((id) => id !== emp._id)
                            );
                          } else {
                            setLeaveEmployee([...leaveEmployee, emp._id]);
                          }
                        }}
                      />
                    }
                    label={emp.name}
                    sx={{ display: "block" }}
                  />
                ))}
              </Box>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={claimReporting}
                    onChange={(e) => setClaimReporting(e.target.checked)}
                  />
                }
                label="Is Reporting Person"
              />


            </Box>

            <Box mt={2}>
              <Button sx={{ ml: 115 }} onClick={() => setActiveStep(1)}>Back</Button>
              <Button variant="contained" onClick={() => setActiveStep(3)}>
                Next
              </Button>

            </Box>
          </>
        )}

        {/* ---------------- STEP 4 ---------------- */}
        {activeStep === 3 && (
          <>
            <Box display="flex" alignItems="center" gap={1}>
              <Typography sx={{ fontWeight: 500 }}>Working Days in Month:</Typography>
              <TextField
                type="number"
                size="small"
                value={daysInMonth}
                onChange={(e) => setDaysInMonth(e.target.value)}
                sx={{ width: 150 }}
              />
            </Box>

            <Typography sx={{ mt: 2, mb: 1, fontWeight: 500 }}>
              Select Weekdays:
            </Typography>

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

            <Box mt={2}>
              <Button sx={{ ml: 115 }} onClick={() => setActiveStep(2)}>Back</Button>
              <Button variant="contained" onClick={() => setActiveStep(4)} sx={{ mr: 2 }}>
                Next
              </Button>

            </Box>
          </>
        )}

        
        {activeStep === 4 && (
          <>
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

            <Box
              sx={{
                width: 280,
                border: "1px solid #ddd",
                borderRadius: 2,
                p: 2, mt: 2,
                maxHeight: 250,
                overflowY: "auto",
              }}
            >
              <Typography sx={{ fontWeight: 600, mb: 1, }}>
                Select Departments
              </Typography>

              {departments.map((dept) => (
                <FormControlLabel
                  key={dept._id}
                  control={
                    <Checkbox
                      checked={timesheetDepts.includes(dept._id)}
                      onChange={() => {
                        if (timesheetDepts.includes(dept._id)) {
                          setTimesheetDepts(timesheetDepts.filter((id) => id !== dept._id));
                        } else {
                          setTimesheetDepts([...timesheetDepts, dept._id]);
                        }
                      }}

                    />
                  }
                  label={dept.name}
                  sx={{ display: "block" }}
                />
              ))}
            </Box>

            <Button sx={{ ml: 110 }} onClick={() => setActiveStep(3)}>Back</Button>
            <Button variant="contained" onClick={() => setActiveStep(5)} sx={{ mr: 2 }}>
              Next
            </Button>

          </>
        )}

        {activeStep === 5 && (
          <>
            <Typography sx={{ mb: 1 }}></Typography>

            <Box display="flex" gap={2} flexWrap="wrap">
              {/* Department */}
              <TextField
                select
                label="Department"
                value={leaveDepartment}
                onChange={(e) => {
                  const id = e.target.value;
                  setLeaveDepartment(id);
                  setLeaveDesignation("");
                  setLeaveEmployee("");
                  fetchDesignationsByDepartment(id, true);
                }}
                sx={{ width: 230 }}
                size="small"
              >
                {departments.map((dept) => (
                  <MenuItem key={dept._id} value={dept._id}>
                    {dept.name}
                  </MenuItem>
                ))}
              </TextField>

              {/* Designation */}
              <TextField
                select
                label="Designation"
                value={leaveDesignation}
                onChange={(e) => {
                  const id = e.target.value;
                  setLeaveDesignation(id);
                  setLeaveEmployee("");
                  fetchEmployeesByDesignation(id, true);
                }}
                sx={{ width: 230 }}
                size="small"
              >
                {leaveDesignations.map((d) => (
                  <MenuItem key={d._id} value={d._id}>
                    {d.name}
                  </MenuItem>
                ))}
              </TextField>

              {/* Employee */}
              <Box
                sx={{
                  width: 300,
                  border: "1px solid #ccc",
                  borderRadius: 2,
                  p: 2,
                  maxHeight: 200,
                  overflowY: "auto",
                }}
              >
                <Typography sx={{ fontWeight: 500, mb: 1 }}>Select Employee</Typography>

                {leaveEmployees.map((emp) => (
                  <FormControlLabel
                    key={emp._id}
                    control={
                      <Checkbox
                        checked={leaveEmployee.includes(emp._id)}
                        onChange={() => {
                          if (leaveEmployee.includes(emp._id)) {
                            setLeaveEmployee(
                              leaveEmployee.filter((id) => id !== emp._id)
                            );
                          } else {
                            setLeaveEmployee([...leaveEmployee, emp._id]);
                          }
                        }}
                      />
                    }
                    label={emp.name}
                    sx={{ display: "block" }}
                  />
                ))}
              </Box>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={claimReporting}
                    onChange={(e) => setClaimReporting(e.target.checked)}
                  />
                }
                label="Is Reporting Person"
              />


            </Box>

            <Box mt={2}>
              <Button sx={{ ml: 115 }} onClick={() => setActiveStep(1)}>Back</Button>
              <Button variant="contained" color="primary" onClick={handleSubmit} sx={{ ml: 125, mt: -7 }}>
                Save
              </Button>

            </Box>
          </>
        )}
      </Box>

      <ToastContainer position="top-right" autoClose={3000} />
    </Box>
  );

}

export default Configuration;
