import React, { useState, useEffect } from "react";
import { Box, Grid, Button, Typography, Paper, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Dialog, DialogTitle, DialogContent, IconButton, MenuItem } from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CloseIcon from "@mui/icons-material/Close";
import RefreshIcon from "@mui/icons-material/Refresh";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { DocumentVerificationService } from "../../API/HR Services/DocumnetVerification.service";
import { EmployeService } from "../../API/HR Services/Employee.service";

const initialDocuments = {
  // Use keys that match backend field names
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

export default function DocumentVerifiction() {
  const service = new DocumentVerificationService();
  const employeService = new EmployeService();
  const [documents, setDocuments] = useState(initialDocuments);
  const [employeeId, setEmployeeId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [view, setView] = useState("form"); // 'form' | 'list'
  const [rows, setRows] = useState([]); // list data for table
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [resetKey, setResetKey] = useState(0);

  const handleFileChange = (name, file) => {
    setDocuments((prev) => ({ ...prev, [name]: file || null }));
  };

  const renderFileInput = (label, name, accept = "*") => (
    <Grid item>
      <label htmlFor={name} style={{ marginBottom: "8px", display: "block" }}>
        {label}
      </label>
      <Button variant="contained" component="label" sx={{ width: "330px", height: "56px" }}>
        Choose File
        <input
          id={name}
          name={name}
          type="file"
          hidden
          key={`${name}-${resetKey}`}
          accept={accept}
          onChange={(e) => handleFileChange(name, e.target.files && e.target.files[0])}
        />
      </Button>
      {documents[name] instanceof File ? (
        <Typography variant="body2" mt={1}>
          {documents[name].name}
        </Typography>
      ) : typeof documents[name] === "string" && documents[name] ? (
        <Typography variant="body2" mt={1}>
          {documents[name].split(/[/\\]/).pop()}
        </Typography>
      ) : null}
    </Grid>
  );

  const buildFormData = (includeAll = false) => {
    const fd = new FormData();
    fd.append("employeeId", employeeId);
    Object.keys(initialDocuments).forEach((key) => {
      const value = documents[key];
      if (includeAll) {
        if (value instanceof File) {
          fd.append(key, value);
        }
      } else {
        // For update: only send changed File objects
        if (value instanceof File) {
          fd.append(key, value);
        }
      }
    });
    return fd;
  };

  const fetchDocuments = async (idOverride) => {
    const id = idOverride || employeeId;
    if (!id) {
      toast.error("Please enter Employee ID");
      return;
    }
    try {
      const payload = await service.getDocumentsByEmployeeId(id);
      if (payload && payload.employeeId) {
        const next = { ...initialDocuments };
        Object.keys(next).forEach((k) => {
          next[k] = payload[k] || null;
        });
        setDocuments(next);
       
        toast.success("Documents loaded");
      } else {
        setDocuments(initialDocuments);
       
        // toast.info("No documents found for this employee");
      }
    } catch (err) {
      const status = err?.response?.status;
      if (status === 404) {
        setDocuments(initialDocuments);
        // toast.info("No documents found for this employee");
      } else {
        setDocuments(initialDocuments);
        toast.error(err?.response?.data?.message || "Failed to fetch documents");
      }
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const list = await employeService.getEmploye();
        setEmployees(Array.isArray(list) ? list : (list?.data || []));
      } catch {
        setEmployees([]);
      }
    })();
  }, []);

  const handleCreate = async () => {
    if (!employeeId) {
      toast.error("Please enter Employee ID");
      return;
    }
    // Ensure all required files are selected on create (schema requires all)
    const missing = Object.keys(initialDocuments).filter((k) => !(documents[k] instanceof File));
    if (missing.length > 0) {
      toast.error("Please select all required documents before saving");
      return;
    }
    try {
      setIsSubmitting(true);
      const fd = buildFormData(true);
      await service.addDocuments(fd);
      toast.success("Documents uploaded successfully");
     
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to upload documents");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async () => {
    if (!employeeId) {
      toast.error("Please enter Employee ID");
      return;
    }
    try {
      setIsSubmitting(true);
      const fd = buildFormData(false);
      await service.updateDocuments(employeeId, fd);
      toast.success("Documents updated successfully");
      await fetchDocuments();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update documents");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!employeeId) {
      toast.error("Please enter Employee ID");
      return;
    }
    try {
      setIsSubmitting(true);
      await service.deleteDocuments(employeeId);
      toast.success("Documents deleted successfully");
      setDocuments(initialDocuments);
     
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to delete documents");
    } finally {
      setIsSubmitting(false);
    }
  };

  const fetchAllDocuments = async () => {
    try {
      setRows([]);
      // Load all employees then fetch documents for each
      const employees = await employeService.getEmploye();
      if (!Array.isArray(employees)) {
        setRows([]);
        return;
      }
      const results = await Promise.all(
        employees.map(async (emp) => {
          try {
            const doc = await service.getDocumentsByEmployeeId(emp._id || emp.id);
            if (doc && doc.employeeId) {
              return {
                _id: doc._id,
                employeeId: doc.employeeId,
                createdAt: doc.createdAt,
                updatedAt: doc.updatedAt,
                // include a couple of fields for quick status
                aadhaarCard: doc.aadhaarCard,
                panCard: doc.panCard,
                name: emp.name || emp.fullName || "",
                code: emp.code || "",
              };
            }
            return null;
          } catch {
            return null;
          }
        })
      );
      const list = results.filter(Boolean);
      setRows(list);
    } catch (e) {
      console.error("Failed to load documents list", e);
      setRows([]);
      toast.error("Failed to load documents list");
    }
  };

  const handleViewRow = async (row) => {
    try {
      const doc = await service.getDocumentsByEmployeeId(row.employeeId);
      if (doc && doc.employeeId) {
        // attach simple meta for display convenience
        setSelectedDoc({
          ...doc,
          _employeeName: row.name,
          _employeeCode: row.code,
        });
      } else {
        toast.info("No documents found for this employee");
      }
    } catch (e) {
      toast.error("Failed to load document details");
    }
  };

  const handleEditRow = async (row) => {
    try {
      const doc = await service.getDocumentsByEmployeeId(row.employeeId);
      if (doc && doc.employeeId) {
        const next = { ...initialDocuments };
        Object.keys(next).forEach((k) => { next[k] = doc[k] || null; });
        setDocuments(next);
        setEmployeeId(String(row.employeeId));
       
        setView("form");
        toast.info("Loaded documents for editing");
      }
    } catch (e) {
      toast.error("Failed to load document for edit");
    }
  };

  const handleDeleteRow = async (row) => {
    try {
      await service.deleteDocuments(row.employeeId);
      toast.success("Deleted successfully");
      await fetchAllDocuments();
    } catch (e) {
      toast.error("Failed to delete document");
    }
  };

  const handleSubmitDocs = async (e) => {
    e.preventDefault();
    if (!employeeId) {
      toast.error("Please enter Employee ID");
      return;
    }
    try {
      setIsSubmitting(true);
      let existing = null;
      try {
        existing = await service.getDocumentsByEmployeeId(employeeId);
      } catch {}
      if (existing && existing.employeeId) {
        const fd = buildFormData(false);
        await service.updateDocuments(employeeId, fd);
        toast.success("Documents updated successfully");
        // Reset and redirect to list view
        setDocuments(initialDocuments);
        setEmployeeId("");
        setResetKey((n) => n + 1);
        setView("list");
        await fetchAllDocuments();
      } else {
        const missing = Object.keys(initialDocuments).filter((k) => !(documents[k] instanceof File));
        if (missing.length > 0) {
          toast.error("Please select all required documents before saving");
          setIsSubmitting(false);
          return;
        }
        const fd = buildFormData(true);
        await service.addDocuments(fd);
        toast.success("Documents uploaded successfully");
        // Reset all fields and file inputs
        setDocuments(initialDocuments);
        setEmployeeId("");
        setResetKey((n) => n + 1);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to submit documents");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (view === "list") {
    return (
      <Box p={3}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h5">Uploaded Documents</Typography>
          <Box display="flex" gap={1}>
            <Button variant="outlined" onClick={() => { setDocuments(initialDocuments); setEmployeeId(""); setResetKey((k) => k + 1); setView("form"); }}>Add New Document</Button>
            <Button variant="contained" onClick={fetchAllDocuments} > <RefreshIcon /></Button>
          </Box>
        </Box>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Employee</TableCell>
                <TableCell>Employee ID</TableCell>
                <TableCell>Aadhaar</TableCell>
                <TableCell>PAN</TableCell>
                <TableCell>Created</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r._id}>
                  <TableCell>{r.name || "-"} {r.code ? `(${r.code})` : ""}</TableCell>
                  <TableCell>{String(r.employeeId)}</TableCell>
                  <TableCell>
                    {r.aadhaarCard ? (
                      <a href={`https://backend.revo.co.in${(r.aadhaarCard).replace(/^public\//, '/')}`} target="_blank" rel="noreferrer">View Document</a>
                    ) : '-'}
                  </TableCell>
                  <TableCell>
                    {r.panCard ? (
                      <a href={`https://backend.revo.co.in${(r.panCard).replace(/^public\//, '/')}`} target="_blank" rel="noreferrer">View Document</a>
                    ) : '-'}
                  </TableCell>
                  <TableCell>{r.createdAt ? String(r.createdAt).split('T')[0] : '-'}</TableCell>
                  <TableCell>
                    <IconButton onClick={() => handleViewRow(r)} color="info"><VisibilityIcon /></IconButton>
                    <IconButton onClick={() => handleEditRow(r)} color="primary"><EditIcon /></IconButton>
                    <IconButton onClick={() => handleDeleteRow(r)} color="error"><DeleteIcon /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && (
                <TableRow><TableCell colSpan={6} align="center">No documents found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Document Details Dialog Model */}
        <Dialog open={!!selectedDoc} onClose={() => setSelectedDoc(null)} maxWidth="md" fullWidth>
          <DialogTitle>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <span>Document Details</span>
              <IconButton aria-label="close" onClick={() => setSelectedDoc(null)} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent>
            {selectedDoc && (
              <TableContainer>
                <Table size="small">
                  <TableBody>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Employee</TableCell>
                      <TableCell>{selectedDoc._employeeName || '-'} {selectedDoc._employeeCode ? `(${selectedDoc._employeeCode})` : ''}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Employee ID</TableCell>
                      <TableCell>{String(selectedDoc.employeeId || '')}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Created</TableCell>
                      <TableCell>{selectedDoc.createdAt ? String(selectedDoc.createdAt).split('T')[0] : '-'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Updated</TableCell>
                      <TableCell>{selectedDoc.updatedAt ? String(selectedDoc.updatedAt).split('T')[0] : '-'}</TableCell>
                    </TableRow>
                    {Object.keys(initialDocuments).map((k) => (
                      <TableRow key={k}>
                        <TableCell sx={{ fontWeight: 600 }}>{k}</TableCell>
                        <TableCell>
                          {selectedDoc[k] ? (
                            <a href={`https://backend.revo.co.in${(selectedDoc[k]).replace(/^public\//, '/')}`} target="_blank" rel="noreferrer">
                              View Document
                            </a>
                          ) : '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </DialogContent>
        </Dialog>
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover />
      </Box>
    );
  }

  return (
    <Box p={3}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5">Add New Document</Typography>
        <Button variant="outlined" onClick={() => { setView("list"); fetchAllDocuments(); }}>View All List</Button>
      </Box>
      <Paper elevation={0} sx={{ p: 2, border: "1px solid #eee", borderRadius: 1 }}>
        <form onSubmit={handleSubmitDocs} noValidate>
        <Grid container spacing={3} marginTop={-1} mb={1} alignItems="flex-end">
          <Grid item>
            <label htmlFor="employeeId" style={{ marginBottom: "8px", display: "block" }}>Employee</label>
            <TextField
              select
              id="employeeId"
              name="employeeId"
              value={employeeId}
              onChange={(e) => {
                const val = e.target.value;
                setEmployeeId(val);
                fetchDocuments(val);
              }}
              variant="outlined"
              sx={{ width: "330px", "& .MuiInputBase-root": { height: "40px" } }}
            >
              {employees.map((emp) => (
                <MenuItem key={emp._id || emp.id} value={emp._id || emp.id}>
                  {emp.name || emp.fullName || emp.code || String(emp._id || emp.id)}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
        </Grid>
        <Grid container spacing={3}>
          <Grid container spacing={3} marginTop={-1}>
            {renderFileInput("Aadhaar card", "aadhaarCard")}
            {renderFileInput("10th Marksheet", "marksheet10th")}
            {renderFileInput("12th/Diploma", "marksheet12thOrDiploma")}
            {renderFileInput("Degree", "degreeCertificate")}
            {renderFileInput("Experience letter", "experienceLetter")}
            {renderFileInput("Resume", "resume")}
            {renderFileInput("Offer letter", "offerLetter")}
            {renderFileInput("Agreement", "agreement")}
            {renderFileInput("Passbook", "passbook")}
            {renderFileInput("PAN card", "panCard")}
            {renderFileInput("Previous employer salary slip", "previousSalarySlip")}
            {renderFileInput("Tax declaration", "taxDeclaration")}
          </Grid>
          
        </Grid>
        <Box 
          display="flex" 
          justifyContent="flex-end" 
          gap={2}
          mt={{ xs: 3, sm: 4 }}
          sx={{
            borderTop: "1px solid #e0e0e0",
            pt: 3
          }}
        >
          <Button 
            variant="outlined" 
            onClick={() => {
              setView("list");
              setDocuments(initialDocuments);
              setEmployeeId("");
            }}
            sx={{ minWidth: "120px" }}
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            variant="contained" 
            color="primary"
            disabled={isSubmitting}
            sx={{ minWidth: "120px" }}
          >
            Submit
          </Button>
        </Box>
        </form>
      </Paper>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover />
    </Box>
  );
}

