import React, { useState } from 'react';
import {
  Box,
  TextField,
  Chip,
  Popper,
  Paper,
  FormControlLabel,
  Checkbox,
  Typography,
  InputAdornment,
  IconButton,
  ClickAwayListener,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

/**
 * MultiSelectChips component - Friendly UI for selecting multiple items
 * Features: Click to open/close, selected items shown as chips, clean UI
 */
const MultiSelectChips = ({
  items = [],
  selectedIds = [],
  onToggle,
  label = 'Select',
  placeholder = 'Click to select...',
  itemLabelKey = 'name',
  maxChipsDisplay = 3,
}) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleClick = (event) => {
    setAnchorEl(anchorEl ? null : event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  const id = open ? 'multi-select-popper' : undefined;

  // Filter items based on search term
  const filteredItems = items.filter(item =>
  (item[itemLabelKey] ?? "")
    .toLowerCase()
    .includes(searchTerm.toLowerCase())
);


  // Get selected item labels for display
  const selectedItems = items.filter((item) => selectedIds.includes(item._id));
  const displayedItems = selectedItems.slice(0, maxChipsDisplay);
  const hasMore = selectedItems.length > maxChipsDisplay;

  return (
    <ClickAwayListener onClickAway={handleClose}>
      <Box sx={{ width: '100%', maxWidth: 400 }}>
        {/* Main Trigger Field */}
        <TextField
          fullWidth
          size="small"
          placeholder={placeholder}
          label={label}
          value=""
          onClick={handleClick}
          InputProps={{
            readOnly: true,
            endAdornment: (
              <InputAdornment position="end">
                <IconButton size="small" onClick={handleClick} edge="end">
                  <ExpandMoreIcon
                    sx={{
                      transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.3s',
                    }}
                  />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />

        {/* Selected Items as Chips */}
        {selectedItems.length > 0 && (
          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 1 }}>
            {displayedItems.map((item) => (
              <Chip
                key={item._id}
                label={item[itemLabelKey]}
                onDelete={() => onToggle(item._id)}
                size="small"
                variant="outlined"
                color="primary"
              />
            ))}
            {hasMore && (
              <Chip
                label={`+${selectedItems.length - maxChipsDisplay}`}
                size="small"
                variant="outlined"
                color="default"
              />
            )}
          </Box>
        )}

        {/* Dropdown Popper */}
        <Popper
          id={id}
          open={open}
          anchorEl={anchorEl}
          placement="bottom-start"
          style={{ zIndex: 1300 }}
        >
          <Paper
            sx={{
              width: anchorEl?.offsetWidth || 300,
              maxHeight: 350,
              p: 2,
              mt: 1,
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
              borderRadius: 2,
              border: '1px solid #e0e0e0',
            }}
          >
            {/* Search Field */}
            <TextField
              fullWidth
              size="small"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{ mb: 2 }}
              autoFocus
            />

            {/* Checkbox List */}
            <Box
              sx={{
                maxHeight: 280,
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: 0.5,
                '&::-webkit-scrollbar': {
                  width: '6px',
                },
                '&::-webkit-scrollbar-track': {
                  background: 'transparent',
                },
                '&::-webkit-scrollbar-thumb': {
                  background: '#cbd5e1',
                  borderRadius: '3px',
                  '&:hover': {
                    background: '#94a3b8',
                  },
                },
              }}
            >
              {filteredItems.length > 0 ? (
                filteredItems.map((item) => (
                  <FormControlLabel
                    key={item._id}
                    control={
                      <Checkbox
                        checked={selectedIds.includes(item._id)}
                        onChange={() => onToggle(item._id)}
                        size="small"
                      />
                    }
                    label={item[itemLabelKey]}
                    sx={{ m: 0 }}
                  />
                ))
              ) : (
                <Typography sx={{ color: '#999', fontSize: 12, p: 1 }}>
                  No items found
                </Typography>
              )}
            </Box>

            {/* Summary */}
            {selectedItems.length > 0 && (
              <Box sx={{ mt: 2, pt: 1, borderTop: '1px solid #eee' }}>
                <Typography sx={{ fontSize: 12, color: '#666' }}>
                  {selectedItems.length} selected
                </Typography>
              </Box>
            )}
          </Paper>
        </Popper>
      </Box>
    </ClickAwayListener>
  );
};

export default MultiSelectChips;
