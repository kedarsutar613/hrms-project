import React, { useState, useEffect } from 'react';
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
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CloseIcon from '@mui/icons-material/Close';
import RefreshIcon from '@mui/icons-material/Refresh';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { DocumentVerificationService } from '../../API/HR Services/DocumnetVerification.service';
import { EmployeService } from '../../API/HR Services/Employee.service';
import { DocumentmasterService } from '../../API/HR Services/Document.service';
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
  const service = new DocumentVerificationService();
  const employeService = new EmployeService();
  const documentService = new DocumentmasterService();
  const [documents, setDocuments] = useState([]);
  const [employeeDocuments, setEmployeeDocuments] = useState(initialDocuments);
  const [documentMasters, setDocumentMasters] = useState([]);

  const [employeeId, setEmployeeId] = useState('');
  const [selectedDocType, setSelectedDocType] = useState('');
  const [file, setFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [view, setView] = useState('form');
  const [rows, setRows] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [employees, setEmployees] = useState([]);

  // Fetch employee list on mount
  useEffect(() => {
    (async () => {
      try {
        const list = await employeService.getEmploye();
        setEmployees(Array.isArray(list) ? list : list?.data || []);
      } catch {
        setEmployees([]);
      }
    })();
  }, []);

  // Fetch documents by employee ID
  const fetchDocuments = async (idOverride) => {
    const id = idOverride || employeeId;
    if (!id) return toast.error('Please select Employee');
    try {
      const payload = await service.getDocumentsByEmployeeId(id);
      if (payload && payload.employeeId) {
        setDocuments({ ...initialDocuments, ...payload });
        toast.success('Documents loaded');
      } else {
        setDocuments(initialDocuments);
      }
    } catch (err) {
      setDocuments(initialDocuments);
      toast.error(err?.response?.data?.message || 'Failed to fetch documents');
    }
  };

  const buildFormData = () => {
    const fd = new FormData();
    fd.append('employeeId', employeeId);
    if (file && selectedDocType) fd.append(selectedDocType, file);
    return fd;
  };

  // Submit handler
  const handleSubmitDocs = async (e) => {
    e.preventDefault();
    if (!employeeId) return toast.error('Please select Employee');
    if (!selectedDocType) return toast.error('Please select Document Type');
    if (!file) return toast.error('Please upload a file');

    try {
      setIsSubmitting(true);
      const fd = buildFormData();

      // Check if already exists → update, else add
      let existing = null;
      try {
        existing = await service.getDocumentsByEmployeeId(employeeId);
      } catch {}
      if (existing && existing.employeeId) {
        await service.updateDocuments(employeeId, fd);
        toast.success('Document updated successfully');
      } else {
        await service.addDocuments(fd);
        toast.success('Document uploaded successfully');
      }

      setFile(null);
      setSelectedDocType('');
      await fetchDocuments(employeeId);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Upload failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fetchDocumentsmaster = async () => {
    try {
      const response = await documentService.getDocumentmaster();

      const data = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
          ? response
          : [];

      setDocumentMasters(data); // FIXED
    } catch (error) {
      console.error('Fetch Error:', error);
      toast.error('Failed to fetch documents');
    }
  };

  // List View Data Fetch
  const fetchAllDocuments = async () => {
    try {
      setRows([]);
      const employees = await employeService.getEmploye();
      const list = await Promise.all(
        employees.map(async (emp) => {
          try {
            const doc = await service.getDocumentsByEmployeeId(
              emp._id || emp.id
            );
            if (doc && doc.employeeId) {
              return {
                _id: doc._id,
                employeeId: doc.employeeId,
                name: emp.name || emp.fullName || '',

                code: emp.code || '',
                aadhaarCard: doc.aadhaarCard,
                panCard: doc.panCard,
                createdAt: doc.createdAt,
              };
            }
            return null;
          } catch {
            return null;
          }
        })
      );
      setRows(list.filter(Boolean));
    } catch {
      toast.error('Failed to load document list');
    }
  };

  const handleEditRow = async (row) => {
    const doc = await service.getDocumentsByEmployeeId(row.employeeId);
    if (doc && doc.employeeId) {
      setDocuments({ ...initialDocuments, ...doc });
      setEmployeeId(String(row.employeeId));
      setView('form');
      toast.info('Loaded documents for editing');
    }
  };

  const handleDeleteRow = async (row) => {
    try {
      const employeeId = row.employeeId;
      const documentTypeId = row.documentTypeId; // ✅ already ID
      console.log(
        'Deleting doc for emp:',
        employeeId,
        'doc type:',
        documentTypeId
      );
      if (!employeeId || !documentTypeId) {
        toast.error('Invalid document data');
        return;
      }

      await service.deleteDocuments(employeeId, documentTypeId);

      toast.success('Document deleted successfully');
      fetchAllDocuments();
    } catch (error) {
      console.error('Delete failed:', error);
      toast.error(error?.response?.data?.message || 'Delete failed');
    }
  };

  const handleViewRow = async (row) => {
    try {
      const payload = await service.getDocumentsByEmployeeId(row.employeeId);

      console.log('View Payload:', payload);

      if (payload && payload.employeeId) {
        setSelectedDoc({
          employeeName: row.name,
          employeeCode: row.code,
          documents: payload.documents || [], // ✅ array
        });
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load document details');
    }
  };

  useEffect(() => {
    fetchDocumentsmaster();
  }, []);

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
            <Button variant="contained" onClick={fetchAllDocuments}>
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
              {rows.map((r) => (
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
                        border: '1px solid ',
                        padding: '4px',
                        borderRadius: '8px',
                      }}
                    >
                      <VisibilityIcon />
                    </IconButton>

                    <IconButton
                      onClick={() => handleEditRow(r)}
                      color="primary"
                      sx={{
                        border: '1px solid ',
                        padding: '4px',
                        borderRadius: '8px',
                      }}
                    >
                      <EditIcon />
                    </IconButton>

                    <IconButton
                      onClick={() => handleDeleteRow(r)}
                      color="error"
                      sx={{
                        border: '1px solid ',
                        padding: '4px',
                        borderRadius: '8px',
                      }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    No documents found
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
                  {/* Employee Info */}
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>Employee</TableCell>
                    <TableCell>
                      {selectedDoc.employeeName} ({selectedDoc.employeeCode})
                    </TableCell>
                  </TableRow>

                  {/* Documents List */}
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

  // Form View
  return (
    <Box p={3} sx={{ maxWidth: 1200, mx: 'auto', mt: -3, mr: -4, ml: -4 }}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h4" fontWeight="bold">
          Upload Employee Document
        </Typography>
        <Button
          variant="outlined"
          onClick={() => {
            setView('list');
            fetchAllDocuments();
          }}
        >
          View All List
        </Button>
      </Box>

      <Paper
        elevation={0}
        sx={{ p: 3, border: '1px solid #eee', borderRadius: 1 }}
      >
        <form onSubmit={handleSubmitDocs}>
          {/* Employee Dropdown */}
          <Grid container spacing={3} mb={2}>
            <Grid item>
              <label style={{ marginBottom: 8, display: 'block' }}>
                Employee
              </label>
              <TextField
                select
                value={employeeId}
                onChange={(e) => {
                  const val = e.target.value;
                  setEmployeeId(val);
                  fetchDocuments(val);
                }}
                sx={{ width: 330 }}
              >
                {employees.map((emp) => (
                  <MenuItem key={emp._id || emp.id} value={emp._id || emp.id}>
                    {emp.name} ({emp.code})
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>

          {/* Document Type Dropdown */}
          <Grid container spacing={3} mb={2}>
            <Grid item>
              <label style={{ marginBottom: 8, display: 'block' }}>
                Document Type
              </label>
              <TextField
                select
                value={selectedDocType}
                onChange={(e) => setSelectedDocType(e.target.value)}
                sx={{ width: 330 }}
              >
                {documentMasters.map((docm) => (
                  <MenuItem
                    key={docm.value || docm._id}
                    value={docm.value || docm._id}
                  >
                    {docm.title || docm.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>

          {/* File Upload */}
          {selectedDocType && (
            <Grid container spacing={3} mb={3}>
              <Grid item>
                <label style={{ marginBottom: 8, display: 'block' }}>
                  Upload{' '}
                  {
                    documentOptions.find((d) => d.value === selectedDocType)
                      ?.label
                  }
                </label>
                <input
                  type="file"
                  onChange={(e) => setFile(e.target.files[0])}
                  accept=".pdf,.jpg,.jpeg,.png"
                />
                {file && <Typography mt={1}>{file.name}</Typography>}
              </Grid>
            </Grid>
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
            <Button
              variant="outlined"
              onClick={() => setView('list')}
              sx={{ minWidth: 120 }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={isSubmitting}
              sx={{ minWidth: 120 }}
            >
              {isSubmitting ? 'Uploading...' : 'Submit'}
            </Button>
          </Box>
        </form>
      </Paper>

      <ToastContainer position="top-right" autoClose={3000} />
    </Box>
  );
}
