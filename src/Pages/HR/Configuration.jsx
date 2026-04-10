import React, { useState, useEffect } from 'react';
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
} from '@mui/material';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { ConfigurationsService } from '../../API/HR Services/configurations';
import { DepartmentService } from '../../API/HR Services/Department.service';
import { DesignationService } from '../../API/HR Services/Designation.service';
import { EmployeService } from '../../API/HR Services/Employee.service';
import CheckboxList from '../../Components/Common/CheckboxList';
import ApproverSelector from '../../Components/Common/HR/ApproverSelector';
import StepperButtons from '../../Components/Common/HR/StepperButtons';
import PFESICFields from '../../Components/Common/HR/PFESICFields';
import MultiSelectChips from '../../Components/Common/MultiSelectChips';
import CommonPageLayout from "../HR/CommonPageLayout";
const departmentService = new DepartmentService();
const service = new ConfigurationsService();
const employeeService = new EmployeService();
const designationService = new DesignationService();
function Configuration() {
  const basedOnOptions = ['Basic', 'Gross'];

  // 🔹 State for table and OT fields
  const [configItems, setConfigItems] = useState([
    { name: 'PF', value: '', addToCTC: false },
    { name: 'ESIC', value: '', addToCTC: false },
    { name: 'MLWF', value: '', addToCTC: false },
  ]);
  const [otApplicable, setOtApplicable] = useState(false);
  const [basedOn, setBasedOn] = useState('');
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [activeStep, setActiveStep] = useState(0);
  const [selectedDesignation, setSelectedDesignation] = useState('');
  const [leaveDepartment, setLeaveDepartment] = useState('');
  const [leaveDesignations, setLeaveDesignations] = useState([]);
  const [leaveDesignation, setLeaveDesignation] = useState('');
  const [leaveEmployees, setLeaveEmployees] = useState([]);
  const [leaveEmployee, setLeaveEmployee] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState([]);
  const [daysInMonth, setDaysInMonth] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState([]);
  const [selectedDays, setSelectedDays] = useState([]);
  const [advanceEmployee, setAdvanceEmployee] = useState([]);
  const [claimReporting, setClaimReporting] = useState(false);
  const [leaveReporting, setLeaveReporting] = useState(false);
  const [advanceReporting, setAdvanceReporting] = useState(false);

  const [timesheetDepts, setTimesheetDepts] = useState([]);
  const [pfFields, setPfFields] = useState({
    establishmentCode: '',
    regionCode: '',
    officeCode: '',
    estId: '',
    pfContributionPercentage: '',
    employeePensionContribution: '',
    employerPensionContribution: '',
    account2: '',
    account10: '',
    account21: '',
    account22: '',
    retirementAge: '',
    pensionSalaryLimit: '',
    pfSalaryLimit: '',
    groupNumber: '',
    employeeESICContribution: '',
    employerESICContribution: '',
    esicSalaryLimit: '',
    companyInitials: '',
    startNumber: '',
  });

  const daysOfWeek = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];

  const handleDayToggle = (day) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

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
      const data = response?.data?.data || response?.data || {};
      const updatedItems = [
        {
          name: 'PF',
          value: data.pf ?? '',
          addToCTC: data.pfAddToCTC ?? false,
        },
        {
          name: 'ESIC',
          value: data.esic ?? '',
          addToCTC: data.esicAddToCTC ?? false,
        },
        {
          name: 'MLWF',
          value: data.mlwf ?? '',
          addToCTC: data.mlwfAddToCTC ?? false,
        },
      ];
      setConfigItems(updatedItems);

      // ✅ OT fields
      setOtApplicable(data.ot ?? false);
      setBasedOn(data.otBasedOn ?? '');

      // ✅ Working days & week
      setDaysInMonth(data.payrollDaysInMonth ?? '');
      setSelectedDays(data.workWeek || []);

      // ***********************
      //  APPROVER DEFAULTS FIX
      // ***********************

      const leaveData = data.approvers?.find((a) => a.requestType === 'Leave');
      if (leaveData) {
        setLeaveEmployee(leaveData.approverIds || []);
        setLeaveReporting(leaveData.isReportingPerson || false);
      }

      const claimData = data.approvers?.find((a) => a.requestType === 'Claim');
      if (claimData) {
        setSelectedEmployee(claimData.approverIds || []);
        setClaimReporting(claimData.isReportingPerson || false);
      }

      const advanceData = data.approvers?.find(
        (a) => a.requestType === 'Advance'
      );
      if (advanceData) {
        setAdvanceEmployee(advanceData.approverIds || []);
        setAdvanceReporting(advanceData.isReportingPerson || false);
      }

      setPfFields({
        establishmentCode: data.establishmentCode || '',
        regionCode: data.regionCode || '',
        officeCode: data.officeCode || '',
        estId: data.estId || '',
        pfContributionPercentage: data.pfContributionPercentage || '',
        employeePensionContribution: data.employeePensionContribution || '',
        employerPensionContribution: data.employerPensionContribution || '',
        account2: data.account2 || '',
        account10: data.account10 || '',
        account21: data.account21 || '',
        account22: data.account22 || '',
        retirementAge: data.retirementAge || '',
        pensionSalaryLimit: data.pensionSalaryLimit || '',
        pfSalaryLimit: data.pfSalaryLimit || '',
        groupNumber: data.groupNumber || '',
        employeeESICContribution: data.employeeESICContribution || '',
        employerESICContribution: data.employerESICContribution || '',
        esicSalaryLimit: data.esicSalaryLimit || '',
        companyInitials: data.companyInitials || '',
        startNumber: data.startNumber || '',
      });

      setTimesheetDepts(data.timesheetMandatoryForDepts || []);
    } catch (err) {}
  };

  const fetchDepartments = async () => {
    try {
      const res = await departmentService.getDepartments();
      const data = res?.data;
      setDepartments(Array.isArray(data) ? data : data ? [data] : []);
    } catch (err) {
      setDepartments([]);
    }
  };

  const fetchDesignationsByDepartment = async (
    departmentId,
    isLeave = false
  ) => {
    try {
      const res =
        await designationService.getDesignationsByDepartment(departmentId);
      const data = res?.data;
      const formatted = Array.isArray(data) ? data : data ? [data] : [];

      if (isLeave) setLeaveDesignations(formatted);
      else setDesignations(formatted);
    } catch (err) {
      if (isLeave) setLeaveDesignations([]);
      else setDesignations([]);
    }
  };

  const fetchEmployeesByDesignation = async (isLeave = false) => {
    try {
      const res = await employeeService.getEmploye();

      const data = res?.data;
      const list = Array.isArray(data) ? data : Array.isArray(res) ? res : [];

      if (isLeave) setLeaveEmployees(list);
      else setEmployees(list);
    } catch (err) {
      if (isLeave) setLeaveEmployees([]);
      else setEmployees([]);
    }
  };
    // console.log('Fetched Employees:', employees);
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
    const user = JSON.parse(localStorage.getItem('user'));
    const company = user?.company || user?._id || '';

    const payload = {
      company,

      pf: Number(configItems.find((i) => i.name === 'PF')?.value || 0),
      pfAddToCTC: configItems.find((i) => i.name === 'PF')?.addToCTC || false,

      esic: Number(configItems.find((i) => i.name === 'ESIC')?.value || 0),
      esicAddToCTC:
        configItems.find((i) => i.name === 'ESIC')?.addToCTC || false,

      mlwf: Number(configItems.find((i) => i.name === 'MLWF')?.value || 0),
      mlwfAddToCTC:
        configItems.find((i) => i.name === 'MLWF')?.addToCTC || false,

      ot: otApplicable,
      otBasedOn: basedOn,

      approvers: [
        {
          requestType: 'Leave',
          approverIds: leaveEmployee,
          isReportingPerson: leaveReporting,
        },
        {
          requestType: 'Claim',
          approverIds: selectedEmployee,
          isReportingPerson: claimReporting,
        },
        {
          requestType: 'Advance',
          approverIds: advanceEmployee,
          isReportingPerson: advanceReporting,
        },
      ],

      workWeek: selectedDays,
      payrollDaysInMonth: Number(daysInMonth || 0),

      timesheetMandatoryForDepts: timesheetDepts,

      establishmentCode: pfFields.establishmentCode,
      regionCode: pfFields.regionCode,
      officeCode: pfFields.officeCode,
      estId: pfFields.estId,
      pfContributionPercentage: Number(pfFields.pfContributionPercentage),
      employeePensionContribution: Number(pfFields.employeePensionContribution),
      employerPensionContribution: Number(pfFields.employerPensionContribution),
      account2: Number(pfFields.account2),
      account10: Number(pfFields.account10),
      account21: Number(pfFields.account21),
      account22: Number(pfFields.account22),
      retirementAge: Number(pfFields.retirementAge),
      pensionSalaryLimit: Number(pfFields.pensionSalaryLimit),
      pfSalaryLimit: Number(pfFields.pfSalaryLimit),
      groupNumber: pfFields.groupNumber,
      employeeESICContribution: Number(pfFields.employeeESICContribution),
      employerESICContribution: Number(pfFields.employerESICContribution),
      esicSalaryLimit: Number(pfFields.esicSalaryLimit),
      companyInitials: pfFields?.companyInitials,
      startNumber: pfFields?.startNumber,
    };

    try {
      const response = await service.addconfigurations(payload);
      toast.success('Configuration saved successfully!');
      fetchconfigurations();
    } catch (error) {
      toast.error('Failed to save configuration.');
    }
  };

  const steps = [
    'Salary ',
    'Claim ',
    'Leave ',
    'Working Days & Weekdays',
    'General',
    'Advanvce',
    'Salary EMP',
  ];

  return (
   <CommonPageLayout title={  "  Configuration Settings"}>
      {/* <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>
        Configuration Settings
      </Typography> */}
{/* 
      <Box
        sx={{
          p: 3,
          border: '1px solid #ddd',

          boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
        }}
      > */}
        <Stepper activeStep={activeStep} sx={{ mb: 3 }}>
          {steps.map((label, index) => (
            <Step key={label}>
              <StepLabel
                onClick={() => setActiveStep(index)}
                sx={{ cursor: 'pointer' }}
              >
                {label}
              </StepLabel>
            </Step>
          ))}
        </Stepper>
        {activeStep === 0 && (
          <>
            <Typography sx={{ mb: 3, fontWeight: 600 }}>
              Salary Deductions Configuration
            </Typography>

            <TableContainer component={Paper} sx={{ mb: 3 }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                    <TableCell sx={{ fontWeight: 600 }}>
                      Deduction Type
                    </TableCell>

                    <TableCell align="center" sx={{ fontWeight: 600 }}>
                      Add to CTC
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {configItems.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell sx={{ fontWeight: 500 }}>
                        {item.name}
                      </TableCell>
                      <TableCell align="center">
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={item.addToCTC}
                              onChange={(e) =>
                                handleChange(
                                  index,
                                  'addToCTC',
                                  e.target.checked
                                )
                              }
                            />
                          }
                          label=""
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            <StepperButtons
              canGoPrevious={false}
              canGoNext={true}
              isLastStep={false}
              onNext={() => setActiveStep(1)}
              onSubmit={() => {}}
            />
          </>
        )}

        {activeStep === 1 && (
          <>
            <Typography sx={{ mb: 4, fontWeight: 600, fontSize: 18 }}>
              Claim Approvers Configuration
            </Typography>

            <ApproverSelector
              requestType="Claim"
              departments={departments}
              designations={designations}
              employees={employees}
              selectedDepartment={selectedDepartment}
              selectedDesignation={selectedDesignation}
              selectedEmployees={selectedEmployee}
              isReportingPerson={claimReporting}
              onDepartmentChange={(id) => {
                setSelectedDepartment(id);
                setSelectedDesignation('');
                setSelectedEmployee([]);
                fetchDesignationsByDepartment(id, false);
              }}
              onDesignationChange={(id) => {
                setSelectedDesignation(id);
                setSelectedEmployee([]);
                fetchEmployeesByDesignation(false);
              }}
              onEmployeeToggle={(empId) => {
                if (selectedEmployee.includes(empId)) {
                  setSelectedEmployee(
                    selectedEmployee.filter((id) => id !== empId)
                  );
                } else {
                  setSelectedEmployee([...selectedEmployee, empId]);
                }
              }}
              onReportingPersonChange={(checked) => setClaimReporting(checked)}
            />

            <StepperButtons
              canGoPrevious={true}
              canGoNext={true}
              isLastStep={false}
              onPrevious={() => setActiveStep(0)}
              onNext={() => setActiveStep(2)}
              onSubmit={() => {}}
            />
          </>
        )}

        {activeStep === 2 && (
          <>
            <Typography sx={{ mb: 4, fontWeight: 600, fontSize: 18 }}>
              Leave Approvers Configuration
            </Typography>

            <ApproverSelector
              requestType="Leave"
              departments={departments}
              designations={leaveDesignations}
              employees={leaveEmployees}
              selectedDepartment={leaveDepartment}
              selectedDesignation={leaveDesignation}
              selectedEmployees={leaveEmployee}
              isReportingPerson={leaveReporting}
              onDepartmentChange={(id) => {
                setLeaveDepartment(id);
                setLeaveDesignation('');
                setLeaveEmployee([]);
                fetchDesignationsByDepartment(id, true);
              }}
              onDesignationChange={(id) => {
                setLeaveDesignation(id);
                setLeaveEmployee([]);
                fetchEmployeesByDesignation(true);
              }}
              onEmployeeToggle={(empId) => {
                if (leaveEmployee.includes(empId)) {
                  setLeaveEmployee(leaveEmployee.filter((id) => id !== empId));
                } else {
                  setLeaveEmployee([...leaveEmployee, empId]);
                }
              }}
              onReportingPersonChange={(checked) => setLeaveReporting(checked)}
            />

            <StepperButtons
              canGoPrevious={true}
              canGoNext={true}
              isLastStep={false}
              onPrevious={() => setActiveStep(1)}
              onNext={() => setActiveStep(3)}
              onSubmit={() => {}}
            />
          </>
        )}

        {/* ---------------- STEP 4 - Working Days & Weekdays ---------------- */}
        {activeStep === 3 && (
          <>
            <Typography sx={{ mb: 3, fontWeight: 600, fontSize: 18 }}>
              Working Days & Weekdays Configuration
            </Typography>

            {/* Working Days in Month */}
            <Box
              sx={{
                mb: 4,
                p: 2,
                backgroundColor: '#f9f9f9',
                borderRadius: 2,
                border: '1px solid #e0e0e0',
              }}
            >
              <Typography sx={{ mb: 2, fontWeight: 600, color: '#1976d2' }}>
                Payroll Configuration
              </Typography>
              <Box display="flex" alignItems="center" gap={2}>
                <Typography sx={{ fontWeight: 500, minWidth: 200 }}>
                  Working Days in Month:
                </Typography>
                <TextField
                  type="number"
                  size="small"
                  value={daysInMonth}
                  onChange={(e) => setDaysInMonth(e.target.value)}
                  sx={{ width: 150 }}
                  inputProps={{ min: 1, max: 31 }}
                  // helperText="Enter number of working days (e.g., 22, 26)"
                />
              </Box>
            </Box>

            {/* Working Days of Week */}
            <Box
              sx={{
                mb: 4,
                p: 2,
                backgroundColor: '#f9f9f9',
                borderRadius: 2,
                border: '1px solid #e0e0e0',
              }}
            >
              <Typography sx={{ mb: 3, fontWeight: 600, color: '#1976d2' }}>
                Weekly Working Days
              </Typography>

              <FormGroup row sx={{ gap: 0.5 }}>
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
                  label={
                    <Typography sx={{ fontWeight: 600, color: '#1976d2' }}>
                      Select All Days
                    </Typography>
                  }
                />
              </FormGroup>

              <Box
                sx={{
                  mt: 2,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: 1,
                }}
              >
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
                    sx={{
                      p: 1,
                      border: selectedDays.includes(day)
                        ? '2px solid #1976d2'
                        : '1px solid #e0e0e0',
                      borderRadius: 1,
                      backgroundColor: selectedDays.includes(day)
                        ? '#e3f2fd'
                        : '#fff',
                      transition: 'all 0.2s',
                    }}
                  />
                ))}
              </Box>

              <Typography sx={{ mt: 2, fontSize: 13, color: '#666' }}>
                {selectedDays.length} day(s) selected
              </Typography>
            </Box>

            <StepperButtons
              canGoPrevious={true}
              canGoNext={true}
              isLastStep={false}
              onPrevious={() => setActiveStep(2)}
              onNext={() => setActiveStep(4)}
              onSubmit={() => {}}
            />
          </>
        )}

        {activeStep === 4 && (
          <>
            <Typography sx={{ mb: 4, fontWeight: 600, fontSize: 18 }}>
              General Configuration
            </Typography>

            {/* OT Configuration Section */}
            <Box
              sx={{
                mb: 4,
                p: 3,
                backgroundColor: '#f9f9f9',
                borderRadius: 2,
                border: '1px solid #e0e0e0',
              }}
            >
              <Typography sx={{ mb: 2, fontWeight: 600, color: '#1976d2' }}>
                Overtime (OT) Settings
              </Typography>

              <FormControlLabel
                control={
                  <Checkbox
                    checked={otApplicable}
                    onChange={(e) => setOtApplicable(e.target.checked)}
                  />
                }
                label={
                  <Box>
                    <Typography sx={{ fontWeight: 600 }}>
                      Enable OT (Overtime)
                    </Typography>
                    <Typography sx={{ fontSize: 12, color: '#666' }}>
                      Allow overtime calculation for employees
                    </Typography>
                  </Box>
                }
              />

              {otApplicable && (
                <Box
                  sx={{
                    mt: 2,
                    // ml: 4,
                    p: 2,
                    backgroundColor: '#fff',
                    borderRadius: 1,
                    border: '1px solid #e0e0e0',
                  }}
                >
                  <Typography sx={{ fontWeight: 500, mb: 2 }}>
                    Calculate OT Based On:
                  </Typography>
                  <TextField
                    select
                    size="small"
                    value={basedOn}
                    onChange={(e) => setBasedOn(e.target.value)}
                    sx={{ width: 200 }}
                    fullWidth
                  >
                    <MenuItem value="">
                      -- Select Calculation Method --
                    </MenuItem>
                    {basedOnOptions.map((option, i) => (
                      <MenuItem key={i} value={option}>
                        {option}
                      </MenuItem>
                    ))}
                  </TextField>
                </Box>
              )}
            </Box>

            {/* Timesheet Configuration Section */}
            <Box
              sx={{
                mb: 4,
                p: 3,
                backgroundColor: '#f9f9f9',
                borderRadius: 2,
                border: '1px solid #e0e0e0',
              }}
            >
              <Typography sx={{ mb: 3, fontWeight: 600, color: '#1976d2' }}>
                Timesheet Requirements
              </Typography>

              <Typography sx={{ mb: 2, fontSize: 14 }}>
                Select departments where timesheet submission is mandatory:
              </Typography>

              <MultiSelectChips
                items={departments}
                selectedIds={timesheetDepts}
                onToggle={(deptId) => {
                  if (timesheetDepts.includes(deptId)) {
                    setTimesheetDepts(
                      timesheetDepts.filter((id) => id !== deptId)
                    );
                  } else {
                    setTimesheetDepts([...timesheetDepts, deptId]);
                  }
                }}
                label="Mandatory Timesheet Departments"
                placeholder="Click to select departments..."
                itemLabelKey="name"
                maxChipsDisplay={5}
              />
            </Box>

            {/* Company Information Section */}
            <Box
              sx={{
                mb: 3,
                p: 3,
                backgroundColor: '#f9f9f9',
                borderRadius: 2,
                border: '1px solid #e0e0e0',
              }}
            >
              <Typography sx={{ mb: 3, fontWeight: 600, color: '#1976d2' }}>
                Company Information
              </Typography>

              <Box display="flex" gap={2} flexWrap="wrap">
                <TextField
                  size="small"
                  label="Company Prefix"
                  value={pfFields.companyInitials}
                  onChange={(e) =>
                    setPfFields({
                      ...pfFields,
                      companyInitials: e.target.value,
                    })
                  }
                  sx={{ width: 230 }}
                  placeholder="e.g., ABC, XYZ"
                  helperText="Used for employee ID generation"
                />

                <TextField
                  size="small"
                  label="Company Code"
                  value={pfFields.startNumber}
                  onChange={(e) => {
                    setPfFields({ ...pfFields, startNumber: e.target.value });
                  }}
                  sx={{ width: 230 }}
                  placeholder="e.g., 001, C001"
                  helperText="Unique company identifier"
                />
              </Box>
            </Box>

            <StepperButtons
              canGoPrevious={true}
              canGoNext={true}
              isLastStep={false}
              onPrevious={() => setActiveStep(3)}
              onNext={() => setActiveStep(5)}
              onSubmit={() => {}}
            />
          </>
        )}

        {activeStep === 5 && (
          <>
            <Typography sx={{ mb: 4, fontWeight: 600, fontSize: 18 }}>
              Advance Approvers Configuration
            </Typography>

            <ApproverSelector
              requestType="Advance"
              departments={departments}
              designations={leaveDesignations}
              employees={employees}
              selectedDepartment={leaveDepartment}
              selectedDesignation={leaveDesignation}
              selectedEmployees={advanceEmployee}
              isReportingPerson={advanceReporting}
              onDepartmentChange={(id) => {
                setLeaveDepartment(id);
                setLeaveDesignation('');
                setAdvanceEmployee([]);
                fetchDesignationsByDepartment(id, true);
              }}
              onDesignationChange={(id) => {
                setLeaveDesignation(id);
                setAdvanceEmployee([]);
                fetchEmployeesByDesignation(true);
              }}
              onEmployeeToggle={(empId) => {
                if (advanceEmployee.includes(empId)) {
                  setAdvanceEmployee(
                    advanceEmployee.filter((id) => id !== empId)
                  );
                } else {
                  setAdvanceEmployee([...advanceEmployee, empId]);
                }
              }}
              onReportingPersonChange={(checked) =>
                setAdvanceReporting(checked)
              }
            />

            <StepperButtons
              canGoPrevious={true}
              canGoNext={true}
              isLastStep={false}
              onPrevious={() => setActiveStep(4)}
              onNext={() => setActiveStep(6)}
              onSubmit={() => {}}
            />
          </>
        )}

        {activeStep === 6 && (
          <>
            <Typography sx={{ mb: 3, fontWeight: 600 }}>
              PF & ESIC Information
            </Typography>

            <PFESICFields values={pfFields} onChange={setPfFields} />

            <StepperButtons
              canGoPrevious={true}
              canGoNext={false}
              isLastStep={true}
              onPrevious={() => setActiveStep(5)}
              onNext={() => {}}
              onSubmit={handleSubmit}
            />
          </>
        )}
      {/* </Box> */}

      <ToastContainer position="top-right" autoClose={3000} />
   </CommonPageLayout>
  );
}

export default Configuration;
