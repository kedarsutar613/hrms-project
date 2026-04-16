import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
} from '@mui/material';
import WarningRoundedIcon from '@mui/icons-material/WarningRounded';

const ConfirmDialog = ({
  open = false,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Delete',
  cancelText = 'Cancel',
  onConfirm = () => {},
  onCancel = () => {},
  type = 'delete',
  loading = false,
  maxWidth = 'sm',
  disableConfirm = false, // ✅ ADDED
}) => {
  const getTypeConfig = () => {
    const configs = {
      delete: {
        color: 'error',
        icon: <WarningRoundedIcon sx={{ fontSize: 48, color: '#dc2626' }} />,
        buttonColor: 'error',
      },
      warning: {
        color: 'warning',
        icon: <WarningRoundedIcon sx={{ fontSize: 48, color: '#f59e0b' }} />,
        buttonColor: 'warning',
      },
      info: {
        color: 'info',
        icon: <WarningRoundedIcon sx={{ fontSize: 48, color: '#3b82f6' }} />,
        buttonColor: 'info',
      },
    };
    return configs[type] || configs.delete;
  };

  const typeConfig = getTypeConfig();

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      maxWidth={maxWidth}
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          backgroundImage: 'none',
        },
      }}
    >
      <DialogTitle
        sx={{
          textAlign: 'center',
          pt: 3,
          pb: 2,
        }}
      >
        <Box display="flex" flexDirection="column" alignItems="center" gap={2}>
          {typeConfig.icon}
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              color: '#1f2937',
            }}
          >
            {title}
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent
        sx={{
          textAlign: 'center',
          pb: 3,
        }}
      >
        <Typography
          variant="body2"
          color="textSecondary"
          sx={{
            color: '#6b7280',
            lineHeight: 1.6,
          }}
        >
          {message}
        </Typography>
      </DialogContent>

      <DialogActions
        sx={{
          pb: 2.5,
          px: 3,
          gap: 1.5,
          justifyContent: 'center',
        }}
      >
        <Button
          onClick={onCancel}
          variant="outlined"
          disabled={loading}
          sx={{
            borderColor: '#d1d5db',
            color: '#6b7280',
            textTransform: 'none',
            fontWeight: 500,
            minWidth: 100,
            '&:hover': {
              borderColor: '#9ca3af',
              backgroundColor: '#f9fafb',
            },
          }}
        >
          {cancelText}
        </Button>

        <Button
          onClick={onConfirm}
          variant="contained"
          color={typeConfig.buttonColor}
          disabled={loading || disableConfirm} // ✅ UPDATED
          sx={{
            textTransform: 'none',
            fontWeight: 600,
            minWidth: 100,
            boxShadow: 0,
            '&:hover': {
              boxShadow: 1,
            },
          }}
        >
          {loading ? 'Processing...' : confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDialog;