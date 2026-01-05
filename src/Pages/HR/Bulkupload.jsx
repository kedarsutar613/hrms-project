import React, { useEffect, useState } from 'react';
import { BulkService } from '../../API/HR Services/Bulkupload';
import {
  Box,
  TextField,
  MenuItem,
  Typography,
  CircularProgress,
  Button,
} from '@mui/material';

function Bulkupload() {
  const [templates, setTemplates] = useState([]);
  const [selectedType, setSelectedType] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [templateData, setTemplateData] = useState(null);

  const bulkService = new BulkService();

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const response = await bulkService.getBulk();
      console.log('Templates response:', response);

      if (response?.data && Array.isArray(response.data)) {
        setTemplates(response.data);
      } else if (Array.isArray(response)) {
        setTemplates(response);
      } else {
        setTemplates([
          { name: 'attendance', type: 'attendance' },
          { name: 'employee', type: 'employee' },
          { name: 'salary', type: 'salary' },
        ]);
      }
    } catch (err) {
      console.error('Error fetching templates:', err);
      setError('Failed to load template types.');
      setTemplates([
        { name: 'attendance', type: 'attendance' },
        { name: 'employee', type: 'employee' },
        { name: 'salary', type: 'salary' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleChange = async (e) => {
    const value = e.target.value;
    setSelectedType(value);
    setTemplateData(null);
    setSuccess('');
    setError('');

    if (value) {
      try {
        const response = await bulkService.getBulk(value);
        setTemplateData(response?.data || response);
      } catch (err) {
        console.error('Error fetching type:', err);
        setError(`Failed to load template for ${value}`);
      }
    }
  };

  // ✅ File select handler
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.name.endsWith('.csv')) {
      setFile(selectedFile);
      setError('');
    } else {
      setFile(null);
      setError('Please select a valid CSV file (.csv only).');
    }
  };
  const handleUpload = async () => {
    if (!selectedType) return setError('Please select a template type first.');
    if (!file) return setError('Please select a CSV file to upload.');

    try {
      setUploading(true);
      setError('');
      setSuccess('');

      let companyId = localStorage.getItem('companyId');
      try {
        companyId = JSON.parse(companyId);
      } catch {}

      console.log('Retrieved company ID:', companyId);

      if (!companyId) {
        return setError('Company ID not found. Please log in again.');
      }

      const formData = new FormData();
      formData.append('file', file);
      formData.append('fileName', file.name);
      formData.append('type', selectedType);

      const response = await bulkService.postBulk(
        selectedType,
        formData,
        companyId
      );

      setSuccess('CSV file uploaded successfully!');
    } catch (err) {
      console.error('❌ Error uploading file:', err);
      const msg = err.message || 'Upload failed (No file uploaded)';
      setError(msg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Box
      sx={{
        maxWidth: 500,
        mx: 'auto',
        mt: 5,
        p: 3,
        borderRadius: 2,
        boxShadow: 2,
        backgroundColor: '#fafafa',
      }}
    >
      <Typography variant="h4" sx={{ mb: 3 }} fontWeight={600}>
        Bulk Upload
      </Typography>

      {loading ? (
        <Box sx={{ textAlign: 'center', py: 2 }}>
          <CircularProgress size={30} />
        </Box>
      ) : (
        <>
          <TextField
            select
            label="Select Template Type"
            value={selectedType}
            onChange={handleChange}
            fullWidth
            variant="outlined"
            sx={{ mb: 3 }}
          >
            {templates.length > 0 ? (
              templates.map((item, index) => (
                <MenuItem key={index} value={item.type || item.name}>
                  {item.name || item.type}
                </MenuItem>
              ))
            ) : (
              <MenuItem disabled>No templates available</MenuItem>
            )}
          </TextField>

          {/* 📂 File Upload */}
          <Box sx={{ mb: 3 }}>
            <input
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              style={{ display: 'block', marginBottom: '10px' }}
            />
            <Button
              variant="contained"
              color="primary"
              onClick={handleUpload}
              disabled={uploading || !file || !selectedType}
            >
              {uploading ? 'Uploading...' : 'Upload CSV'}
            </Button>
          </Box>

          {error && (
            <Typography color="error" sx={{ mt: 1 }}>
              {error}
            </Typography>
          )}
          {success && (
            <Typography color="success.main" sx={{ mt: 1 }}>
              {success}
            </Typography>
          )}

          {/* 🧩 API Data */}
          {templateData && (
            <Box sx={{ mt: 3 }}>
              <Typography variant="subtitle1" gutterBottom>
                Template Data (API Response)
              </Typography>
              <pre
                style={{
                  background: '#fff',
                  padding: '10px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  overflowX: 'auto',
                  textAlign: 'left',
                }}
              >
                {JSON.stringify(templateData, null, 2)}
              </pre>
            </Box>
          )}
        </>
      )}
    </Box>
  );
}

export default Bulkupload;
