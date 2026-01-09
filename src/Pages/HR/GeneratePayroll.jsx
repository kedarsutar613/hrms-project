import React, { useState, useEffect } from 'react';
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
} from '@mui/material';
import { DesignationService } from '../../API/HR Services/Designation.service';
import { DepartmentService } from '../../API/HR Services/Department.service';
import { EmployeService } from '../../API/HR Services/Employee.service';
import { PayrollService } from '../../API/HR Services/Payroll.Service';
import { ConfigurationsService } from '../../API/HR Services/configurations';
import { GeneratePayrollService } from '../../API/HR Services/GeneratePayroll.Service';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const configService = new ConfigurationsService();
const designationService = new DesignationService();
const departmentService = new DepartmentService();
const employeService = new EmployeService();
const generatePayrollService = new GeneratePayrollService();
const payrollService = new PayrollService();

function GeneratePayroll() {
  const [formData, setFormData] = useState({
    designation: '',
    department: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
  });
  const [loading, setLoading] = useState(false);
  const [designations, setDesignations] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [advances, setAdvances] = useState({});
  const [workedDays, setWorkedDays] = useState({});
  const [payrollRecords, setPayrollRecords] = useState([]);
  const [selectedEmployees, setSelectedEmployees] = useState(new Set());
  const [config, setConfig] = useState(null);

  useEffect(() => {
    fetchDesignations();
    fetchDepartments();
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
      const records = await generatePayrollService.getPayrollStatus(
        month,
        year
      );
      setPayrollRecords(records || []);
    } catch (error) {
      console.error('❌ Error fetching payroll statuses:', error);
      toast.error('Failed to fetch existing payroll statuses.');
      setPayrollRecords([]);
    }
  };

  const fetchConfigurations = async () => {
    try {
      const response = await configService.getconfigurations();
      const configData = Array.isArray(response?.data)
        ? response.data[0]
        : response?.data;
      setConfig(configData);
    } catch (error) {
      console.error('❌ Error fetching configurations:', error);
      toast.error('Failed to load configurations');
    }
  };

  const fetchDesignations = async () => {
    try {
      const response = await designationService.getDesignations();
      const data = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.data)
            ? response.data.data
            : [];
      setDesignations(data);
    } catch (error) {
      console.error('❌ Error fetching designations:', error);
      toast.error('Failed to load designations');
      setDesignations([]);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await departmentService.getDepartments();
      console.log("Department response: ", response);
      const data = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.data)
            ? response.data.data
            : [];
      setDepartments(data);
    } catch (error) {
      console.error('❌ Error fetching departments:', error);
      toast.error('Failed to load departments');
      setDepartments([]);
    }
  };

  const fetchEmployeesByDepartment = async (departmentId) => {
    if (!departmentId) {
      setEmployees([]);
      return;
    }
    try {
      const response =
        await employeService.getEmployeesByDepartment(departmentId);
      const data = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.data)
            ? response.data.data
            : [];
      setEmployees(data);
      if (data.length > 0) {
        const employeeIds = data.map((emp) => emp._id);
        fetchPayrollStatuses(formData.month, formData.year);
        fetchAdvancesForEmployees(employeeIds);
        fetchWorkedDaysForEmployees(employeeIds);
      }
    } catch (error) {
      console.error('❌ Error fetching employees:', error);
      toast.error('Failed to fetch employees');
      setEmployees([]);
    }
  };

  const fetchAdvancesForEmployees = async (employeeIds) => {
    try {
      const advancePromises = employeeIds.map((id) =>
        generatePayrollService.getAdvancesByEmployeeId(id)
      );
      const advancesResults = await Promise.all(advancePromises);

      const advancesMap = {};
      const selectedMonth = formData.month - 1;
      const selectedYear = formData.year;

      employeeIds.forEach((id, index) => {
        const advancesForEmployee = advancesResults[index] || [];
        const totalAdvanceForMonth = advancesForEmployee.reduce(
          (sum, advance) => {
            const advanceDate = new Date(advance.createdAt);
            if (
              advanceDate.getMonth() === selectedMonth &&
              advanceDate.getFullYear() === selectedYear
            ) {
              return sum + (advance.amount || 0);
            }
            return sum;
          },
          0
        );
        advancesMap[id] = totalAdvanceForMonth;
      });

      setAdvances(advancesMap);
    } catch (error) {
      console.error('❌ Error fetching advances:', error);
      toast.error('Failed to fetch advances for employees');
    }
  };

  const fetchWorkedDaysForEmployees = async (employeeIds) => {
    try {
      const attendancePromises = employeeIds.map((id) =>
        generatePayrollService.getAttendanceByEmployeeId(id)
      );
      const attendanceResults = await Promise.all(attendancePromises);

      const workedDaysMap = {};
      const selectedMonth = formData.month - 1;
      const selectedYear = formData.year;

      employeeIds.forEach((id, index) => {
        const attendanceForEmployee = attendanceResults[index] || [];
        const workedDaysInMonth = attendanceForEmployee.filter((att) => {
          const attendanceDate = new Date(att.date);
          return (
            attendanceDate.getMonth() === selectedMonth &&
            attendanceDate.getFullYear() === selectedYear
          );
        }).length;
        workedDaysMap[id] = workedDaysInMonth;
      });
      setWorkedDays(workedDaysMap);
    } catch (error) {
      console.error('❌ Error fetching attendance:', error);
      toast.error('Failed to fetch attendance for employees');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === 'department') {
      fetchEmployeesByDepartment(value);
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();

    const employeesToProcess = employees.filter((emp) =>
      selectedEmployees.has(emp._id)
    );

    if (employeesToProcess.length === 0) {
      toast.warn('⚠️ Please select at least one employee to generate payroll.');
      return;
    }

    setLoading(true);
    try {
      const alreadyGenerated = employeesToProcess.filter(
        (emp) =>
          payrollRecords.find((record) => record.employee === emp._id)
            ?.payslipGenerated
      );

      if (alreadyGenerated.length > 0) {
        const names = alreadyGenerated.map((e) => e.name).join(', ');
        toast.warn(
          `Payroll already generated for: ${names}. These employees will be skipped.`
        );
      }

      const finalEmployeesToProcess = employeesToProcess.filter(
        (emp) =>
          !payrollRecords.find((record) => record.employee === emp._id)
            ?.payslipGenerated
      );

      if (finalEmployeesToProcess.length === 0) {
        toast.info('No new payrolls to generate.');
        setLoading(false);
        return;
      }

      const payrollPromises = finalEmployeesToProcess.map((emp) => {
        const compensation = emp.compensationDetails || {};

        // ✅ SAME AS TABLE
        const totalWorkedDays = workedDays[emp._id] || 0;
        const grossMonthlySalary = compensation?.monthlySalary || 0;
        const advanceAmount = advances[emp._id] || 0;

        // --- ESIC LOGIC (same as table) ---
        let isESICApplicableForMonth = false;
        const isESICEnabledForEmployee =
          emp.financeDetails?.isEsiApplicable === true ||
          emp.financeDetails?.isEsiApplicable === 'Yes';

        const esicLimit = config?.esicSalaryLimit
          ? parseFloat(config.esicSalaryLimit)
          : 21000;
        const employeeEsicRate = config?.employeeESICContribution
          ? parseFloat(config.employeeESICContribution) / 100
          : 0.0075;

        if (isESICEnabledForEmployee) {
          const esicChangeDate = compensation?.esicChangeDate;

          if (esicChangeDate) {
            const changeDateObj = new Date(esicChangeDate);
            const pYear = parseInt(formData.year);
            const pMonth = parseInt(formData.month) - 1;
            const payrollAbsolute = pYear * 12 + pMonth;
            const cYear = changeDateObj.getFullYear();
            const cMonth = changeDateObj.getMonth();

            let limitMonth, limitYear;
            if (cMonth >= 3 && cMonth <= 8) {
              limitMonth = 8;
              limitYear = cYear;
            } else {
              limitMonth = 2;
              limitYear = cMonth >= 9 ? cYear + 1 : cYear;
            }
            const endAbsolute = limitYear * 12 + limitMonth;

            if (payrollAbsolute <= endAbsolute) {
              isESICApplicableForMonth = true;
            } else {
              isESICApplicableForMonth = false;
            }
          } else {
            if (grossMonthlySalary <= esicLimit) {
              isESICApplicableForMonth = true;
            } else {
              isESICApplicableForMonth = false;
            }
          }
        }

        const employeeESIC = isESICApplicableForMonth
          ? parseFloat(
              Math.ceil(grossMonthlySalary * employeeEsicRate).toFixed(2)
            )
          : 0;

        // --- Earnings & Deductions (same as table) ---
        const earningsMap = (compensation?.earnings || []).reduce(
          (acc, item) => {
            acc[item.name] = item.monthly || 0;
            return acc;
          },
          {}
        );

        let deductionsMap = (compensation?.deductions || []).reduce(
          (acc, item) => {
            if (item.name.toLowerCase() !== 'mlwf') {
              acc[item.name.toUpperCase()] = item.monthly || 0;
            }
            return acc;
          },
          {}
        );

        // Ensure all headers exist
        deductionHeaders.forEach((header) => {
          if (!deductionsMap.hasOwnProperty(header.toUpperCase())) {
            deductionsMap[header.toUpperCase()] = 0;
          }
        });

        // Override ESIC with recalculated one
        if (deductionsMap.hasOwnProperty('ESIC')) {
          deductionsMap['ESIC'] = employeeESIC;
        }

        const totalDeductions = Object.values(deductionsMap).reduce(
          (sum, val) => sum + val,
          0
        );

        // ✅ Working Days config (same as table)
        const configWorkingDays = config?.workingDays
          ? parseFloat(config.workingDays)
          : 30;

        // 1. Base Net = Gross - Deductions
        const baseNetSalary = grossMonthlySalary - totalDeductions;

        // 2. Pro-Rata Net
        const proRataNetSalary =
          configWorkingDays > 0
            ? (baseNetSalary / configWorkingDays) * totalWorkedDays
            : baseNetSalary;

        // 3. Final Net = Pro-Rata Net - Advance
        const finalNetSalary = proRataNetSalary - advanceAmount;

        // ✅ PICK DEDUCTION DETAILS FOR PAYLOAD
        const employeePFMonthly = deductionsMap['PF'] || 0;
        const professionalTax = deductionsMap['PT'] || 0;
        const tds = deductionsMap['TDS'] || 0;

        const payload = {
          employeeId: emp._id,
          companyId: emp.company,
          month: formData.month,
          year: formData.year,

          monthlySalary: grossMonthlySalary,
          basicValue: earningsMap['Basic'] || 0,

          daysPresent: totalWorkedDays,
          advance: advanceAmount,

          employeePFMonthly,
          employeeESICMonthly: employeeESIC,
          professionalTax,
          tds,

          components: (compensation?.earnings || []).map((c) => ({
            name: c?.name || 'Other',
            value: c?.monthly || 0,
          })),

          netSalary: Number(finalNetSalary.toFixed(2)),
        };

        return payrollService.addPayroll(payload);
      });

      const results = await Promise.allSettled(payrollPromises);

      const successCount = results.filter(
        (r) => r.status === 'fulfilled'
      ).length;
      const failureCount = results.length - successCount;

      if (successCount > 0) {
        toast.success(
          `Successfully generated payroll for ${successCount} employee(s).`
        );
      }
      if (failureCount > 0) {
        toast.error(
          `Failed to generate payroll for ${failureCount} employee(s).`
        );
      }
    } catch (error) {
      console.error('❌ Error generating payroll:', error);
      toast.error('Something went wrong. Check console.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      const newSelecteds = new Set(employees.map((e) => e._id));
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

  const { earningHeaders, deductionHeaders } = React.useMemo(() => {
    const earningNames = new Set();
    const deductionNames = new Set();
    employees.forEach((emp) => {
      emp.compensationDetails?.earnings?.forEach((comp) => {
        earningNames.add(comp.name);
      });
      emp.compensationDetails?.deductions?.forEach((comp) => {
        if (comp.name.toLowerCase() !== 'mlwf') {
          deductionNames.add(comp.name);
        }
      });
    });
    return {
      earningHeaders: Array.from(earningNames),
      deductionHeaders: Array.from(deductionNames),
    };
  }, [employees]);

  return (
    <Box sx={{ p: 3, maxWidth: 1250, mx: 'auto', mt: -3, mr: -4, ml: -4 }}>
      <Typography variant="h4" fontWeight="bold" mb={3}>
        Generate Payroll
      </Typography>

      <Paper elevation={3} sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} alignItems="flex-end">
            {/* <Grid item xs={12} sm={6}>
              <label
                htmlFor="designation"
                style={{ marginBottom: 8, display: 'block' }}
              >
                Designation<span style={{ color: 'red' }}> *</span>
              </label>
              <TextField
                select
                fullWidth
                name="designation"
                value={formData.designation}
                onChange={handleChange}
                required
                sx={{
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              >
                <MenuItem value="">Select Designation</MenuItem>
                {designations.map((desig) => (
                  <MenuItem key={desig._id} value={desig._id}>
                    {desig.name || desig.designationName}
                  </MenuItem>
                ))}
              </TextField>
            </Grid> */}

            <Grid item xs={12} sm={6}>
              <label
                htmlFor="department"
                style={{ marginBottom: 8, display: 'block' }}
              >
                Department<span style={{ color: 'red' }}> *</span>
              </label>
              <TextField
                select
                fullWidth
                name="department"
                value={formData.department}
                onChange={handleChange}
                required
                sx={{
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              >
                <MenuItem value="">Select Designation</MenuItem>
                {departments.map((department) => (
                  <MenuItem key={department._id} value={department._id}>
                    {department.name || department.departmentName}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={3}>
              <label
                htmlFor="month"
                style={{ marginBottom: 8, display: 'block' }}
              >
                Month<span style={{ color: 'red' }}> *</span>
              </label>
              <TextField
                select
                fullWidth
                name="month"
                value={formData.month}
                onChange={handleChange}
                required
                sx={{ '& .MuiInputBase-root': { height: '40px' } }}
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <MenuItem key={i + 1} value={i + 1}>
                    {new Date(0, i).toLocaleString('default', {
                      month: 'long',
                    })}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={3}>
              <label
                htmlFor="year"
                style={{ marginBottom: 8, display: 'block' }}
              >
                Year<span style={{ color: 'red' }}> *</span>
              </label>
              <TextField
                select
                fullWidth
                name="year"
                value={formData.year}
                onChange={handleChange}
                required
                sx={{ '& .MuiInputBase-root': { height: '40px' } }}
              >
                {Array.from(
                  { length: 10 },
                  (_, i) => new Date().getFullYear() - 5 + i
                ).map((year) => (
                  <MenuItem key={year} value={year}>
                    {year}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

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
                  'Generate Payroll'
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
                      indeterminate={
                        selectedEmployees.size > 0 &&
                        selectedEmployees.size < employees.length
                      }
                      checked={
                        employees.length > 0 &&
                        selectedEmployees.size === employees.length
                      }
                      onChange={handleSelectAll}
                    />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Employee</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>
                    Total Worked Days
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>
                    Monthly Salary
                  </TableCell>
                  {earningHeaders.map((name) => (
                    <TableCell key={name} sx={{ fontWeight: 'bold' }}>
                      {name}
                    </TableCell>
                  ))}
                  {deductionHeaders.map((name) => (
                    <TableCell key={name} sx={{ fontWeight: 'bold' }}>
                      {name}
                    </TableCell>
                  ))}
                  <TableCell sx={{ fontWeight: 'bold' }}>Advance</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Net Salary</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {employees.map((emp) => {
                  const isSelected = selectedEmployees.has(emp._id);
                  const isGenerated =
                    payrollRecords.find((record) => record.employee === emp._id)
                      ?.payslipGenerated || false;
                  const compensation = emp.compensationDetails;

                  const totalWorkedDays = workedDays[emp._id] || 0;
                  const grossMonthlySalary = compensation?.monthlySalary || 0;
                  const advanceAmount = advances[emp._id] || 0;

                  // --- ESIC LOGIC ---
                  let isESICApplicableForMonth = false;
                  const isESICEnabledForEmployee =
                    emp.financeDetails?.isEsiApplicable === true ||
                    emp.financeDetails?.isEsiApplicable === 'Yes';
                  const esicLimit = config?.esicSalaryLimit
                    ? parseFloat(config.esicSalaryLimit)
                    : 21000;
                  const employeeEsicRate = config?.employeeESICContribution
                    ? parseFloat(config.employeeESICContribution) / 100
                    : 0.0075;

                  if (isESICEnabledForEmployee) {
                    const esicChangeDate =
                      emp.compensationDetails?.esicChangeDate;

                    if (esicChangeDate) {
                      const changeDateObj = new Date(esicChangeDate);
                      const pYear = parseInt(formData.year);
                      const pMonth = parseInt(formData.month) - 1;
                      const payrollAbsolute = pYear * 12 + pMonth;
                      const cYear = changeDateObj.getFullYear();
                      const cMonth = changeDateObj.getMonth();

                      let limitMonth, limitYear;
                      if (cMonth >= 3 && cMonth <= 8) {
                        limitMonth = 8;
                        limitYear = cYear;
                      } else {
                        limitMonth = 2;
                        limitYear = cMonth >= 9 ? cYear + 1 : cYear;
                      }
                      const endAbsolute = limitYear * 12 + limitMonth;

                      if (payrollAbsolute <= endAbsolute) {
                        isESICApplicableForMonth = true;
                      } else {
                        isESICApplicableForMonth = false;
                      }
                    } else {
                      if (grossMonthlySalary <= esicLimit) {
                        isESICApplicableForMonth = true;
                      } else {
                        isESICApplicableForMonth = false;
                      }
                    }
                  }

                  const employeeESIC = isESICApplicableForMonth
                    ? parseFloat(
                        Math.ceil(
                          grossMonthlySalary * employeeEsicRate
                        ).toFixed(2)
                      )
                    : 0;

                  const earningsMap = (compensation?.earnings || []).reduce(
                    (acc, item) => {
                      acc[item.name] = item.monthly || 0;
                      return acc;
                    },
                    {}
                  );

                  let deductionsMap = (compensation?.deductions || []).reduce(
                    (acc, item) => {
                      if (item.name.toLowerCase() !== 'mlwf') {
                        acc[item.name.toUpperCase()] = item.monthly || 0;
                      }
                      return acc;
                    },
                    {}
                  );

                  deductionHeaders.forEach((header) => {
                    if (!deductionsMap.hasOwnProperty(header.toUpperCase())) {
                      deductionsMap[header.toUpperCase()] = 0;
                    }
                  });

                  if (deductionsMap.hasOwnProperty('ESIC')) {
                    deductionsMap['ESIC'] = employeeESIC;
                  }

                  const totalDeductions = Object.values(deductionsMap).reduce(
                    (sum, val) => sum + val,
                    0
                  );

                  // ✅ NEW NET SALARY CALCULATION based on Config Working Days
                  const configWorkingDays = config?.workingDays
                    ? parseFloat(config.workingDays)
                    : 30;

                  // 1. Base Net = Gross - Deductions
                  const baseNetSalary = grossMonthlySalary - totalDeductions;

                  // 2. Pro-Rata Calculation: (Base Net / Config Days) * Worked Days
                  // Safety check to avoid division by zero
                  const proRataNetSalary =
                    configWorkingDays > 0
                      ? (baseNetSalary / configWorkingDays) * totalWorkedDays
                      : baseNetSalary; // Fallback if config is 0

                  // 3. Final Net = Pro-Rata Net - Advance
                  const netSalary = proRataNetSalary - advanceAmount;

                  return (
                    <TableRow key={emp._id} hover selected={isSelected}>
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={isSelected}
                          onChange={() => handleSelectOne(emp._id)}
                        />
                      </TableCell>
                      <TableCell>{emp.name || '-'}</TableCell>
                      <TableCell>
                        {isGenerated ? (
                          <Chip
                            label="Generated"
                            color="success"
                            size="small"
                          />
                        ) : (
                          <Chip label="Pending" color="warning" size="small" />
                        )}
                      </TableCell>
                      <TableCell>{totalWorkedDays}</TableCell>
                      <TableCell>{grossMonthlySalary}</TableCell>
                      {earningHeaders.map((name) => (
                        <TableCell
                          key={`earn-${name}`}
                          sx={{
                            backgroundColor: earningsMap.hasOwnProperty(name)
                              ? 'inherit'
                              : '#fafafa',
                            color: earningsMap.hasOwnProperty(name)
                              ? 'inherit'
                              : '#9e9e9e',
                          }}
                        >
                          {earningsMap[name] ?? 0}
                        </TableCell>
                      ))}
                      {deductionHeaders.map((name) => (
                        <TableCell
                          key={`deduct-${name.toUpperCase()}`}
                          sx={{
                            backgroundColor: deductionsMap.hasOwnProperty(
                              name.toUpperCase()
                            )
                              ? 'inherit'
                              : '#fafafa',
                            color: deductionsMap.hasOwnProperty(
                              name.toUpperCase()
                            )
                              ? 'inherit'
                              : '#9e9e9e',
                          }}
                        >
                          {deductionsMap[name.toUpperCase()] ?? 0}
                        </TableCell>
                      ))}
                      <TableCell>{advanceAmount}</TableCell>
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
