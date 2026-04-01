import React from 'react';
import {
  Box,
  TextField,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Typography,
} from '@mui/material';
import MultiSelectChips from '../MultiSelectChips';

/**
 * Reusable ApproverSelector component for selecting approvers by Department > Designation > Employees
 * Consolidates the repeating pattern used in Claim, Leave, and Advance tabs
 */
const ApproverSelector = ({
  requestType, // 'Claim', 'Leave', 'Advance'
  departments = [],
  designations = [],
  employees = [],
  selectedDepartment,
  selectedDesignation,
  selectedEmployees = [],
  isReportingPerson,
  onDepartmentChange,
  onDesignationChange,
  onEmployeeToggle,
  onReportingPersonChange,
}) => {

  const formattedEmployees = employees.map(emp => ({
  ...emp,
  name: `${emp.firstName} ${emp.lastName}`
}));
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Section 1: Department & Designation Selection */}
      <Box>
        <Typography sx={{ mb: 2, fontWeight: 600, color: '#1976d2' }}>
          Step 1: Select Department & Designation
        </Typography>
        <Box display="flex" gap={2} flexWrap="wrap">
          {/* Department Dropdown */}
          <TextField
            select
            label="Department"
            value={selectedDepartment || ''}
            onChange={(e) => onDepartmentChange(e.target.value)}
            sx={{ width: 230 }}
            size="small"
          >
            <MenuItem value="">-- Select Department --</MenuItem>
            {departments.map((dept) => (
              <MenuItem key={dept._id} value={dept._id}>
                {dept.name}
              </MenuItem>
            ))}
          </TextField>

          {/* Designation Dropdown */}
          <TextField
            select
            label="Designation"
            value={selectedDesignation || ''}
            onChange={(e) => onDesignationChange(e.target.value)}
            sx={{ width: 230 }}
            size="small"
            disabled={!selectedDepartment}
          >
            <MenuItem value="">-- Select Designation --</MenuItem>
            {designations.map((des) => (
              <MenuItem key={des._id} value={des._id}>
                {des.name}
              </MenuItem>
            ))}
          </TextField>
        </Box>
      </Box>

      {/* Section 2: Employee Selection with Chips */}
      <Box>
        <Typography sx={{ mb: 2, fontWeight: 600, color: '#1976d2' }}>
          Step 2: Select Approver Employees
        </Typography>
       <MultiSelectChips
  items={formattedEmployees}
  selectedIds={selectedEmployees}
  onToggle={onEmployeeToggle}
  label="Select Employees"
  placeholder="Click to choose employees..."
  itemLabelKey="name"
  maxChipsDisplay={3}
/>
      </Box>

      {/* Section 3: Reporting Person Option */}
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <FormControlLabel
          control={
            <Checkbox
              checked={isReportingPerson}
              onChange={(e) => onReportingPersonChange(e.target.checked)}
            />
          }
          label={
            <Box>
              <Typography sx={{ fontWeight: 600 }}>
                Is Reporting Person
              </Typography>
              <Typography sx={{ fontSize: 12, color: '#666' }}>
                If checked, the direct reporting person will be the approver
              </Typography>
            </Box>
          }
        />
      </Box>
    </Box>
  );
};

export default ApproverSelector;
