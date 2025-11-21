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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  Chip,
} from "@mui/material";
import { DesignationService } from "../../API/HR Services/Designation.service";
import { EmployeService } from "../../API/HR Services/Employee.service";
import { PayrollService } from "../../API/HR Services/Payroll.Service";
import { ConfigurationsService } from "../../API/HR Services/configurations";
import { GeneratePayrollService } from "../../API/HR Services/GeneratePayroll.Service";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const configService = new ConfigurationsService();
const designationService = new DesignationService();
const employeService = new EmployeService();
const generatePayrollService = new GeneratePayrollService();
const payrollService = new PayrollService(); // Use PayrollService for adding records

function GeneratePayroll() {
  const [formData, setFormData] = useState({
    designation: "",
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
  });
  const [loading, setLoading] = useState(false);
  const [designations, setDesignations] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [advances, setAdvances] = useState({});
  const [workedDays, setWorkedDays] = useState({});
  const [payrollRecords, setPayrollRecords] = useState([]);
  const [selectedEmployees, setSelectedEmployees] = useState(new Set());
  const [config, setConfig] = useState(null);

  
  useEffect(() => {
    fetchDesignations();
    fetchConfigurations();
  }, []);


  useEffect(() => {
    if (employees.length > 0) {
      const employeeIds = employees.map((emp) => emp._id);
      fetchPayrollStatuses(formData.month, formData.year);
      fetchAdvancesForEmployees(employeeIds);
      fetchWorkedDaysForEmployees(employeeIds);
    }
  }, [formData.month, formData.year, employees]);

  const fetchPayrollStatuses = async (month, year) => {
    try {
      const records = await payrollService.getPayrollStatus(month, year);
      setPayrollRecords(records || []);
    } catch (error) {
      console.error("❌ Error fetching payroll statuses:", error);
      toast.error("Failed to fetch existing payroll statuses.");
      setPayrollRecords([]);
    }
  };

  const fetchConfigurations = async () => {
    try {
      const response = await configService.getconfigurations();
      
      const configData = Array.isArray(response?.data) ? response.data[0] : response?.data;
      setConfig(configData);
    } catch (error) {
      console.error("❌ Error fetching configurations:", error);
      toast.error("Failed to load configurations");
    }
  };

  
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
      // After fetching employees, fetch their advance details
      if (data.length > 0) {
        const employeeIds = data.map((emp) => emp._id);
        fetchPayrollStatuses(formData.month, formData.year);
        fetchAdvancesForEmployees(employeeIds);
        fetchWorkedDaysForEmployees(employeeIds);
      }
    } catch (error) {
      console.error("❌ Error fetching employees:", error);
      toast.error("Failed to fetch employees");
      setEmployees([]);
    }
  };

  const fetchAdvancesForEmployees = async (employeeIds) => {
    try {
      const advancePromises = employeeIds.map(id => generatePayrollService.getAdvancesByEmployeeId(id));
      const advancesResults = await Promise.all(advancePromises);

      const advancesMap = {};
      const selectedMonth = formData.month - 1; // JS months are 0-11
      const selectedYear = formData.year;

      employeeIds.forEach((id, index) => {
        const advancesForEmployee = advancesResults[index] || []; // Corrected: access directly, not .data
        const totalAdvanceForMonth = advancesForEmployee.reduce((sum, advance) => {
          const advanceDate = new Date(advance.createdAt); // Corrected: use advance.createdAt
          if (advanceDate.getMonth() === selectedMonth && advanceDate.getFullYear() === selectedYear) {
            return sum + (advance.amount || 0);
          }
          return sum;
        }, 0);
        advancesMap[id] = totalAdvanceForMonth;
      });

      setAdvances(advancesMap);
    } catch (error) {
      console.error("❌ Error fetching advances:", error);
      toast.error("Failed to fetch advances for employees");
    }
  };

  const fetchWorkedDaysForEmployees = async (employeeIds) => {
    try {
      const attendancePromises = employeeIds.map((id) =>
        generatePayrollService.getAttendanceByEmployeeId(id)
      );
      const attendanceResults = await Promise.all(attendancePromises);

      const workedDaysMap = {};
      const selectedMonth = formData.month - 1; // JS months are 0-11
      const selectedYear = formData.year;

      employeeIds.forEach((id, index) => {
        const attendanceForEmployee = attendanceResults[index] || [];
        const workedDaysInMonth = attendanceForEmployee.filter((att) => {
          const attendanceDate = new Date(att.date);
          return attendanceDate.getMonth() === selectedMonth && attendanceDate.getFullYear() === selectedYear;
        }).length;
        workedDaysMap[id] = workedDaysInMonth;
      });
      setWorkedDays(workedDaysMap);
    } catch (error) {
      console.error("❌ Error fetching attendance:", error);
      toast.error("Failed to fetch attendance for employees");
    }
  };

  // ✅ Handle dropdown changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === "designation") {
      fetchEmployeesByDesignation(value);
    }
  };

  // ✅ Handle Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const employeesToProcess = employees.filter(emp => selectedEmployees.has(emp._id));

    if (employeesToProcess.length === 0) {
      toast.warn("⚠️ Please select at least one employee to generate payroll.");
      return;
    }

    setLoading(true);
    try {
      const alreadyGenerated = employeesToProcess.filter(emp => 
        payrollRecords.find(record => record._id === emp._id)?.payslipGenerated
      );

      if (alreadyGenerated.length > 0) {
        const names = alreadyGenerated.map(e => e.name).join(', ');
        toast.warn(`Payroll already generated for: ${names}. These employees will be skipped.`);
      }

      const finalEmployeesToProcess = employeesToProcess.filter(emp => 
        !payrollRecords.find(record => record._id === emp._id)?.payslipGenerated
      );

      if (finalEmployeesToProcess.length === 0) {
        toast.info("No new payrolls to generate.");
        setLoading(false);
        return;
      }


      const payrollPromises = finalEmployeesToProcess.map(emp => {
        const compensation = emp.compensationDetails;
        const workingDays = config?.workingDays || 30;
        const totalWorkedDays = workedDays[emp._id] || 0;
        const perDaySalary = workingDays > 0 ? (compensation?.monthlySalary || 0) / workingDays : 0;
        const deductionForDaysNotWorked = totalWorkedDays < workingDays ? (workingDays - totalWorkedDays) * perDaySalary : 0;

        const payload = {
          employeeId: emp._id,
          companyId: emp.company,
          month: formData.month,
          year: formData.year,
          monthlySalary: compensation?.monthlySalary || 0,
          basicValue: compensation?.basicValue || 0,
          employeePFMonthly: compensation?.employeePFMonthly || 0,
          employeeESICMonthly: compensation?.employeeESICMonthly || 0,
          employerPFMonthly: compensation?.employerPFMonthly || 0,
          employerESICMonthly: compensation?.employerESICMonthly || 0,
          components: compensation?.components || [],
          advance: advances[emp._id] || 0,
          daysPresent: totalWorkedDays,
          total: (compensation?.monthlySalary || 0) +
                 (compensation?.employerESICMonthly || 0) +
                 (compensation?.employerPFMonthly || 0) -
                 (advances[emp._id] || 0) -
                 (compensation?.employeePFMonthly || 0) -
                 (compensation?.employeeESICMonthly || 0) -
                 deductionForDaysNotWorked,
        };
        return payrollService.addPayroll(payload);
      });

      const results = await Promise.allSettled(payrollPromises);

      const successCount = results.filter(r => r.status === 'fulfilled').length;
      const failureCount = results.length - successCount;

      if (successCount > 0) {
        toast.success(`Successfully generated payroll for ${successCount} employee(s).`);
      }
      if (failureCount > 0) {
        toast.error(`Failed to generate payroll for ${failureCount} employee(s).`);
      }

    } catch (error) {
      console.error("❌ Error generating payroll:", error);
      toast.error("Something went wrong. Check console.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      const newSelecteds = new Set(employees.map(e => e._id));
      setSelectedEmployees(newSelecteds);
    } else {
      setSelectedEmployees(new Set());
    }
  };

  const handleSelectOne = (employeeId) => {
    const newSelecteds = new Set(selectedEmployees);
    if (newSelecteds.has(employeeId)) {
      newSelecteds.delete(employeeId);
    } else {
      newSelecteds.add(employeeId);
    }
    setSelectedEmployees(newSelecteds);
  };

  // Get all unique component names to create dynamic table headers
  const componentHeaders = React.useMemo(() => {
    const allComponentNames = new Set();
    employees.forEach(emp => {
      emp.compensationDetails?.components?.forEach(comp => {
        allComponentNames.add(comp.name);
      });
    });
    return Array.from(allComponentNames);
  }, [employees]);

  // ✅ UI
  return (
    <Box sx={{ p: 3, maxWidth: 1250, mx: "auto" ,mt: -3, mr: -4, ml: -4  }}>
      <Typography variant="h4" fontWeight="bold" mb={3}>
        Generate Payroll
      </Typography>

      <Paper elevation={3} sx={{ p: 3, }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} alignItems="flex-end">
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

            {/* Month Dropdown */}
            <Grid item xs={12} sm={3}>
              <label
                htmlFor="month"
                style={{ marginBottom: 8, display: "block" }}
              >
                Month<span style={{ color: "red" }}> *</span>
              </label>
              <TextField
                select
                fullWidth
                name="month"
                value={formData.month}
                onChange={handleChange}
                required
                sx={{ "& .MuiInputBase-root": { height: "40px" } }}
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <MenuItem key={i + 1} value={i + 1}>
                    {new Date(0, i).toLocaleString('default', { month: 'long' })}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Year Dropdown */}
            <Grid item xs={12} sm={3}>
              <label
                htmlFor="year"
                style={{ marginBottom: 8, display: "block" }}
              >
                Year<span style={{ color: "red" }}> *</span>
              </label>
              <TextField
                select
                fullWidth
                name="year"
                value={formData.year}
                onChange={handleChange}
                required
                sx={{ "& .MuiInputBase-root": { height: "40px" } }}
              >
                {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 5 + i).map(year => (
                  <MenuItem key={year} value={year}>
                    {year}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Submit Button */}
            <Grid item xs={12} textAlign="right">
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={loading}
                sx={{ mt: 2, width: 200, height: 40 }}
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

        {employees.length > 0 && (
          <TableContainer component={Paper} sx={{ mt: 4, borderRadius: 2 }}>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                  <TableCell padding="checkbox">
                    <Checkbox
                      indeterminate={selectedEmployees.size > 0 && selectedEmployees.size < employees.length}
                      checked={employees.length > 0 && selectedEmployees.size === employees.length}
                      onChange={handleSelectAll}
                    />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Employee</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Monthly Salary</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Basic</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Total Worked Days</TableCell>
                  {componentHeaders.map(name => (
                    <TableCell key={name} sx={{ fontWeight: 'bold' }}>{name}</TableCell>
                  ))}
                  <TableCell sx={{ fontWeight: 'bold' }}>Advance</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Employee PF</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Employer PF</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Employee ESIC</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Employer ESIC</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Net Salary</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {employees.map((emp) => {
                  const isSelected = selectedEmployees.has(emp._id);
                  const isGenerated = payrollRecords.find(record => record._id === emp._id)?.payslipGenerated || false;
                  const compensation = emp.compensationDetails;
                  const monthlySalary = compensation?.monthlySalary || 0;
                  const basicValue = compensation?.basicValue || 0;
                  const employeeComponents = (compensation?.components || []).reduce((acc, comp) => {
                    acc[comp.name] = comp.value || 0;
                    return acc;
                  }, {});
                  const totalWorkedDays = workedDays[emp._id] || 0;
                  const advance = advances[emp._id] || 0;
                  const employeePF = compensation?.employeePFMonthly || 0;
                  const employerPF = compensation?.employerPFMonthly || 0;
                  const employeeESIC = compensation?.employeeESICMonthly || 0;
                  const employerESIC = compensation?.employerESICMonthly || 0;

                  const workingDays = config?.workingDays || 30; // Default to 30 if not configured
                  const perDaySalary = workingDays > 0 ? monthlySalary / workingDays : 0;
                  const deductionForDaysNotWorked =
                    totalWorkedDays < workingDays
                      ? (workingDays - totalWorkedDays) * perDaySalary
                      : 0;
                  const netSalary = monthlySalary + employerESIC + employerPF - advance - employeePF - employeeESIC - deductionForDaysNotWorked;

                  return (
                    <TableRow key={emp._id} hover selected={isSelected}>
                       <TableCell padding="checkbox">
                        <Checkbox
                          checked={isSelected}
                          onChange={() => handleSelectOne(emp._id)}
                        />
                      </TableCell>
                      <TableCell>{emp.name || '-'}</TableCell>
                      <TableCell>{isGenerated ? <Chip label="Generated" color="success" size="small" /> : <Chip label="Pending" color="warning" size="small" />}</TableCell>
                      <TableCell>{monthlySalary}</TableCell>
                      <TableCell>{basicValue}</TableCell>
                      <TableCell>{totalWorkedDays}</TableCell>
                      {componentHeaders.map(name => (
                        <TableCell
                          key={name}
                          sx={{
                            backgroundColor: employeeComponents.hasOwnProperty(name) ? 'inherit' : '#fafafa',
                            color: employeeComponents.hasOwnProperty(name) ? 'inherit' : '#9e9e9e',
                          }}>
                          {employeeComponents[name] ?? 0}
                        </TableCell>
                      ))}
                      <TableCell>{advance}</TableCell>
                      <TableCell>{employeePF}</TableCell>
                      <TableCell>{employerPF}</TableCell>
                      <TableCell>{employeeESIC}</TableCell>
                      <TableCell>{employerESIC}</TableCell>
                      <TableCell>{netSalary.toFixed(2)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        <ToastContainer position="top-right" autoClose={3000} />
      </Paper>
    </Box>
  );
}

export default GeneratePayroll;

