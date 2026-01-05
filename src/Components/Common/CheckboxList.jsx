import React from 'react';
import { Box, Typography, FormControlLabel, Checkbox } from '@mui/material';

/**
 * Reusable CheckboxList component for displaying scrollable lists of checkboxes
 * Used for: Employees, Departments, etc.
 */
const CheckboxList = ({
  items = [],
  selectedIds = [],
  onToggle,
  title,
  maxHeight = 200,
  itemLabelKey = 'name',
}) => {
  return (
    <Box
      sx={{
        width: 300,
        border: '1px solid #ccc',
        borderRadius: 2,
        p: 2,
        maxHeight,
        overflowY: 'auto',
      }}
    >
      <Typography sx={{ fontWeight: 500, mb: 1 }}>
        {title}
      </Typography>

      {items.map((item) => (
        <FormControlLabel
          key={item._id}
          control={
            <Checkbox
              checked={selectedIds.includes(item._id)}
              onChange={() => onToggle(item._id)}
            />
          }
          label={item[itemLabelKey]}
          sx={{ display: 'block' }}
        />
      ))}
    </Box>
  );
};

export default CheckboxList;
