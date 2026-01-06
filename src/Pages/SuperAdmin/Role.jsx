import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Card,
  CardContent,
  Skeleton,
  Alert,
  Snackbar,
  Tooltip,
  Chip,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CancelIcon from '@mui/icons-material/Cancel';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useRole } from '../../hooks/SuperAdmin/useRole';
import ConfirmDialog from '../../Components/Common/ConfirmDialog';

const Role = () => {
  const {
    roles,
    formData,
    editId,
    notify,
    isLoading,
    error,
    isCreating,
    isUpdating,
    isDeleting,
    handleChange,
    handleSubmit,
    handleEdit,
    handleDelete,
    handleCancel,
    handleCloseNotify,
    refetch,
  } = useRole();

  const [deleteConfirm, setDeleteConfirm] = useState({
    open: false,
    roleId: null,
    roleName: '',
  });

  const openDeleteConfirm = (roleId, roleName) => {
    setDeleteConfirm({
      open: true,
      roleId,
      roleName,
    });
  };

  const closeDeleteConfirm = () => {
    setDeleteConfirm({
      open: false,
      roleId: null,
      roleName: '',
    });
  };

  const confirmDelete = () => {
    if (deleteConfirm.roleId) {
      handleDelete(deleteConfirm.roleId);
      closeDeleteConfirm();
    }
  };

  const isSubmitting = isCreating || isUpdating;

  return (
    <Box
      sx={{
        p: 3,
        backgroundColor: '#f4f6f8',
        minHeight: '100vh',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 4,
        }}
      >
        <div>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: '#1f2937',
              mb: 0.5,
            }}
          >
            {editId ? 'Edit Role' : 'Create Role'}
          </Typography>
          <Typography variant="body2" color="textSecondary">
            {editId
              ? 'Update an existing role'
              : 'Add a new role to the system'}
          </Typography>
        </div>
        <Tooltip title="Refresh roles">
          <IconButton
            onClick={refetch}
            disabled={isLoading}
            sx={{
              borderRadius: 1,
              border: '1px solid #e5e7eb',
              '&:hover': {
                backgroundColor: '#f3f4f6',
              },
            }}
          >
            <RefreshIcon />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Form Card */}
      <Card
        sx={{
          mb: 4,
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          borderRadius: 2,
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={2} alignItems="flex-start">
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Role Name"
                  name="roleName"
                  value={formData.roleName}
                  onChange={handleChange}
                  fullWidth
                  required
                  placeholder="Enter role name"
                  disabled={isSubmitting}
                  variant="outlined"
                  size="small"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 1.5,
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6} sx={{ display: 'flex', gap: 1 }}>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={!editId && <AddIcon />}
                  disabled={isSubmitting}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 600,
                    borderRadius: 1.5,
                    flex: 1,
                    backgroundColor: '#0a3672',
                    '&:hover': {
                      backgroundColor: '#062854',
                    },
                  }}
                >
                  {isSubmitting
                    ? editId
                      ? 'Updating...'
                      : 'Creating...'
                    : editId
                      ? 'Update Role'
                      : 'Create Role'}
                </Button>
                {editId && (
                  <Button
                    variant="outlined"
                    startIcon={<CancelIcon />}
                    onClick={handleCancel}
                    disabled={isSubmitting}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 600,
                      borderRadius: 1.5,
                      borderColor: '#d1d5db',
                      color: '#6b7280',
                      '&:hover': {
                        borderColor: '#9ca3af',
                        backgroundColor: '#f9fafb',
                      },
                    }}
                  >
                    Cancel
                  </Button>
                )}
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 1.5 }}>
          Failed to load roles. {error?.message || 'Please try again.'}
        </Alert>
      )}

      {/* Roles Table */}
      <Card
        sx={{
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          borderRadius: 2,
        }}
      >
        <Box
          sx={{
            p: 2.5,
            borderBottom: '1px solid #e5e7eb',
          }}
        >
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              color: '#1f2937',
            }}
          >
            All Roles ({roles.length})
          </Typography>
        </Box>

        {isLoading ? (
          <Box sx={{ p: 3 }}>
            {[1, 2, 3].map((i) => (
              <Box key={i} sx={{ mb: 2 }}>
                <Skeleton variant="rectangular" height={40} />
              </Box>
            ))}
          </Box>
        ) : roles.length === 0 ? (
          <Box
            sx={{
              p: 4,
              textAlign: 'center',
            }}
          >
            <Typography color="textSecondary">
              No roles found. Create your first role above.
            </Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table sx={{ minWidth: 500 }}>
              <TableHead>
                <TableRow
                  sx={{
                    backgroundColor: '#f9fafb',
                  }}
                >
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      color: '#374151',
                      borderBottom: '1px solid #e5e7eb',
                    }}
                  >
                    Role Name
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      color: '#374151',
                      borderBottom: '1px solid #e5e7eb',
                      width: 120,
                      textAlign: 'center',
                    }}
                  >
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {roles.map((role) => (
                  <TableRow
                    key={role._id}
                    sx={{
                      '&:hover': {
                        backgroundColor: '#f9fafb',
                      },
                    }}
                  >
                    <TableCell
                      sx={{
                        borderBottom: '1px solid #e5e7eb',
                      }}
                    >
                      <Chip
                        label={role.roleName}
                        variant="outlined"
                        size="small"
                        sx={{
                          backgroundColor: '#ecf0f6',
                          borderColor: '#0a3672',
                          color: '#0a3672',
                          fontWeight: 500,
                        }}
                      />
                    </TableCell>
                    <TableCell
                      sx={{
                        borderBottom: '1px solid #e5e7eb',
                        textAlign: 'center',
                      }}
                    >
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Tooltip title="Edit role">
                          <IconButton
                            size="small"
                            onClick={() => handleEdit(role)}
                            disabled={isSubmitting || isDeleting}
                            sx={{
                              color: '#0a3672',
                              '&:hover': {
                                backgroundColor: 'rgba(10, 54, 114, 0.08)',
                              },
                            }}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete role">
                          <IconButton
                            size="small"
                            onClick={() =>
                              openDeleteConfirm(role._id, role.roleName)
                            }
                            disabled={isSubmitting || isDeleting}
                            sx={{
                              color: '#dc2626',
                              '&:hover': {
                                backgroundColor: 'rgba(220, 38, 38, 0.08)',
                              },
                            }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteConfirm.open}
        title="Delete Role"
        message={`Are you sure you want to delete the role "${deleteConfirm.roleName}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={confirmDelete}
        onCancel={closeDeleteConfirm}
        type="delete"
        loading={isDeleting}
      />

      {/* Success/Error Notification */}
      <Snackbar
        open={notify.open}
        autoHideDuration={4000}
        onClose={handleCloseNotify}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={handleCloseNotify}
          severity={notify.type}
          sx={{ borderRadius: 1.5 }}
        >
          {notify.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Role;
