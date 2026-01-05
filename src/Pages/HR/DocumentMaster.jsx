import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  TextField,
  Checkbox,
  FormControlLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Paper,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { DocumentmasterService } from '../../API/HR Services/Document.service';
import DeleteIcon from '@mui/icons-material/Delete';
import IconButton from '@mui/material/IconButton';
const documentService = new DocumentmasterService();

function DocumentMaster() {
  const [documents, setDocuments] = useState([]);
  const [title, setTitle] = useState('');
  const [isRequired, setIsRequired] = useState(false);

  const [editId, setEditId] = useState(null);
  const [openModal, setOpenModal] = useState(false);

  const fetchDocuments = async () => {
    try {
      const response = await documentService.getDocumentmaster();

      console.log('FULL API RESPONSE:', response);

      const data = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
          ? response
          : [];

      console.log('Fetched Documents:', data);

      setDocuments(data);
    } catch (error) {
      console.error('Fetch Error:', error);
      toast.error('Failed to fetch documents');
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  // ------------------------------------------
  //               ADD DOCUMENT
  // ------------------------------------------
  const handleAdd = async () => {
    if (!title.trim()) {
      toast.error('Title is required!');
      return;
    }

    const payload = {
      title,
      isRequired,
    };

    try {
      await documentService.addDocumentmaster(payload);
      toast.success('Document added!');

      setTitle('');
      setIsRequired(false);

      fetchDocuments();
    } catch (error) {
      toast.error('Failed to add!');
    }
  };

  const handleDelete = async (id) => {
    console.log('Deleting ID:', id);

    try {
      await documentService.deleteDesignations(id);
      toast.success('Deleted successfully!');
      fetchDocuments();
    } catch (error) {
      console.error('Delete Error:', error);
      toast.error('Failed to delete!');
    }
  };

  const columns = [
    { field: 'title', headerName: 'Title', flex: 1 },
    {
      field: 'isRequired',
      headerName: 'Required?',
      width: 130,
      renderCell: (params) => (params.value ? 'Yes' : 'No'),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 200,
      renderCell: (params) => (
        <Box>
          <IconButton
            color="error"
            onClick={() => handleDelete(params.row._id)}
            sx={{
              border: '1px solid ',
              padding: '4px',
              borderRadius: '8px',
            }}
          >
            <DeleteIcon />
          </IconButton>
        </Box>
      ),
    },
  ];

  return (
    <Box
      sx={{
        p: 3,
        maxWidth: 1230,
        mx: 'auto',
        fontFamily: 'Montserrat, sans-serif',
        mt: -3,
        mr: -4,
        ml: -4,
      }}
    >
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>
        Document Master
      </Typography>

      <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
        <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 3 }}>
          <Box>
            <Typography fontWeight={500} sx={{ mb: 1 }}>
              Document Title
            </Typography>

            <TextField
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              sx={{
                width: 250,
                '& .MuiInputBase-root': {
                  height: 40,
                },
              }}
            />
          </Box>

          <FormControlLabel
            sx={{ mt: '22px' }}
            control={
              <Checkbox
                checked={isRequired}
                onChange={(e) => setIsRequired(e.target.checked)}
              />
            }
            label="Is Required?"
          />

          <Button
            variant="contained"
            color="primary"
            onClick={handleAdd}
            sx={{ height: 40, mt: '22px' }}
          >
            Add
          </Button>
        </Box>

        {/* DATA GRID */}
        <div style={{ height: 400, width: '100%' }}>
          <DataGrid
            rows={documents}
            columns={columns}
            getRowId={(row) => row._id}
            pageSize={5}
          />
        </div>
      </Paper>

      <ToastContainer position="top-right" autoClose={2000} />
    </Box>
  );
}

export default DocumentMaster;
