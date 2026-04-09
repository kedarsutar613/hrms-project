import React, { useState } from 'react';
import {
  Box,
  Grid,
  Button,
  Typography,
  Paper,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  MenuItem,
  CircularProgress,
  Card,
  CardContent,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CloseIcon from '@mui/icons-material/Close';
import RefreshIcon from '@mui/icons-material/Refresh';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useDocumentVerification } from '../../hooks/HR/useDocumentVerification';
import CommonPageLayout from "../HR/CommonPageLayout";
const initialDocuments = {
  aadhaarCard: null,
  marksheet10th: null,
  marksheet12thOrDiploma: null,
  degreeCertificate: null,
  experienceLetter: null,
  resume: null,
  offerLetter: null,
  agreement: null,
  passbook: null,
  panCard: null,
  previousSalarySlip: null,
  taxDeclaration: null,
};

const documentOptions = [
  { label: 'Aadhaar Card', value: 'aadhaarCard' },
  { label: '10th Marksheet', value: 'marksheet10th' },
  { label: '12th/Diploma', value: 'marksheet12thOrDiploma' },
  { label: 'Degree Certificate', value: 'degreeCertificate' },
  { label: 'Experience Letter', value: 'experienceLetter' },
  { label: 'Resume', value: 'resume' },
  { label: 'Offer Letter', value: 'offerLetter' },
  { label: 'Agreement', value: 'agreement' },
  { label: 'Passbook', value: 'passbook' },
  { label: 'PAN Card', value: 'panCard' },
  { label: 'Previous Employer Salary Slip', value: 'previousSalarySlip' },
  { label: 'Tax Declaration', value: 'taxDeclaration' },
];

