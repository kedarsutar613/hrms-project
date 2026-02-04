import React, { useMemo, useState, useEffect, use} from 'react';
import {
  Box,
  Button,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Typography
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ConfirmDialog from '../../Components/Common/ConfirmDialog';
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import { CompanyService } from '../../API/SuperAdmin/Company.Service';

// ---------------- INFO ROW ----------------

const InfoRow = ({ label, value }) => (
  <TableRow>
    <TableCell sx={{ fontWeight: 600, width: '30%' }}>{label}</TableCell>
    <TableCell>{value || '-'}</TableCell>
  </TableRow>
);


// ---------------- MAIN COMPONENT ----------------

const CompanyList = ({
  companies = [],
  isLoading = false,
  onAddNew,
  onEdit,
  onDelete,
  onToggleStatus
}) => {

  const [selectedCompany, setSelectedCompany] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);


  // Map Mongo _id correctly
  const rows = useMemo(() =>
    companies.map((row) => ({
      id: row._id,
      ...row
    })),
    [companies]
  );


  // ---------------- COLUMNS ----------------

  const columns = [

    {
      field: 'name',
      headerName: 'Company Name',
      flex: 1,
      minWidth: 180
    },

    {
      field: 'email',
      headerName: 'Email',
      flex: 1,
      minWidth: 200
    },

    {
      field: 'phone',
      headerName: 'Phone',
      flex: 0.7,
      minWidth: 140,
      valueGetter: (value, row) =>
        row?.countryCodePhoneNo || row?.phone || '-'
    },

    {
      field: 'plan',
      headerName: 'Plan',
      flex: 0.7,
      minWidth: 140,
      renderCell: (params) =>
        params.row?.plan?.planName || '-'
    },

    // ---------------- STATUS COLUMN ----------------

    {
      field: 'isActive',
      headerName: 'Status',
      width: 130,
      renderCell: (params) => (
        <Typography
          fontWeight={600}
          color={params.row.isActive ? 'green' : 'red'}
        >
          {params.row.isActive ? 'Active' : 'Disabled'}
        </Typography>
      )
    },

    // ---------------- ACTIONS ----------------

    {
      field: 'actions',
      headerName: 'Actions',
      sortable: false,
      filterable: false,
      width: 260,

      renderCell: (params) => (
        <Box display="flex" gap={1}>

          {/* VIEW */}
          <IconButton
            onClick={() => {
              setSelectedCompany(params.row);
              setOpenDialog(true);
            }}
            color="info"
            size="small"
            sx={{ border: '1px solid', borderRadius: '10px' }}
          >
            <VisibilityIcon fontSize="small" />
          </IconButton>

          {/* EDIT */}
          <IconButton
            onClick={() => onEdit?.(params.row)}
            color="primary"
            size="small"
            sx={{ border: '1px solid', borderRadius: '10px' }}
          >
            <EditIcon fontSize="small" />
          </IconButton>

          {/* DISABLE / ENABLE */}
          <Button
            size="small"
            variant="outlined"
            color={params.row.isActive ? 'error' : 'success'}
            onClick={() => {
  console.log("Company ID Sent:", params.row._id);
  onToggleStatus?.(params.row._id);
}}

          >
            {params.row.isActive ? 'Disable' : 'Enable'}
          </Button>

          {/* DELETE */}
          <IconButton
            onClick={() => setDeleteId(params.row._id)}
            color="error"
            size="small"
            sx={{ border: '1px solid', borderRadius: '10px' }}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>

        </Box>
      )
    }

  ];

  useEffect(() => {
    const companyService = new CompanyService();
    const fetchCompanies = async () => {
      try {
        const response = await companyService.getCompanies();
        console.log("Response Data:", response.data);

        console.log("Fetched Companies:", response.data);
      } catch (error) {
        console.error("Error fetching companies:", error);
      }
    };
    fetchCompanies();
  }, []);


  // ---------------- UI ----------------

  return (

    <Box p={3}>

      {/* HEADER */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h5" fontWeight={600}>
          Companies
        </Typography>

        <Button variant="contained" onClick={onAddNew}>
          Add Company
        </Button>
      </Box>


      {/* TABLE */}

      <Box sx={{ height: 520, width: '100%' }}>
        <DataGrid
          rows={rows}
          columns={columns}
          loading={isLoading}
          disableRowSelectionOnClick
          pageSizeOptions={[10]}
          getRowClassName={(params) =>
            params.row.isActive === false ? 'disabled-row' : ''
          }
        />
      </Box>


      {/* VIEW DIALOG */}

      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        fullWidth
        maxWidth="md"
      >

        <DialogTitle
          sx={{ display: "flex", justifyContent: "space-between" }}
        >
          Company Details

          <IconButton onClick={() => setOpenDialog(false)}>
            ✖
          </IconButton>
        </DialogTitle>


        <DialogContent dividers>

          {selectedCompany && (

            <Table size="small">

              <TableBody>

                <InfoRow label="Company Name" value={selectedCompany.name} />
                <InfoRow label="Email" value={selectedCompany.email} />
                <InfoRow label="Phone" value={selectedCompany.countryCodePhoneNo} />
                <InfoRow label="Authorized Person" value={selectedCompany.authorizedPersonName} />
                <InfoRow label="Plan" value={selectedCompany?.plan?.planName} />
                <InfoRow label="Status" value={selectedCompany.isActive ? 'Active' : 'Disabled'} />
       
                <InfoRow label="Authorized Person Area Location" value={selectedCompany.authPersonAreaLocation} />
                <InfoRow label="Address" value={selectedCompany.authPersonCountryCodePhone} />
                <InfoRow label="Pincode" value={selectedCompany.authPersonPincode} />
              <InfoRow label="State" value={selectedCompany.authPersonState} />
                <InfoRow label="CIN" value={selectedCompany.cin} />
                <InfoRow label="Code" value={selectedCompany.code} />
                <InfoRow label="Phone Number" value={selectedCompany.countryCodePhoneNo} />
                <InfoRow label="Designation" value={selectedCompany.designation} />
                <InfoRow label="Leave Setup Type" value={selectedCompany.leaveSetupType} />
                <InfoRow label="GSTIN" value={selectedCompany.gstin} />
                <InfoRow label="PAN" value={selectedCompany.pan} />
                <InfoRow label="TAN" value={selectedCompany.tan} />
                <InfoRow label="Type of Deductor" value={selectedCompany.typeOfDeductor} />
                <InfoRow label="TDS Circle" value={selectedCompany.tdsCircle} />
         
              </TableBody>

            </Table>

          )}

        </DialogContent>


        <DialogActions>
          <Button onClick={() => setOpenDialog(false)} variant="contained">
            Close
          </Button>
        </DialogActions>

      </Dialog>


      {/* DELETE CONFIRM */}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Company"
        message="Are you sure you want to delete this company?"
        confirmText="Delete"
        cancelText="Cancel"

        onConfirm={() => {
          onDelete?.(deleteId);
          setDeleteId(null);
        }}

        onCancel={() => setDeleteId(null)}
        type="delete"
      />

    </Box>
  );
};

export default CompanyList;
