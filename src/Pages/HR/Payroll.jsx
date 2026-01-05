import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Checkbox,
  FormControlLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { PayrollService } from '../../API/HR Services/Payroll.Service';
import { data } from 'react-router-dom';

const payrollService = new PayrollService();

const PayrollComponents = () => {
  const [formData, setFormData] = useState({
    componentCode: '',
    componentName: '',
    type: '',
    calculationType: '',
    value: 0,
    taxability: '',
    isPfEligible: false,
    isEsiEligible: false,
    roundingRule: '',
    payFrequency: '',
    showOnPayslip: false,
    status: 'Active',
  });

  const [components, setComponents] = useState([]);
  const [editId, setEditId] = useState(null);
  const [viewComponent, setViewComponent] = useState(null);
  const [openListModal, setOpenListModal] = useState(false);

  // Fetch components on mount
  useEffect(() => {
    fetchComponents();
  }, []);

  const fetchComponents = async () => {
    try {
      const response = await payrollService.getPayroll();

      const data = response?.data || response;
      setComponents(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error('Error fetching components:', err);
    }
  };

  // Handle input change
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // Handle submit (Add / Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await payrollService.updatePayroll(editId, formData);
        setEditId(null);
      } else {
        await payrollService.addPayroll(formData);
      }

      // Reset form
      setFormData({
        componentCode: '',
        componentName: '',
        type: '',
        calculationType: '',
        value: 0,
        taxability: '',
        isPfEligible: false,
        isEsiEligible: false,
        roundingRule: '',
        payFrequency: '',
        showOnPayslip: false,
        status: 'Active',
      });

      fetchComponents();
    } catch (err) {
      console.error(
        'Error saving component:',
        err.response?.data || err.message
      );
    }
  };

  const handleEdit = (component) => {
    setFormData({
      componentCode: component.componentCode,
      componentName: component.componentName,
      type: component.type,
      calculationType: component.calculationType,
      value: component.value,
      taxability: component.taxability,
      isPfEligible: component.isPfEligible,
      isEsiEligible: component.isEsiEligible,
      roundingRule: component.roundingRule,
      payFrequency: component.payFrequency,
      showOnPayslip: component.showOnPayslip,
      status: component.status,
    });
    setOpenListModal(false);
    setEditId(component.id || component._id); // match backend ID
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this component?')) {
      try {
        await payrollService.deletePayroll(id);
        fetchComponents();
      } catch (err) {
        console.error(
          'Error deleting component:',
          err.response?.data || err.message
        );
      }
    }
  };

  return (
    <Box p={3}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h4" fontWeight="bold" mb={2}>
          {editId ? 'Update Payroll' : 'Add Payroll '}
        </Typography>
        <Button
          variant="outlined"
          onClick={() => {
            setOpenListModal(true);
            fetchSalaryList();
          }}
        >
          View All Payroll
        </Button>
      </Box>

      <Paper elevation={3} sx={{ p: 3, borderRadius: 1, mb: 4 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} alignItems="center">
            {/* Component Code */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Component Code<span style={{ color: 'red' }}>*</span>
              </Typography>
              <TextField
                fullWidth
                name="componentCode"
                value={formData.componentCode || ''}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '120px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
                required
              />
            </Grid>

            {/* Component Name */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Component Name<span style={{ color: 'red' }}>*</span>
              </Typography>
              <TextField
                fullWidth
                name="componentName"
                value={formData.componentName || ''}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '230px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
                required
              />
            </Grid>

            {/* Component Type */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Component Type
              </Typography>
              <TextField
                select
                fullWidth
                name="type"
                value={formData.type || ''}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '200px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
                required
              >
                <MenuItem value="">Select Type</MenuItem>
                <MenuItem value="Earning">Earning</MenuItem>
                <MenuItem value="Deduction">Deduction</MenuItem>
                <MenuItem value="Reimbursement">Reimbursement</MenuItem>
                <MenuItem value="Employer">Employer</MenuItem>
                <MenuItem value="Contribution">Contribution</MenuItem>
              </TextField>
            </Grid>

            {/* Calculation Type */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Calculation Type
              </Typography>
              <TextField
                select
                fullWidth
                name="calculationType"
                value={formData.calculationType || ''}
                onChange={handleChange}
                variant="outlined"
                required
                sx={{
                  width: '200px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              >
                <MenuItem value="">Select Calculation Type</MenuItem>
                <MenuItem value="Percentage of Gross">
                  Percentage of Gross
                </MenuItem>
                <MenuItem value="Fixed Amount">Fixed Amount</MenuItem>
                <MenuItem value="Formula">Formula</MenuItem>
              </TextField>
            </Grid>

            {/* Value */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Value<span style={{ color: 'red' }}>*</span>
              </Typography>
              <TextField
                fullWidth
                type="number"
                name="value"
                value={formData.value || ''}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '130px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
                required
              />
            </Grid>

            {/* Taxability */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Taxability
              </Typography>
              <TextField
                select
                fullWidth
                name="taxability"
                value={formData.taxability || ''}
                onChange={handleChange}
                variant="outlined"
                required
                sx={{
                  width: '230px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              >
                <MenuItem value="">Select Taxability</MenuItem>
                <MenuItem value="Taxable">Taxable</MenuItem>
                <MenuItem value="Exempt">Exempt</MenuItem>
                <MenuItem value="Partially Exempt">Partially Exempt</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Rounding Rule
              </Typography>
              <TextField
                select
                fullWidth
                name="roundingRule"
                value={formData.roundingRule || ''}
                onChange={handleChange}
                variant="outlined"
                required
                sx={{
                  width: '230px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              >
                <MenuItem value="">Select Rounding Rule</MenuItem>
                <MenuItem value="No Rounding">No Rounding</MenuItem>
                <MenuItem value="Round to Nearest 1">
                  Round to Nearest 1
                </MenuItem>
                <MenuItem value="Round to Nearest 10">
                  Round to Nearest 10
                </MenuItem>
                <MenuItem value="Round to Nearest 100">
                  Round to Nearest 100
                </MenuItem>
              </TextField>
            </Grid>

            {/* Pay Frequency */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Pay Frequency
              </Typography>
              <TextField
                select
                fullWidth
                name="payFrequency"
                value={formData.payFrequency || ''}
                onChange={handleChange}
                variant="outlined"
                required
                sx={{
                  width: '150px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              >
                <MenuItem value="">Select Pay Frequency</MenuItem>
                <MenuItem value="Monthly">Monthly</MenuItem>
                <MenuItem value="Ad-hoc">Ad-hoc</MenuItem>
              </TextField>
            </Grid>

            {/* Status */}
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Status
              </Typography>
              <TextField
                select
                fullWidth
                name="status"
                value={formData.status || ''}
                onChange={handleChange}
                variant="outlined"
                required
                sx={{
                  width: '130px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              >
                <MenuItem value="">Select Status</MenuItem>
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Inactive">Inactive</MenuItem>
              </TextField>
            </Grid>

            {/* Checkboxes */}
            <Grid item xs={12} sm={4}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.showOnPayslip}
                    onChange={handleChange}
                    name="showOnPayslip"
                  />
                }
                label="Show on Payslip"
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.isPfEligible}
                    onChange={handleChange}
                    name="isPfEligible"
                  />
                }
                label="PF Eligible"
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.isEsiEligible}
                    onChange={handleChange}
                    name="isEsiEligible"
                  />
                }
                label="ESIC Eligible"
              />
            </Grid>

            {/* Submit Button */}
            <Grid
              item
              xs={12}
              sx={{ display: 'flex', justifyContent: 'flex-end' }}
            >
              <Button
                type="submit"
                variant="contained"
                color="primary"
                sx={{ mt: 0, width: '150px', height: '40px', ml: 120 }}
              >
                {editId ? 'Update' : 'Add'}
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>

      {/* Table */}
      <Dialog
        open={openListModal}
        onClose={() => setOpenListModal(false)}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle>All Payroll Components</DialogTitle>
        <DialogContent dividers>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>
                    Code
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>
                    Name
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>
                    Type
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>
                    Value
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>
                    PF
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>
                    ESIC
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>
                    Show on Payslip
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {components.map((comp) => (
                  <TableRow key={comp.id || comp._id}>
                    <TableCell>{comp.componentCode}</TableCell>
                    <TableCell>{comp.componentName}</TableCell>
                    <TableCell>{comp.type}</TableCell>
                    <TableCell>{comp.value}</TableCell>
                    <TableCell>{comp.isPfEligible ? 'Yes' : 'No'}</TableCell>
                    <TableCell>{comp.isEsiEligible ? 'Yes' : 'No'}</TableCell>
                    <TableCell>{comp.showOnPayslip ? 'Yes' : 'No'}</TableCell>
                    <TableCell>
                      <IconButton
                        color="primary"
                        onClick={() => handleEdit(comp)}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        color="error"
                        onClick={() => handleDelete(comp.id || comp._id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                      <IconButton
                        color="primary"
                        onClick={() => setViewComponent(comp)}
                      >
                        <VisibilityIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {!components.length && (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      No components found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenListModal(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* View Dialog */}
      <Dialog
        open={Boolean(viewComponent)}
        onClose={() => setViewComponent(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Component Details</DialogTitle>
        <DialogContent dividers>
          {viewComponent && (
            <Table>
              <TableBody>
                {Object.keys(viewComponent).map((key) => (
                  <TableRow key={key}>
                    <TableCell sx={{ fontWeight: 'bold' }}>{key}</TableCell>
                    <TableCell>
                      {[
                        'isPfEligible',
                        'isEsiEligible',
                        'showOnPayslip',
                      ].includes(key)
                        ? viewComponent[key]
                          ? 'Yes'
                          : 'No'
                        : (viewComponent[key] ?? '-')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewComponent(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PayrollComponents;
