import React, { useMemo, useState } from 'react';
import {
  Box,
  Button,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Typography,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ConfirmDialog from '../../Components/Common/ConfirmDialog';

const IMAGE_BASE_URL = 'https://backend.revo.co.in/';

const InfoRow = ({ label, value }) => (
  <TableRow>
    <TableCell sx={{ fontWeight: 600, width: '30%' }}>{label}</TableCell>
    <TableCell>{value || '-'}</TableCell>
  </TableRow>
);

const CompanyList = ({
  companies = [],
  isLoading = false,
  onAddNew,
  onEdit,
  onDelete,
}) => {
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const rows = useMemo(
    () => companies.map((row) => ({ id: row.company_id || row._id, ...row })),
    [companies]
  );

  return (
    <Box p={3}>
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

      <Box sx={{ height: 520, width: '100%' }}>
        <DataGrid
          rows={rows}
          loading={isLoading}
          disableRowSelectionOnClick
          columns={[
            { field: 'name', headerName: 'Company Name', flex: 1, minWidth: 180 },
            { field: 'email', headerName: 'Email', flex: 1, minWidth: 200 },
            {
              field: 'countryCodePhoneNo',
              headerName: 'Phone',
              flex: 0.7,
              minWidth: 140,
              valueGetter: (params) => {
                const row = params?.row || {};
                return row.countryCodePhoneNo || row.phone || '';
              },
            },
            {
              field: 'plan',
              headerName: 'Plan',
              flex: 0.7,
              minWidth: 140,
              renderCell: (params) => params.row?.plan?.planName || '-',
            },
            {
              field: 'actions',
              headerName: 'Actions',
              sortable: false,
              filterable: false,
              width: 180,
              renderCell: (params) => (
                <Box display="flex" gap={1}>
                  <IconButton
                    onClick={() => setSelectedCompany(params.row)}
                    color="info"
                    size="small"
                    sx={{ border: '1px solid', borderRadius: '10px' }}
                  >
                    <VisibilityIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    onClick={() => onEdit?.(params.row)}
                    color="primary"
                    size="small"
                    sx={{ border: '1px solid', borderRadius: '10px' }}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    onClick={() => setDeleteId(params.row._id)}
                    color="error"
                    size="small"
                    sx={{ border: '1px solid', borderRadius: '10px' }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>
              ),
            },
          ]}
          pageSize={10}
        />
      </Box>

      {/* View dialog */}
      {selectedCompany && (
        <TableContainer sx={{ mt: 3 }}>
          <Table size="small">
            <TableBody>
              <InfoRow label="Company Code" value={selectedCompany.code} />
              <InfoRow label="Company Name" value={selectedCompany.name} />
              <InfoRow label="CIN" value={selectedCompany.cin} />
              <InfoRow label="PAN" value={selectedCompany.pan} />
              <InfoRow label="TAN" value={selectedCompany.tan} />
              <InfoRow label="Email" value={selectedCompany.email} />
              <InfoRow
                label="Phone"
                value={
                  selectedCompany.countryCodePhoneNo ||
                  selectedCompany.phone ||
                  '-'
                }
              />
              <InfoRow label="Website" value={selectedCompany.website} />
              <InfoRow
                label="Address"
                value={`${selectedCompany.flat || ''} ${
                  selectedCompany.premiseOrBuilding || ''
                }, ${selectedCompany.roadStreetLane || ''}, ${
                  selectedCompany.areaLocation || ''
                }, ${selectedCompany.townCityDistrict || ''}, ${
                  selectedCompany.state || ''
                } - ${selectedCompany.pincode || ''}`}
              />
              <InfoRow
                label="Registration"
                value={`${selectedCompany.registrationNo || '-'} (${
                  selectedCompany.registrationYear || 'NA'
                })`}
              />
              <InfoRow
                label="Plan"
                value={
                  selectedCompany.plan?.planName ||
                  selectedCompany.plan ||
                  '-'
                }
              />
              <InfoRow label="PF Number" value={selectedCompany.pfNumber} />
              <InfoRow label="ESIC Number" value={selectedCompany.esicNumber} />
              <InfoRow
                label="Authorized Person"
                value={selectedCompany.authorizedPersonName}
              />
              <InfoRow
                label="Authorized Phone"
                value={selectedCompany.authPersonCountryCodePhone}
              />
              <InfoRow
                label="Authorized Email"
                value={selectedCompany.authPersonEmail}
              />
              <InfoRow
                label="Principal Employer"
                value={selectedCompany.principleEmployerName}
              />
              <InfoRow
                label="Principal Employer Address"
                value={selectedCompany.principleEmployerAddress}
              />
              <InfoRow
                label="Logo"
                value={
                  selectedCompany.logo ? (
                    <a
                      href={`${IMAGE_BASE_URL}${selectedCompany.logo.replace(
                        'public/',
                        ''
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <img
                        src={`${IMAGE_BASE_URL}${selectedCompany.logo.replace(
                          'public/',
                          ''
                        )}`}
                        alt="Company logo"
                        style={{
                          maxWidth: 120,
                          borderRadius: 8,
                          display: 'block',
                        }}
                      />
                    </a>
                  ) : (
                    '-'
                  )
                }
              />
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Delete confirmation using common ConfirmDialog */}
      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Company"
        message="Are you sure you want to delete this company? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={() => {
          if (deleteId) {
            onDelete?.(deleteId);
          }
          setDeleteId(null);
        }}
        onCancel={() => setDeleteId(null)}
        type="delete"
      />
    </Box>
  );
};

export default CompanyList;
