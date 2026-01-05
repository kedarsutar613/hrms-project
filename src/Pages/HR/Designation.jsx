import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Grid,
  Paper,
  IconButton,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { DataGrid } from '@mui/x-data-grid';

import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CloseIcon from '@mui/icons-material/Close';
import { DesignationService } from '../../API/HR Services/Designation.service';
import { DepartmentService } from '../../API/HR Services/Department.service';
import { toast, ToastContainer } from 'react-toastify';

import '@fontsource/montserrat/400.css';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/700.css';

const designationService = new DesignationService();
const departmentService = new DepartmentService();

const initialDesignationData = {
  name: '',
  department: '',
  designationId: '',
  description: '',
  isReportingPerson: false,
};

const Designations = () => {
  const [designationData, setDesignationData] = useState(
    initialDesignationData
  );
  const [designations, setDesignations] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [editId, setEditId] = useState(null);
  const [openListModal, setOpenListModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const exportToExcel = () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Designations');

    worksheet.addRow([
      'Name',
      'Department',
      'Designation ID',
      'Description',
      'Is Reporting Person',
    ]);

    filteredDesignations.forEach((d) => {
      worksheet.addRow([
        d.name,
        d.department?.name || '-',
        d.designationId || '-',
        d.description || '-',
        d.isReportingPerson ? 'Yes' : 'No',
      ]);
    });

    workbook.xlsx.writeBuffer().then((buffer) => {
      saveAs(new Blob([buffer]), 'designations.xlsx');
    });
  };

  useEffect(() => {
    fetchDesignations();
    fetchDepartments();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDesignationData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!designationData.name) {
      toast.error('Please enter designation name');
      return;
    }
    if (!designationData.department) {
      toast.error('Please select a department');
      return;
    }

    const payload = {
      name: designationData.name,
      department: designationData.department,
      designationId: designationData.designationId || '',
      description: designationData.description || '',
      isReportingPerson: designationData.isReportingPerson,
    };

    try {
      setLoading(true);
      if (editId) {
        await designationService.updateDesignations(editId, payload);
        toast.success('Designation updated successfully!');
        setEditId(null);
      } else {
        await designationService.addDesignation(payload);
        toast.success('Designation added successfully!');
      }
      setDesignationData(initialDesignationData);
      await fetchDesignations();
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Failed to save designation';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const fetchDesignations = async () => {
    try {
      const response = await designationService.getDesignations();
      console.log('Designations →', response);
      const data = response?.data;
      if (Array.isArray(data)) setDesignations(data);
      else if (data && typeof data === 'object') setDesignations([data]);
      else setDesignations([]);
    } catch {
      toast.error('Failed to fetch designations');
      setDesignations([]);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await departmentService.getDepartments();
      setDepartments(response?.data || []);
    } catch {
      toast.error('Failed to fetch departments');
    }
  };

  const handleEdit = (designation) => {
    const departmentId =
      typeof designation.department === 'object'
        ? designation.department?._id || ''
        : designation.department || '';

    setDesignationData({
      name: designation.name || '',
      department: departmentId,
      designationId: designation.designationId || '',
      description: designation.description || '',
      isReportingPerson: designation.isReportingPerson || false,
    });

    setEditId(designation._id);
    setOpenListModal(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this designation?'))
      return;
    try {
      await designationService.deleteDesignations(id);
      toast.success('Designation deleted successfully!');
      fetchDesignations();
    } catch {
      toast.error('Failed to delete designation');
    }
  };

  const filteredDesignations = designations.filter(
    (d) =>
      d.name?.toLowerCase().includes(search.toLowerCase()) ||
      d.department?.name?.toLowerCase().includes(search.toLowerCase()) ||
      d.designationId?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box
      sx={{
        p: 3,
        maxWidth: 1230,
        mx: 'auto',
        fontFamily: 'Montserrat, sans-serif',
        mt: -4,
        mr: -4,
        ml: -4,
      }}
    >
      {/* Header */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography
          variant="h4"
          fontWeight={600}
          sx={{ color: '#222', fontFamily: 'Montserrat' }}
        >
          {editId ? 'Update Designation' : 'Add Designation'}
        </Typography>
        {/* <Button
          variant="contained"
          onClick={() => setOpenListModal(true)}
          sx={{
            textTransform: "none",
            backgroundColor: "#0a3672",
            color: "white",
            fontFamily: "Montserrat",
            fontSize: "15px",
            fontWeight: 500,
            px: 3,

          }}
        >
          View All Designations
        </Button> */}
      </Box>

      {/* Form */}
      <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            {/* Designation ID */}
            {/* <Grid item xs={12} sm={4}>
              <Typography fontWeight={500} sx={{ mb: 1, fontFamily: "Montserrat" }}>
                Designation ID
              </Typography>
              <TextField
                fullWidth
                name="designationId"
                value={designationData.designationId}
                onChange={handleChange}
                variant="outlined"
                sx={{ "& .MuiOutlinedInput-input": { fontFamily: "Montserrat", py: 1 } }}
              />
            </Grid> */}

            {/* Department */}
            <Grid item xs={12} sm={4}>
              <Typography
                fontWeight={500}
                sx={{ mb: 1, fontFamily: 'Montserrat' }}
              >
                Department
              </Typography>
              <TextField
                select
                fullWidth
                name="department"
                value={designationData.department}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  '& .MuiOutlinedInput-input': {
                    fontFamily: 'Montserrat',
                    py: 1,
                  },
                }}
                required
              >
                {departments.map((department) => (
                  <MenuItem key={department._id} value={department._id}>
                    {department.name}{' '}
                    {department.departmentId
                      ? `(${department.departmentId})`
                      : ''}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={4}>
              <Typography
                fontWeight={500}
                sx={{ mb: 1, fontFamily: 'Montserrat' }}
              >
                Name
              </Typography>
              <TextField
                fullWidth
                name="name"
                value={designationData.name}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  '& .MuiOutlinedInput-input': {
                    fontFamily: 'Montserrat',
                    py: 1,
                  },
                }}
                required
              />
            </Grid>

            {/* Description */}
            <Grid item xs={12} sm={4}>
              <Typography
                fontWeight={500}
                sx={{ mb: 1, fontFamily: 'Montserrat' }}
              >
                Description
              </Typography>
              <TextField
                fullWidth
                name="description"
                value={designationData.description}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  '& .MuiOutlinedInput-input': {
                    fontFamily: 'Montserrat',
                    py: 1,
                  },
                }}
              />
            </Grid>

            {/* Checkbox */}
            <Grid item xs={12} sm={4} sx={{ mt: 3 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={Boolean(designationData.isReportingPerson)}
                    onChange={(e) =>
                      setDesignationData((prev) => ({
                        ...prev,
                        isReportingPerson: e.target.checked,
                      }))
                    }
                    color="primary"
                  />
                }
                label={
                  <Typography
                    sx={{ fontFamily: 'Montserrat', fontSize: '14px' }}
                  >
                    Is Reporting Person
                  </Typography>
                }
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
                disabled={loading}
                sx={{
                  mt: 2,
                  ml: 120,
                  width: '110px',
                  height: '40px',
                  color: 'white',
                  backgroundColor: '#0a3672',
                  fontFamily: 'Montserrat',
                  fontWeight: 600,
                }}
              >
                {loading ? 'Saving...' : editId ? 'Update' : 'Save'}
              </Button>
            </Grid>
          </Grid>

          <DialogTitle
            sx={{
              fontWeight: 600,
              fontSize: '18px',
              color: '#111',
              fontFamily: 'Montserrat',
            }}
          >
            All Designations
            <IconButton
              aria-label="close"
              onClick={() => setOpenListModal(false)}
              sx={{ position: 'absolute', right: 8, top: 8 }}
            >
              <CloseIcon />
            </IconButton>
          </DialogTitle>

          <DialogContent dividers>
            <Box
              sx={{ mb: 2, display: 'flex', justifyContent: 'space-between' }}
            >
              <TextField
                placeholder="Search by name, department, or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                size="small"
                sx={{
                  width: '50%',
                  '& .MuiOutlinedInput-input': {
                    fontFamily: 'Montserrat',
                    fontSize: '14px',
                  },
                }}
              />
              <Button
                variant="contained"
                onClick={exportToExcel}
                sx={{
                  textTransform: 'none',
                  backgroundColor: '#0a3672',
                  color: '#fff',
                  fontFamily: 'Montserrat',
                  fontSize: '14px',
                  ml: 2,
                  '&:hover': { backgroundColor: '#333' },
                }}
              >
                Export Excel
              </Button>
            </Box>

            <Box sx={{ height: 400, width: '100%' }}>
              <DataGrid
                rows={filteredDesignations.map((d, index) => ({
                  id: d._id || index,
                  name: d.name,
                  department: d.department?.name || '-',
                  designationId: d.designationId || '-',
                  description: d.description || '-',
                  isReportingPerson: d.isReportingPerson ? 'Yes' : 'No',
                }))}
                columns={[
                  { field: 'name', headerName: 'Name', flex: 1 },
                  { field: 'department', headerName: 'Department', flex: 1 },

                  {
                    field: 'description',
                    headerName: 'Description',
                    flex: 1.2,
                  },
                  {
                    field: 'isReportingPerson',
                    headerName: 'Is Reporting',
                    flex: 0.7,
                  },
                  {
                    field: 'actions',
                    headerName: 'Actions',
                    flex: 0.8,
                    sortable: false,
                    renderCell: (params) => (
                      <>
                        <IconButton
                          onClick={() => handleEdit(params.row)}
                          color="primary"
                          sx={{
                            border: '1px solid green',
                            padding: '4px',
                            borderRadius: '8px',
                          }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>

                        <IconButton
                          onClick={() => handleDelete(params.row.id)}
                          color="error"
                          sx={{
                            border: '1px solid red',
                            padding: '4px',
                            borderRadius: '8px',
                          }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </>
                    ),
                  },
                ]}
                pageSize={5}
                rowsPerPageOptions={[5, 10, 20]}
                autoHeight
                disableRowSelectionOnClick
                sx={{
                  '& .MuiDataGrid-columnHeaders': {
                    backgroundColor: '#f8f9fa',
                    color: '#333',
                    fontWeight: 600,
                    fontFamily: 'Montserrat',
                    fontSize: '15px',
                  },
                  '& .MuiDataGrid-cell': {
                    fontFamily: 'Montserrat',
                    fontSize: '14px',
                  },
                  '& .MuiDataGrid-footerContainer': {
                    backgroundColor: '#fafafa',
                  },
                }}
              />
            </Box>
          </DialogContent>
        </form>
      </Paper>

      {/* DataGrid Dialog */}
      <Dialog
        open={openListModal}
        onClose={() => setOpenListModal(false)}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle
          sx={{
            fontWeight: 600,
            fontSize: '18px',
            color: '#111',
            fontFamily: 'Montserrat',
          }}
        >
          All Designations
          <IconButton
            aria-label="close"
            onClick={() => setOpenListModal(false)}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          ></IconButton>
        </DialogTitle>

        <DialogContent dividers>
          <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between' }}>
            <TextField
              placeholder="Search by name, department, or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              size="small"
              sx={{
                width: '50%',
                '& .MuiOutlinedInput-input': {
                  fontFamily: 'Montserrat',
                  fontSize: '14px',
                },
              }}
            />
            <Button
              variant="contained"
              onClick={exportToExcel}
              sx={{
                textTransform: 'none',
                backgroundColor: '#111',
                color: '#fff',
                fontFamily: 'Montserrat',
                fontSize: '14px',
                ml: 2,
                '&:hover': { backgroundColor: '#333' },
              }}
            >
              Export Excel
            </Button>
          </Box>

          <Box sx={{ height: 400, width: '100%' }}>
            <DataGrid
              rows={filteredDesignations.map((d, index) => ({
                id: d._id || index,
                name: d.name,
                department: d.department?.name || '-',
                designationId: d.designationId || '-',
                description: d.description || '-',
                isReportingPerson: d.isReportingPerson ? 'Yes' : 'No',
              }))}
              columns={[
                { field: 'name', headerName: 'Name', flex: 1 },
                { field: 'department', headerName: 'Department', flex: 1 },
                { field: 'designationId', headerName: 'ID', flex: 0.6 },
                { field: 'description', headerName: 'Description', flex: 1.2 },
                {
                  field: 'isReportingPerson',
                  headerName: 'Is Reporting',
                  flex: 0.7,
                },
                {
                  field: 'actions',
                  headerName: 'Actions',
                  flex: 0.8,
                  sortable: false,
                  renderCell: (params) => (
                    <>
                      <IconButton
                        onClick={() => handleEdit(params.row)}
                        color="success"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        onClick={() => handleDelete(params.row.id)}
                        color="error"
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </>
                  ),
                },
              ]}
              pageSize={5}
              rowsPerPageOptions={[5, 10, 20]}
              autoHeight
              disableRowSelectionOnClick
              sx={{
                '& .MuiDataGrid-columnHeaders': {
                  backgroundColor: '#f8f9fa',
                  color: '#333',
                  fontWeight: 600,
                  fontFamily: 'Montserrat',
                  fontSize: '15px',
                },
                '& .MuiDataGrid-cell': {
                  fontFamily: 'Montserrat',
                  fontSize: '14px',
                },
                '& .MuiDataGrid-footerContainer': {
                  backgroundColor: '#fafafa',
                },
              }}
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ justifyContent: 'flex-end', p: 2 }}>
          <Button
            onClick={() => setOpenListModal(false)}
            variant="contained"
            sx={{
              textTransform: 'none',
              backgroundColor: 'primary.main',
              color: 'white',
              fontFamily: 'Montserrat',
              fontWeight: 500,
              '&:hover': { backgroundColor: '#94d755' },
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      <ToastContainer position="top-right" autoClose={3000} />
    </Box>
  );
};

export default Designations;
