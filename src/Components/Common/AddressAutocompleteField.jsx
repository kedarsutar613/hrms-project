import React, { useState, useRef, useEffect } from 'react';
import {
  TextField,
  Paper,
  List,
  ListItemButton,
  ListItemText,
  CircularProgress,
  Box,
} from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { useAddressAutocomplete } from '../../hooks/useAddressAutocomplete';

export const AddressAutocompleteField = ({
  label = 'Area/Locality',
  value = '',
  onChange,
  onAddressSelect,
  provider = 'nominatim', // 'nominatim', 'geoapify', 'google'
  error = false,
  helperText = '',
  disabled = false,
  ...textFieldProps
}) => {
  const {
    suggestions,
    loading,
    error: apiError,
    fetchSuggestionsDebounced,
    clearSuggestions,
  } = useAddressAutocomplete(provider);

  const [showSuggestions, setShowSuggestions] = useState(false);
  const containerRef = useRef(null);

  const handleInputChange = (e) => {
    const inputValue = e.target.value;
    onChange(inputValue);

    if (inputValue.trim().length > 2) {
      fetchSuggestionsDebounced(inputValue);
      setShowSuggestions(true);
    } else {
      clearSuggestions();
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    onAddressSelect(suggestion.details);
    setShowSuggestions(false);
    onChange(suggestion.mainText);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <Box ref={containerRef} sx={{ position: 'relative', width: '100%' }}>
      <TextField
        label={label}
        value={value}
        onChange={handleInputChange}
        variant="outlined"
        size="small"
        fullWidth
        disabled={disabled}
        error={error || !!apiError}
        helperText={helperText || apiError}
        InputProps={{
          endAdornment: loading ? (
            <CircularProgress size={20} sx={{ mr: 1 }} />
          ) : (
            <LocationOnIcon size={15} sx={{ color: '#0a3672', mr: 1 }} />
          ),
        }}
        {...textFieldProps}
      />

      {showSuggestions && suggestions.length > 0 && (
        <Paper
          sx={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            mt: 0.5,
            zIndex: 1200,
            maxHeight: 300,
            overflow: 'auto',
          }}
        >
          <List sx={{ p: 0 }}>
            {suggestions.map((suggestion, idx) => (
              <ListItemButton
                key={suggestion.id}
                onClick={() => handleSuggestionClick(suggestion)}
                sx={{
                  py: 1.5,
                  px: 2,
                  borderBottom:
                    idx < suggestions.length - 1 ? '1px solid #eee' : 'none',
                  '&:hover': { bgcolor: '#f5f5f5' },
                }}
              >
                <Box sx={{ mr: 1, display: 'flex', alignItems: 'center' }}>
                  <LocationOnIcon sx={{ fontSize: 18, color: '#1976d2' }} />
                </Box>
                <ListItemText
                  primary={suggestion.mainText}
                  secondary={suggestion.secondaryText}
                  primaryTypographyProps={{
                    sx: { fontSize: '0.9rem', fontWeight: 500 },
                  }}
                  secondaryTypographyProps={{
                    sx: { fontSize: '0.85rem' },
                  }}
                />
              </ListItemButton>
            ))}
          </List>
        </Paper>
      )}
    </Box>
  );
};
