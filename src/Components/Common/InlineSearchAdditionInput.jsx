import React, { useState, useMemo, useEffect } from 'react';
import {
  Autocomplete,
  TextField,
  Box,
  CircularProgress,
  Button,
  Typography,
  ListItemText,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

/**
 * InlineSearchAdditionInput - Reusable component for dropdown with inline addition
 *
 * Features:
 * - Search/filter through options (client-side or API-based)
 * - Show "Add [input]" button when no match found
 * - Create new items directly to DB
 * - Success toast notification
 * - Fully dynamic and reusable for any field
 *
 * @param {Object} props
 * @param {string} props.value - Selected value (ID)
 * @param {Function} props.onChange - Callback when selection changes (receives selected item object)
 * @param {Function} props.onAddItem - Callback to add new item to DB. Returns promise with created item
 * @param {Array} props.options - Array of items to display
 * @param {string} props.labelKey - Key to display in dropdown (e.g., 'name', 'departmentName')
 * @param {string} props.valueKey - Key for unique ID (default: '_id')
 * @param {Function} props.searchFunction - Optional async function for API search. (searchTerm) => Promise<Array>
 * @param {string} props.label - Field label
 * @param {string} props.placeholder - Placeholder text
 * @param {boolean} props.required - Is field required
 * @param {boolean} props.disabled - Is field disabled
 * @param {boolean} props.isLoading - Show loading state
 * @param {string} props.error - Error message
 * @param {string} props.helperText - Helper text below field
 * @param {string} props.size - MUI TextField size ('small', 'medium')
 * @param {boolean} props.fullWidth - Full width
 */
const InlineSearchAdditionInput = ({
  value = '',
  onChange,
  onAddItem,
  options = [],
  labelKey = 'name',
  valueKey = '_id',
  searchFunction = null,
  label = '',
  placeholder = 'Search or create...',
  required = false,
  disabled = false,
  isLoading: externalIsLoading = false,
  error = false,
  helperText = '',
  size = 'small',
  fullWidth = true,
  onToast = null, // Callback for toast notifications
}) => {
  const [inputValue, setInputValue] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [skipNextSearch, setSkipNextSearch] = useState(false);

  // Get selected item object
  const selectedItem = useMemo(() => {
    return options.find((opt) => opt[valueKey] === value);
  }, [value, options, valueKey]);

  // Handle search - either client-side or API-based
  useEffect(() => {
    const handleSearch = async () => {
      // Skip search if flag is set (e.g., after creation)
      if (skipNextSearch) {
        setSkipNextSearch(false);
        return;
      }

      if (!inputValue.trim()) {
        setSearchResults(options);
        return;
      }

      if (searchFunction) {
        // Use API-based search
        setIsSearching(true);
        try {
          const results = await searchFunction(inputValue);
          setSearchResults(results || []);
        } catch (err) {
          console.error('Search error:', err);
          setSearchResults([]);
        } finally {
          setIsSearching(false);
        }
      } else {
        // Client-side search
        const filtered = options.filter((opt) =>
          String(opt[labelKey])
            .toLowerCase()
            .includes(inputValue.toLowerCase())
        );
        setSearchResults(filtered);
      }
    };

    const debounceTimer = setTimeout(handleSearch, 300); // Debounce search
    return () => clearTimeout(debounceTimer);
  }, [inputValue, options, labelKey, searchFunction, skipNextSearch]);

  // Use searchResults if search is active, otherwise use options
  const filteredOptions = searchResults.length > 0 || inputValue.trim() ? searchResults : options;

  // Check if input matches any existing option
  const hasMatch = filteredOptions.some(
    (opt) =>
      opt[labelKey].toLowerCase() === inputValue.toLowerCase()
  );

  // Handle selection
  const handleSelect = (event, selectedOption) => {
    if (selectedOption) {
      setInputValue('');
      onChange(selectedOption);
    }
  };

  // Handle creating new item
  const handleCreateNew = async () => {
    const trimmedInput = inputValue.trim();

    if (!trimmedInput) {
      if (onToast) {
        onToast('Please enter a value', 'error');
      }
      return;
    }

    setIsCreating(true);
    try {
      // Call the creation handler
      const newItem = await onAddItem(trimmedInput);

      if (newItem) {
        // Set flag to skip next search
        setSkipNextSearch(true);
        
        // Auto-select the newly created item
        onChange(newItem);
        setInputValue('');

        // Show success toast
        if (onToast) {
          onToast(
            `Created successfully!`,
            'success'
          );
        }
      }
    } catch (err) {
      console.error(`Error creating item:`, err);
      if (onToast) {
        onToast(
          err?.message || `Failed to create item`,
          'error'
        );
      }
    } finally {
      setIsCreating(false);
    }
  };

  // Custom option rendering with Add button
  const renderOption = (props, option, state) => {
    const { key, ...restProps } = props;
    
    // If this is the "Add new" option, render it specially
    if (option.isAddNew) {
      return (
        <Box
          key={key}
          {...restProps}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#f0f7ff',
            padding: '8px 16px !important',
            borderTop: '1px solid #e0e0e0',
            cursor: 'pointer',
            '&:hover': {
              backgroundColor: '#e0eaff',
            },
          }}
          component="li"
        >
          <Typography variant="body2" sx={{ color: '#1976d2' }}>
            <AddIcon
              sx={{
                fontSize: '18px',
                marginRight: '8px',
                verticalAlign: 'middle',
              }}
            />
            Add "{inputValue}"
          </Typography>
        </Box>
      );
    }

    // Regular option
    return (
      <Box key={key} {...restProps} component="li">
        <ListItemText
          primary={String(option[labelKey])}
          primaryTypographyProps={{ variant: 'body2' }}
        />
      </Box>
    );
  };

  // Build options list with "Add" option if no match
  const displayOptions = !hasMatch && inputValue.trim()
    ? [
        ...filteredOptions,
        { [valueKey]: 'add-new', isAddNew: true, [labelKey]: inputValue },
      ]
    : filteredOptions;

  return (
    <Autocomplete
      options={displayOptions}
      getOptionLabel={(option) => {
        if (option.isAddNew) {
          return `Add "${inputValue}"`;
        }
        return String(option[labelKey] || '');
      }}
      getOptionKey={(option) => option[valueKey]}
      value={selectedItem || null}
      onChange={handleSelect}
      inputValue={inputValue}
      onInputChange={(event, newInputValue) => {
        setInputValue(newInputValue);
      }}
      renderOption={renderOption}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder={placeholder}
          required={required}
          disabled={disabled || isCreating}
          error={error}
          helperText={helperText}
          variant="outlined"
          size={size}
          fullWidth={fullWidth}
          InputProps={{
            ...params.InputProps,
            endAdornment: (
              <>
            {(externalIsLoading || isSearching || isCreating) && (
                  <CircularProgress color="inherit" size={20} />
                )}
                {params.InputProps.endAdornment}
              </>
            ),
          }}
        />
      )}
      onKeyDown={(event) => {
        // Handle Enter key to create new item
        if (
          event.key === 'Enter' &&
          inputValue.trim() &&
          !hasMatch &&
          !isCreating
        ) {
          event.preventDefault();
          handleCreateNew();
        }
      }}
      noOptionsText={
        inputValue.trim() && !hasMatch ? (
          <Box sx={{ padding: '16px' }}>
            <Button
              fullWidth
              variant="contained"
              size="small"
              startIcon={<AddIcon />}
              onClick={handleCreateNew}
              disabled={isCreating}
              sx={{
                textTransform: 'none',
              }}
            >
              {isCreating ? 'Creating...' : `Add "${inputValue}"`}
            </Button>
          </Box>
        ) : (
          'No options'
        )
      }
      freeSolo={false}
      disableCloseOnSelect={false}
      filterOptions={(options) => options} // We handle filtering manually
      isOptionEqualToValue={(option, value) => {
        if (!option || !value) return false;
        return option[valueKey] === value[valueKey];
      }}
      disabled={disabled || isCreating}
      loading={externalIsLoading || isSearching || isCreating}
      sx={{
        minWidth: 200,
      }}
    />
  );
};

export default InlineSearchAdditionInput;
