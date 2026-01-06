import React from 'react';
import { Box, TextField, Typography } from '@mui/material';

/**
 * Reusable PFESICFields component for PF & ESIC form fields
 * Organizes 19 fields into logical groups
 */
const PFESICFields = ({ values, onChange }) => {
  const fieldGroups = [
    {
      title: 'Establishment Information',
      fields: [
        { key: 'establishmentCode', label: 'Establishment Code', type: 'text' },
        { key: 'regionCode', label: 'Region Code', type: 'text' },
        { key: 'officeCode', label: 'Office Code', type: 'text' },
        { key: 'estId', label: 'Est ID', type: 'text' },
        { key: 'groupNumber', label: 'Group Number', type: 'text' },
      ],
    },
    {
      title: 'PF Contributions',
      fields: [
        {
          key: 'pfContributionPercentage',
          label: 'PF Contribution %',
          type: 'number',
        },
        {
          key: 'employeePensionContribution',
          label: 'Employee Pension Contribution %',
          type: 'number',
        },
        {
          key: 'employerPensionContribution',
          label: 'Employer Pension Contribution %',
          type: 'number',
        },
        { key: 'account2', label: 'Account 2', type: 'number' },
        { key: 'account10', label: 'Account 10', type: 'number' },
        { key: 'account21', label: 'Account 21', type: 'number' },
        { key: 'account22', label: 'Account 22', type: 'number' },
        { key: 'pfSalaryLimit', label: 'PF Salary Limit', type: 'number' },
      ],
    },
    {
      title: 'Retirement & Pensions',
      fields: [
        { key: 'retirementAge', label: 'Retirement Age', type: 'number' },
        {
          key: 'pensionSalaryLimit',
          label: 'Pension Salary Limit',
          type: 'number',
        },
      ],
    },
    {
      title: 'ESIC Contributions',
      fields: [
        {
          key: 'employeeESICContribution',
          label: 'Employee ESIC Contribution %',
          type: 'number',
        },
        {
          key: 'employerESICContribution',
          label: 'Employer ESIC Contribution %',
          type: 'number',
        },
        { key: 'esicSalaryLimit', label: 'ESIC Salary Limit', type: 'number' },
      ],
    },
  ];

  const handleChange = (key, value) => {
    onChange({
      ...values,
      [key]: value,
    });
  };

  return (
    <Box>
      {fieldGroups.map((group) => (
        <Box key={group.title} sx={{ mb: 4 }}>
          <Typography sx={{ mb: 2, fontWeight: 600, color: '#1976d2' }}>
            {group.title}
          </Typography>

          <Box display="flex" gap={2} flexWrap="wrap">
            {group.fields.map((field) => (
              <TextField
                key={field.key}
                size="small"
                type={field.type}
                label={field.label}
                value={values[field.key] || ''}
                onChange={(e) => handleChange(field.key, e.target.value)}
                sx={{ width: 230 }}
              />
            ))}
          </Box>
        </Box>
      ))}
    </Box>
  );
};

export default PFESICFields;
