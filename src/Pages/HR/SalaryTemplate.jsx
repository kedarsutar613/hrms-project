import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Checkbox,
  FormControlLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  DialogActions,
} from '@mui/material';
import { InputAdornment } from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import { SalaryService } from '../../API/HR Services/SalaryService';
import { SalaryTemplateService } from '../../API/HR Services/SalaryTemplate.Service';
import { DesignationService } from '../../API/HR Services/Designation.service';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Edit, Delete, Visibility } from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CommonPageLayout from "../HR/CommonPageLayout";

function SalaryTemplate() {
  const salaryService = new SalaryService();
  const salaryTemplateService = new SalaryTemplateService();
  const designationService = new DesignationService();
  const [openListModal, setOpenListModal] = useState(false);
  const [salaryList, setSalaryList] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [items, setItems] = useState([]);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [salaryComponents, setSalaryComponents] = useState([]);
  const [openViewModal, setOpenViewModal] = useState(false);
  const [viewSalary, setViewSalary] = useState(null);
  const [basedOnOptions, setBasedOnOptions] = useState([]);

  const [formData, setFormData] = useState({
    templateName: '',
    applicableFor: '',
    basicPercentage: '',
    totalGross: '',
    templateDate: '',
    percentage: '',
    basedOn: '',
    status: 'Active',
  });

  useEffect(() => {
    fetchSalaryList();
    fetchDesignations();
    fetchSalaryList();
    fetchSalary();
  }, []);

  const exampleGross = 10000;
  const basicPercentage = parseFloat(formData.basicPercentage) || 0;
  const exampleBasic = (exampleGross * basicPercentage) / 100;

  const exampleComponents = items
    .filter(
      (item) =>
        item.status === 'Active' &&
        item.componentName?.toLowerCase() !== 'basic'
    )
    .map((item) => {
      const percentage = parseFloat(item.percentage) || 0;
      let value = 0;
      if (item.basedOn?.toLowerCase() === 'basic') {
        value = (exampleBasic * percentage) / 100;
      } else if (item.basedOn?.toLowerCase() === 'gross') {
        value = (exampleGross * percentage) / 100;
      }
      return { name: item.componentName, value, type: item.componentType };
    });

  const exampleTotal =
    exampleBasic +
    exampleComponents.reduce(
      (sum, comp) =>
        sum +
        (comp.type?.toLowerCase() === 'deduction' ? -comp.value : comp.value),
      0
    );

  const basicBasedComponents = items.filter(
    (item) =>
      item.status === 'Active' &&
      item.componentName?.toLowerCase() !== 'basic' &&
      item.basedOn?.toLowerCase() === 'basic'
  );

  const currentBasicBasedNetPercentage = basicBasedComponents.reduce(
    (sum, comp) => {
      const percentage = parseFloat(comp.percentage) || 0;
      return (
        sum +
        (comp.componentType?.toLowerCase() === 'deduction'
          ? -percentage
          : percentage)
      );
    },
    0
  );

  const grossBasedComponents = items.filter(
    (item) =>
      item.status === 'Active' &&
      item.componentName?.toLowerCase() !== 'basic' &&
      item.basedOn?.toLowerCase() === 'gross'
  );

  const currentGrossBasedNetPercentage = grossBasedComponents.reduce(
    (sum, comp) => {
      const percentage = parseFloat(comp.percentage) || 0;
      return (
        sum +
        (comp.componentType?.toLowerCase() === 'deduction'
          ? -percentage
          : percentage)
      );
    },
    0
  );

  const suggestedGrossNetPercentage =
    100 - basicPercentage * (1 + currentBasicBasedNetPercentage / 100);

  const fetchSalary = async () => {
    try {
      setLoading(true);
      const res = await salaryService.getSalaryComponents();
      const data = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res)
          ? res
          : [];
      setSalaryComponents(data);
      const initialItems = data.map((comp) => ({
        componentId: comp._id,
        componentName: comp.componentName,
        componentType: comp.type,
        basedOn: comp.basedOn || '',
        percentageOfGross: '',
        fixedValue: '',
        status: comp.status,
      }));
      setItems(initialItems);
    } catch (err) {
      console.error('Error fetching salary components:', err);
      setSalaryComponents([]);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchDesignations = async () => {
    try {
      const response = await designationService.getDesignations();
      const data = response?.data || response;
      setDesignations(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error('Error fetching designations:', err);
    }
  };

  const fetchSalaryList = async () => {
    try {
      const res = await salaryTemplateService.getSalaryTemplates();
      const data = res.data || [];
      setSalaryList(data);
    } catch (err) {
      console.error('Error fetching salary templates:', err);
      setSalaryList([]);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'basicPercentage') {
      const regex = /^\d{0,3}(\.\d{0,2})?$/;
      if (value === '' || regex.test(value)) {
        setFormData((prev) => ({ ...prev, basicPercentage: value }));
      }
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === 'totalGross') {
      const total = parseFloat(value) || 0;
      const updatedItems = items.map((item) => {
        const percentage = parseFloat(item.percentageOfGross) || 0;
        return {
          ...item,
          fixedValue: ((total * percentage) / 100).toFixed(2),
        };
      });
      setItems(updatedItems);
    }
  };

  const handleCheckboxChange = (e) => {
    const { checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      status: checked ? 'Active' : 'Inactive',
    }));
  };

  const handleItemChange = (index, field, value) => {
    setItems((prevItems) => {
      const updated = [...prevItems];
      updated[index] = { ...updated[index], [field]: value };

      const basic = updated.find(
        (item) => item.componentName?.toLowerCase() === 'basic'
      );
      const gross = updated.find(
        (item) => item.componentName?.toLowerCase() === 'gross'
      );

      const basicValue = Number(basic?.fixedValue || 0);
      const grossValue = Number(gross?.fixedValue || 0);

      updated.forEach((item) => {
        const percent = Number(item.percentage || 0);
        if (item.basedOn?.toLowerCase() === 'basic' && basicValue > 0) {
          item.fixedValue = ((percent / 100) * basicValue).toFixed(2);
        } else if (item.basedOn?.toLowerCase() === 'gross' && grossValue > 0) {
          item.fixedValue = ((percent / 100) * grossValue).toFixed(2);
        }
      });

      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        templateName: formData.templateName,
        applicableFor: [formData.applicableFor],
        basicPercentage: parseFloat(formData.basicPercentage) || 0,
        basicFixed:
          parseFloat(
            items.find((i) => i.componentName?.toLowerCase() === 'basic')
              ?.fixedValue
          ) || 0,
        status: formData.status,
        components: items
          .filter((item) => {
            const hasPercentage =
              item.percentage !== undefined &&
              item.percentage !== null &&
              item.percentage !== '';
            const hasFixed =
              item.fixedAmount !== undefined &&
              item.fixedAmount !== null &&
              item.fixedAmount !== '';
            const isPartOfTemplate = hasPercentage || hasFixed;
            return (
              isPartOfTemplate &&
              item.componentId &&
              item.componentName?.toLowerCase() !== 'basic'
            );
          })
          .map((item) => ({
            component: item.componentId,
            percentage: Number(
              item.percentage ||
                item.percentageOfGross ||
                item.basicPercentage ||
                0
            ),
            fixedAmount: Number(item.fixedAmount || 0),
            basedOn:
              item.basedOn?.toLowerCase() === 'gross'
                ? 'Gross'
                : item.basedOn?.toLowerCase() === 'basic'
                  ? 'Basic'
                  : 'Gross',
          })),
      };

      if (editId) {
        await salaryTemplateService.updateSalaryTemplate(editId, payload);
        toast.success('Salary template updated successfully!');
      } else {
        await salaryTemplateService.addSalaryTemplate(payload);
        toast.success('Salary template saved successfully!');
      }

      setEditId(null);
      fetchSalaryList();
    } catch (error) {
      console.error('❌ Error saving template:', error);
      toast.error('Failed to save salary template!');
    }
  };

  const handleEdit = async (salary) => {
    if (salaryComponents.length === 0) {
      await fetchSalary();
    }

    const mappedItems = (salary.components || []).map((c) => {
      const comp =
        typeof c.component === 'object'
          ? c.component
          : salaryComponents.find((s) => s._id === c.component);

      return {
        componentId: comp?._id || c.component,
        componentName: comp?.componentName || '',
        componentType: comp?.type || '',
        basedOn: c.basedOn || comp?.basedOn || 'Gross',
        percentage: c.percentage || '',
        fixedValue: c.fixedValue || '',
        status: 'Active',
      };
    });

    setItems(mappedItems);

    setFormData({
      templateName: salary.templateName || '',
      applicableFor: Array.isArray(salary.applicableFor)
        ? salary.applicableFor[0]?._id || salary.applicableFor[0]
        : salary.applicableFor,
      basicPercentage: salary.basicPercentage || '',
      totalGross: salary.totalGross || '',
      templateDate: salary.effectiveFrom || '',
      status: salary.status || 'Inactive',
    });

    setEditId(salary._id);
    setOpenListModal(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this salary template?')) {
      try {
        await salaryTemplateService.deleteSalaryTemplate(id);
        toast.success('Salary template deleted successfully!');
        fetchSalaryList();
      } catch (err) {
        console.error('Error deleting salary template:', err);
      }
    }
  };

  const handleView = (salary) => {
    setViewSalary(salary);
    setOpenViewModal(true);
  };

  const columns = [
    { field: 'templateName', headerName: 'Template Name', flex: 1 },
    {
      field: 'applicableFor',
      headerName: 'Applicable For',
      flex: 1.5,
      renderCell: (params) => {
        const val = params.row.applicableFor;
        if (Array.isArray(val)) {
          return val.map((item) => (item?.name ? item.name : item)).join(', ');
        }
        return val || '';
      },
    },
    { field: 'status', headerName: 'Status', flex: 1 },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 1,
      sortable: false,
      headerAlign: 'center',
      align: 'center',
      renderCell: (params) => (
        <>
          <IconButton
            onClick={() => handleView(params.row)}
            color="info"
            sx={{ border: '1px solid ', padding: '4px', borderRadius: '8px' }}
          >
            <VisibilityIcon />
          </IconButton>
          <IconButton
            onClick={() => handleEdit(params.row)}
            color="primary"
            sx={{ border: '1px solid ', padding: '4px', borderRadius: '8px' }}
          >
            <EditIcon />
          </IconButton>
          <IconButton
            onClick={() => handleDelete(params.row._id)}
            color="error"
            sx={{ border: '1px solid ', padding: '4px', borderRadius: '8px' }}
          >
            <DeleteIcon />
          </IconButton>
        </>
      ),
    },
  ];

  const rows = salaryList.map((item) => ({
    id: item._id,
    ...item,
  }));

  return (
    <CommonPageLayout title={editId ? "Salary Template" : "Salary Template"}>
      <section>
      <form onSubmit={handleSubmit}>
        <Grid container spacing={2}>
          {/* LEFT COLUMN — form fields and component table */}
          <Grid item xs={12} md={8}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <label style={{ marginBottom: '8px', display: 'block' }}>
                  Template Name<span style={{ color: 'red' }}>*</span>
                </label>
                <TextField
                  id="templateName"
                  name="templateName"
                  value={formData.templateName}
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

              <Grid item xs={12}>
                <label style={{ marginBottom: '8px', display: 'block' }}>
                  Applicable For<span style={{ color: 'red' }}>*</span>
                </label>
                <TextField
                  select
                  id="applicableFor"
                  name="applicableFor"
                  value={formData.applicableFor}
                  onChange={handleChange}
                  variant="outlined"
                  sx={{
                    width: '180px',
                    '& .MuiInputBase-root': { height: '40px' },
                    '& .MuiOutlinedInput-input': { padding: '8px' },
                  }}
                  required
                >
                  <MenuItem value="">Select Designation</MenuItem>
                  {designations.map((item) => (
                    <MenuItem key={item._id} value={item._id}>
                      {item.name}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12}>
                <label style={{ marginBottom: '8px', display: 'block' }}>
                  Basic Percentage<span style={{ color: 'red' }}>*</span>
                </label>
                <TextField
                  type="number"
                  name="basicPercentage"
                  value={formData.basicPercentage}
                  onChange={handleChange}
                  variant="outlined"
                  required
                  sx={{
                    width: '130px',
                    '& .MuiInputBase-root': { height: '40px' },
                    '& .MuiOutlinedInput-input': { padding: '8px' },
                  }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">%</InputAdornment>
                    ),
                  }}
                />
              </Grid>

              {/* Status and Calculation Example side by side */}
              <Grid item xs={12}>
                <Grid container spacing={2}>
                  {/* Status Checkbox */}
                  <Grid item xs={12} sm={6}>
                    <label style={{ marginBottom: '8px', display: 'block' }}>
                      Status <span style={{ color: 'red' }}>*</span>
                    </label>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.status === 'Active'}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              status: e.target.checked ? 'Active' : 'Inactive',
                            })
                          }
                        />
                      }
                      label={formData.status === 'Active' ? 'Active' : 'Inactive'}
                    />
                  </Grid>

                  {/* Calculation Example Card (small, beside Status) */}
                  <Grid item xs={12} sm={6} ml={63} mt={-12}>
                    <Card
                      sx={{
                        backgroundColor: "#f9fafb",
                        borderRadius: 2,
                        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                        p: 1,
                      }}
                    >
                      <CardContent sx={{ p: 1, '&:last-child': { pb: 1 } }}>
                        <Typography variant="subtitle2" gutterBottom>
                          Calculation Example
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          Based on sample Gross ₹10,000
                        </Typography>
                        <Box mt={1}>
                          <Grid container justifyContent="space-between">
                            <Typography variant="body2">
                              Basic ({basicPercentage}%)
                            </Typography>
                            <Typography variant="body2">
                              ₹{exampleBasic.toFixed(2)}
                            </Typography>
                          </Grid>

                          {exampleComponents.map((comp, index) => (
                            <Grid container justifyContent="space-between" key={index} mt={0.5}>
                              <Typography variant="body2">
                                {comp.name}{' '}
                                {comp.type?.toLowerCase() === 'deduction' && '(-)'}
                              </Typography>
                              <Typography
                                variant="body2"
                                color={comp.type?.toLowerCase() === 'deduction' ? 'error' : 'inherit'}
                              >
                                ₹{comp.value.toFixed(2)}
                              </Typography>
                            </Grid>
                          ))}

                          <Box my={0.5} sx={{ borderTop: '1px dashed grey' }}  />

                          <Grid container justifyContent="space-between">
                            <Typography variant="body2" fontWeight="bold">Total Salary</Typography>
                            <Typography variant="body2" fontWeight="bold">₹{exampleTotal.toFixed(2)}</Typography>
                          </Grid>

                          <Grid container justifyContent="space-between" mt={0.5}>
                            <Typography variant="body2" color="textSecondary">Remaining</Typography>
                            <Typography variant="body2" color="textSecondary">₹{(exampleGross - exampleTotal).toFixed(2)}</Typography>
                          </Grid>

                          {(exampleGross - exampleTotal).toFixed(2) !== '0.00' && (
                            <Typography variant="caption" color="textSecondary" display="block" mt={1}>
                              Net % for Gross-based components should be{' '}
                              <strong>{suggestedGrossNetPercentage.toFixed(2)}%</strong> (currently {currentGrossBasedNetPercentage.toFixed(2)}%).
                            </Typography>
                          )}
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                  
                  
                </Grid>
              </Grid>

              {/* Component Table */}
              <Grid item xs={12}>
                <TableContainer >
                  <Table>
                    <TableHead>
                      <TableRow >
                        <TableCell width={8}>Component</TableCell>
                        <TableCell>Based On</TableCell>
                        <TableCell>Select Value</TableCell>
                        <TableCell>Percentage</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {items.map((item, index) =>
                        item.status === 'Active' &&
                        item.componentName?.toLowerCase() !== 'basic' ? (
                          <TableRow key={index}>
                            <TableCell>
                              <TextField
                                value={item.componentName}
                                onChange={(e) =>
                                  handleItemChange(index, 'componentName', e.target.value)
                                }
                                variant="outlined"
                                size="small"
                              />
                            </TableCell>
                            <TableCell>
                              <TextField
                                select
                                value={item.basedOn || ''}
                                onChange={(e) =>
                                  handleItemChange(index, 'basedOn', e.target.value)
                                }
                                variant="outlined"
                                size="small"
                                sx={{ minWidth: 130 }}
                              >
                                <MenuItem value="">Select</MenuItem>
                                {salaryComponents
                                  .map((comp) => comp.basedOn)
                                  .filter(
                                    (value, i, self) =>
                                      value && self.indexOf(value) === i
                                  )
                                  .map((option, i) => (
                                    <MenuItem key={i} value={option}>
                                      {option.charAt(0).toUpperCase() + option.slice(1)}
                                    </MenuItem>
                                  ))}
                              </TextField>
                            </TableCell>
                            <TableCell>
                              <TextField
                                select
                                value={item.based || ''}
                                onChange={(e) =>
                                  handleItemChange(index, 'based', e.target.value)
                                }
                                variant="outlined"
                                size="small"
                                sx={{ minWidth: 130 }}
                              >
                                <MenuItem value="">Select</MenuItem>
                                <MenuItem value="fixedValue">Fixed Value</MenuItem>
                                <MenuItem value="percentage">Percentage</MenuItem>
                              </TextField>
                            </TableCell>
                            <TableCell>
                              <Box sx={{ width: 130 }}>
                                {item.based === 'fixedValue' ? (
                                  <TextField
                                    type="number"
                                    fullWidth
                                    size="small"
                                    value={item.fixedAmount ?? ''}
                                    onChange={(e) =>
                                      handleItemChange(index, 'fixedAmount', e.target.value)
                                    }
                                    placeholder="Fixed Amount"
                                  />
                                ) : (
                                  <TextField
                                    type="number"
                                    fullWidth
                                    size="small"
                                    value={item.percentage ?? ''}
                                    onChange={(e) =>
                                      handleItemChange(index, 'percentage', e.target.value)
                                    }
                                    placeholder="Percentage"
                                    InputProps={{
                                      endAdornment: (
                                        <InputAdornment position="end">%</InputAdornment>
                                      ),
                                    }}
                                  />
                                )}
                              </Box>
                            </TableCell>
                          </TableRow>
                        ) : null
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Grid>

              {/* Save Button */}
              <Grid container spacing={3}>
                <Grid ml={120}>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    size="large"
                    sx={{ mt: 3 }}
                  >
                    Save
                  </Button>
                </Grid>
              </Grid>
            </Grid>
          </Grid>

          {/* RIGHT COLUMN REMOVED — calculation card is now inside left column beside Status */}
        </Grid>
      </form>
      </section>

      <DialogTitle mt={-2}>All Salary Templates</DialogTitle>
      <DialogContent dividers>
        <div style={{ height: 350, width: '100%' }}>
          <DataGrid
            rows={rows}
            columns={columns}
            pageSizeOptions={[5, 10, 20]}
            initialState={{
              pagination: { paginationModel: { pageSize: 10 } },
            }}
          />
        </div>
      </DialogContent>

      <ToastContainer position="top-right" autoClose={3000} />

      <Dialog
        open={openListModal}
        onClose={() => setOpenListModal(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>All Salary Templates</DialogTitle>
        <DialogContent>
          <div style={{ height: 350, width: '100%' }}>
            <DataGrid
              rows={rows}
              columns={columns}
              pageSizeOptions={[5, 10, 20]}
              initialState={{
                pagination: { paginationModel: { pageSize: 10 } },
              }}
            />
          </div>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'flex-end', pr: 2 }} >
          <Button variant="contained" onClick={() => setOpenListModal(false)} >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openViewModal}
        onClose={() => setOpenViewModal(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>View Salary Template</DialogTitle>
        <DialogContent>
          {viewSalary && (
            <Box sx={{ mt: 2 }}>
              <Typography>
                <strong>Template Name:</strong> {viewSalary.templateName}
              </Typography>
              <Typography>
                <strong>Applicable For:</strong>{' '}
                {Array.isArray(viewSalary.applicableFor)
                  ? viewSalary.applicableFor.map((item) => item.name || item).join(', ')
                  : viewSalary.applicableFor || ''}
              </Typography>
              <Typography>
                <strong>Total Gross:</strong> {viewSalary.totalGross}
              </Typography>
              <Typography>
                <strong>Status:</strong> {viewSalary.status}
              </Typography>
              <Typography sx={{ mt: 2 }}>
                <strong>Components:</strong>
              </Typography>
              <TableContainer component={Paper} sx={{ mt: 1 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Component</TableCell>
                      <TableCell>Percentage</TableCell>
                      <TableCell>Based On</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {viewSalary.components?.map((c, idx) => (
                      <TableRow key={idx}>
                        <TableCell>
                          {c.componentName
                            ? c.componentName
                            : c.component && typeof c.component === 'object'
                              ? c.component.componentName
                              : c.component || ''}
                        </TableCell>
                        <TableCell>
                          {c.componentName
                            ? c.componentName
                            : c.component && typeof c.component === 'object'
                              ? c.component.componentName
                                ? `${c.percentage}%`
                                : `${c.percentage}%`
                              : c.component || ''}
                        </TableCell>
                        <TableCell>
                          {c.componentName
                            ? c.basedOn || ''
                            : c.component && typeof c.component === 'object'
                              ? c.component.basedOn || ''
                              : c.basedOn || ''}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </CommonPageLayout>
  );
}

export default SalaryTemplate;