export default function DocumentVerification() {
  const {
    useEmployees,
    useDocumentMasters,
    useDocumentsByEmployee,
    useAllDocuments,
    useUploadDocuments,
    useDeleteDocument,
  } = useDocumentVerification();

  const [employeeId, setEmployeeId] = useState('');
  const [uploadFiles, setUploadFiles] = useState({});
  const [view, setView] = useState('form');
  const [selectedDoc, setSelectedDoc] = useState(null);

  // Queries
  const { data: employees = [], isLoading: employeesLoading } = useEmployees();
  const { data: documentMasters = [] } = useDocumentMasters();
  const { data: employeeDocuments } = useDocumentsByEmployee(employeeId);
  const { data: allDocumentsData = [] } = useAllDocuments(view === 'list');

  // Mutations
  const uploadMutation = useUploadDocuments();
  const deleteMutation = useDeleteDocument();

  // Handle file selection for each document type
  const handleFileChange = (docKey, file) => {
    setUploadFiles((prev) => ({
      ...prev,
      [docKey]: file,
    }));
  };

  // Handle submit all documents
  const handleSubmitAllDocs = async (e) => {
    e.preventDefault();
    
    if (!employeeId) {
      toast.error('Please select Employee');
      return;
    }

    const hasFiles = Object.values(uploadFiles).some((file) => file !== null);
    if (!hasFiles) {
      toast.error('Please upload at least one document');
      return;
    }

    try {
      await uploadMutation.mutateAsync({
        employeeId,
        files: uploadFiles,
      });
      toast.success('All documents uploaded successfully');
      setUploadFiles({});
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Upload failed');
    }
  };

  // Handle delete
const handleDeleteRow = async ({ employeeId, documentTypeId }) => {

  if (!employeeId || !documentTypeId) {
    toast.error("Invalid document selected");
    return;
  }

  try {
    await deleteMutation.mutateAsync({
      employeeId,
      documentTypeId,
    });

    toast.success('Document deleted successfully');
    setSelectedDoc(null);

  } catch (error) {
    toast.error(error?.response?.data?.message || 'Delete failed');
  }
};


  // Handle view
  const handleViewRow = async (row) => {
    try {
      setSelectedDoc({
        employeeId: row.employeeId,
        employeeName: row.name,
        employeeCode: row.code,
        documents: row.documents || [],
      });
    } catch (err) {
      toast.error('Failed to load document details');
    }
  };

  // Handle edit - load employee for editing
  const handleEditRow = async (row) => {
    setEmployeeId(String(row.employeeId));
    setView('form');
    toast.info('Loaded documents for editing');
  };


  // List View
  if (view === 'list') {
    return (
      <Box p={3}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={2}
        >
          <Typography variant="h5">Uploaded Documents</Typography>
          <Box display="flex" gap={1}>
            <Button variant="outlined" onClick={() => setView('form')}>
              Add New Document
            </Button>
            <Button 
              variant="contained" 
              onClick={() => window.location.reload()}
            >
              <RefreshIcon />
            </Button>
          </Box>
        </Box>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#f9f9f9' }}>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>
                  Employee
                </TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>
                  Created
                </TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {allDocumentsData && allDocumentsData.length > 0 ? (
                allDocumentsData.map((r) => (
                  <TableRow key={r._id}>
                    <TableCell>
                      {r.name} {r.code ? `(${r.code})` : ''}
                    </TableCell>
                    <TableCell>
                      {r.createdAt ? String(r.createdAt).split('T')[0] : '-'}
                    </TableCell>
                    <TableCell>
                      <IconButton
                        onClick={() => handleViewRow(r)}
                        color="info"
                        sx={{
                          border: '1px solid',
                          padding: '4px',
                          borderRadius: '8px',
                        }}
                        title="View"
                      >
                        <VisibilityIcon />
                      </IconButton>
                      <IconButton
                        onClick={() => handleEditRow(r)}
                        color="primary"
                        sx={{
                          border: '1px solid',
                          padding: '4px',
                          borderRadius: '8px',
                        }}
                        title="Edit"
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        color="error"
                        sx={{
                          border: '1px solid',
                          padding: '4px',
                          borderRadius: '8px',
                        }}
                        onClick={() => handleDeleteRow(r)}
                        disabled={deleteMutation.isPending}
                        title="Delete"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3} align="center" sx={{ py: 4 }}>
                    <Typography color="textSecondary">
                      No documents found
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* View Document Modal */}
        <Dialog
          open={!!selectedDoc}
          onClose={() => setSelectedDoc(null)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            <Box
              display="flex"
              alignItems="center"
              justifyContent="space-between"
            >
              <span>Document Details</span>
              <IconButton onClick={() => setSelectedDoc(null)} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent>
            {selectedDoc && (
              <Table size="small">
                <TableBody>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>Employee</TableCell>
                    <TableCell>
                      {selectedDoc.employeeName} ({selectedDoc.employeeCode})
                    </TableCell>
                  </TableRow>
                  {selectedDoc.documents.length > 0 ? (
                    selectedDoc.documents.map((doc, index) => (
                      <TableRow key={index}>
                        <TableCell sx={{ fontWeight: 600 }}>
                          {doc.documentTypeId?.title || 'Document'}
                        </TableCell>
                        <TableCell>
                          <a
                            href={`https://backend.revo.co.in/${doc.filePath.replace(
                              /^public[\\/]+/,
                              ''
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            View Document
                          </a>
                          <Typography variant="caption" display="block">
                            {doc.originalName}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={2} align="center">
                        No documents uploaded
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </DialogContent>
        </Dialog>

        <ToastContainer position="top-right" autoClose={3000} />
      </Box>
    );
  }

  // Form View - Show all documents at once in flex layout
  return (
  <CommonPageLayout title={" Upload Employee Documents"} >
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        {/* <Typography variant="h4" fontWeight="bold">
          Upload Employee Documents
        </Typography> */}
        <Button
          variant="outlined"
          onClick={() => setView('list')} 
          sx={{ ml: 'auto' ,mt: -13}}
        >
          View All List
        </Button>
      </Box>

      <Paper elevation={0} sx={{ p: 3, border: '1px solid #eee', borderRadius: 1 }}>
        <form onSubmit={handleSubmitAllDocs}>
          {/* Employee Selection */}
          <Box mb={3}>
            <Typography variant="subtitle1" fontWeight="bold" mb={1}>
              Select Employee
            </Typography>
            <TextField
              select
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              sx={{ width: 330 }}
              disabled={employeesLoading}
            >
              <MenuItem value="">Choose an employee</MenuItem>
              {employees.map((emp) => (
                <MenuItem key={emp._id || emp.id} value={emp._id || emp.id}>
                  {emp.firstName} {emp.lastName} ({emp.code})
                </MenuItem>
              ))}
            </TextField>
          </Box>

          {/* Documents Grid - Show all when employee selected */}
          {employeeId && (
            <>
              <Typography variant="subtitle1" fontWeight="bold" mb={2}>
                Upload Documents
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 2,
                  mb: 3,
                }}
              >
                {documentMasters.map((docMaster) => {
                  const docKey = docMaster.value || docMaster._id;
                  const selectedFile = uploadFiles[docKey];
                  const docLabel =
                    documentOptions.find((d) => d.value === docKey)?.label ||
                    docMaster.title ||
                    docMaster.name;

                  return (
                    <Card
                      key={docKey}
                      sx={{
                        flex: '0 1 calc(25% - 8px)',
                        minWidth: 250,
                        border: selectedFile ? '2px solid #4caf50' : '1px solid #e0e0e0',
                        transition: 'all 0.3s',
                        cursor: 'pointer',
                        '&:hover': {
                          boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                        },
                      }}
                    >
                      <CardContent sx={{ pb: 2 }}>
                        <Typography
                          variant="subtitle2"
                          fontWeight="600"
                          mb={1.5}
                          sx={{
                            color: selectedFile ? '#4caf50' : '#333',
                          }}
                        >
                          {docLabel}
                        </Typography>

                        <Box
                          sx={{
                            // border: '2px dashed #bdbdbd',
                            borderRadius: 1,
                            p: 2,
                            textAlign: 'center',
                            // backgroundColor: selectedFile ? '#f0f7f0' : '#fafafa',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            // '&:hover': {
                            //   borderColor: '#1976d2',
                            //   backgroundColor: '#f5f5f5',
                            // },
                          }}
                          component="label"
                        >
                          <input
                            type="file"
                            hidden
                            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                            onChange={(e) =>
                              handleFileChange(docKey, e.target.files?.[0])
                            }
                          />
                          <Box>
                            <CloudUploadIcon
                              sx={{
                                fontSize: 28,
                                color: selectedFile ? '#4caf50' : '#bdbdbd',
                                mb: 1,
                              }}
                            />
                            <Typography
                              variant="caption"
                              sx={{
                                color: selectedFile ? '#4caf50' : '#666',
                                display: 'block',
                              }}
                            >
                              {selectedFile
                                ? selectedFile.name
                                : 'Click to upload'}
                            </Typography>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  );
                })}
              </Box>
            </>
          )}

          {!employeeId && (
            <Box
              sx={{
                p: 3,
                backgroundColor: '#f5f5f5',
                borderRadius: 1,
                textAlign: 'center',
                mb: 3,
              }}
            >
              <Typography variant="body2" color="textSecondary">
                Select an employee to start uploading documents
              </Typography>
            </Box>
          )}

          {/* Buttons */}
          <Box
            display="flex"
            justifyContent="flex-end"
            gap={2}
            mt={3}
            borderTop="1px solid #e0e0e0"
            pt={3}
          >
            <Button variant="outlined" sx={{ minWidth: 120 }}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={uploadMutation.isPending || !employeeId}
              sx={{ minWidth: 120 }}
            >
              {uploadMutation.isPending ? (
                <>
                  <CircularProgress size={16} sx={{ mr: 1 }} />
                  Uploading...
                </>
              ) : (
                'Upload All'
              )}
            </Button>
          </Box>
        </form>
      </Paper>

      <ToastContainer position="top-right" autoClose={3000} />
    </CommonPageLayout>
  );
}
