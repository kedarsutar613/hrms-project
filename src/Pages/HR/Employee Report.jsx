import React, { useEffect, useMemo, useState } from 'react';
import { Box, Typography, TextField, Button, Stack } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import * as XLSX from 'xlsx';
import { EmployeService } from '../../API/HR Services/Employee.service';
import CommonPageLayout from "../HR/CommonPageLayout";
const employeService = new EmployeService();

function EmployeeReport() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  // ✅ FETCH EMPLOYEES
  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await employeService.getEmploye();
      console.log('💡 Fetched employees response:', response);
      setEmployees(response || []);
    } catch (err) {
      console.error('❌ Error fetching employees:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // ✅ FORMAT DATE
  const formatDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB') : '-');

  // ✅ SEARCH FILTER
  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) =>
      [emp.name, emp.email, emp.phone]
        .join(' ')
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [employees, search]);

  // ✅ DATAGRID COLUMNS
  const columns = [
    { field: 'name', headerName: 'Name', flex: 1.2 },
    { field: 'department', headerName: 'Department', flex: 1 },
    { field: 'designation', headerName: 'Designation', flex: 1 },
    { field: 'dateOfBirth', headerName: 'DOB', flex: 0.9 },
    { field: 'joiningDate', headerName: 'Joining Date', flex: 1 },
    { field: 'email', headerName: 'Email', flex: 1.5 },
    { field: 'phone', headerName: 'Phone', flex: 1 },
    { field: 'gender', headerName: 'Gender', flex: 0.8 },
    { field: 'ctc', headerName: 'CTC (₹)', flex: 1 },
    { field: 'manager', headerName: 'Manager', flex: 1 },
  ];

  // ✅ DATAGRID ROWS
  const rows = filteredEmployees.map((emp, index) => ({
    id: emp._id || index,
  name: emp
  ? `${emp.firstName} ${emp.lastName}`
  : '-'
,
    department: emp.department?.name || '-',
    designation: emp.designation?.name || '-',
    dateOfBirth: formatDate(emp.dateOfBirth),
    joiningDate: formatDate(emp.joiningDate),
    email: emp.email || '-',
    phone: emp.phone || '-',
    gender: emp.gender || '-',
    ctc: emp.compensationDetails?.ctcYearly
      ? emp.compensationDetails.ctcYearly.toLocaleString()
      : '-',
    manager: emp.manager?.name || '-',
  }));

  // ✅ EXPORT TO EXCEL
  const handleExportExcel = () => {
    const excelData = filteredEmployees.map((emp) => ({
      Name: emp.name || '-',
      Department: emp.department?.name || '-',
      Designation: emp.designation?.name || '-',
      DOB: formatDate(emp.dateOfBirth),
      'Joining Date': formatDate(emp.joiningDate),
      Email: emp.email || '-',
      Phone: emp.phone || '-',
      Gender: emp.gender || '-',
      Manager: emp.manager?.name || '-',
      'CTC (Yearly)': emp.compensationDetails?.ctcYearly || 0,
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Employee Report');
    XLSX.writeFile(workbook, 'Employee_Report.xlsx');
  };

  return (
    <CommonPageLayout title={ " Employee Reports " }>
      {/* <Typography variant="h4" sx={{ mb: 2, fontWeight: 600, mt: -3 }}>
        Employee
      </Typography> */}

      {/* ✅ SEARCH & EXPORT */}
      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <TextField
          size="small"
          placeholder="Search by Name, Email, Phone"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ width: 300 }}
        />

        <Button
          variant="contained"
          color="success"
          startIcon={<FileDownloadIcon />}
          onClick={handleExportExcel}
        >
          Export Excel
        </Button>
      </Stack>

      {/* ✅ DATAGRID */}
      <Box
        sx={{
          height: 520,
          backgroundColor: '#fff',
          borderRadius: 3,
          boxShadow: '0 6px 20px rgba(0,0,0,0.08)',
          p: 2,
        }}
      >
        <DataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          pageSize={10}
          rowsPerPageOptions={[10, 25, 50]}
          disableRowSelectionOnClick
          sx={{
            border: 'none',
            '& .MuiDataGrid-columnHeaders': {
              backgroundColor: '#f5f7fa',
              fontWeight: 'bold',
            },
            '& .MuiDataGrid-row:hover': {
              backgroundColor: '#f6faff',
            },
          }}
        />
      </Box>
    </CommonPageLayout>
  );
}

export default EmployeeReport;
