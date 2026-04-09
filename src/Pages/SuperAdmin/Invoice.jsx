import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TablePagination,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Divider,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Tooltip,
  CircularProgress,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { InvoiceService } from '../../API/SuperAdmin/Invoice.Service';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FirmMasterService } from '../../API/SuperAdmin/Firm.Service';
import { DataGrid } from '@mui/x-data-grid';
import CommonPageLayout from "../HR/CommonPageLayout";
const invoiceService = new InvoiceService();
const firmService = new FirmMasterService();
const InvoiceMasterPage = () => {
  const [invoiceData, setInvoiceData] = useState({
    client: '',
    firm: '',
    dueDate: '',
    invoiceDate: '',
    terms: '',
    taxRate: 0,
    subTotal: 0,
    taxTotal: 0,
    total: 0,
    balanceDue: 0,
    pan: '',
    tan: '',
    gst: '',
    billTo: {
      recipientName: '',
      street: '',
      city: '',
      zipCode: '',
      state: '',
    },
    shipTo: {
      // <-- add this
      recipientName: '',
      street: '',
      city: '',

      state: '',
      district: '', //
    },
  });

  const [items, setItems] = useState([
    { description: '', details: '', quantity: 0, rate: 0, amount: 0 },
  ]);

  const [openListModal, setOpenListModal] = useState(false);
  const [selectdInvoice, setSelectedInvoice] = useState(null);

  const [invoices, setInvoices] = useState([]);
  const [editId, setEditId] = useState(null);
  const [view, setView] = useState('form');
  const [firms, setFirms] = useState([]);

  useEffect(() => {
    fetchInvoices();
    fetchFirms();
  }, []);

  const fetchFirms = async () => {
    try {
      const response = await firmService.getFirm();

      const data = response?.data || response;

      setFirms(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error('Error fetching firms:', err);
    }
  };

  const fetchInvoices = async () => {
    try {
      const response = await invoiceService.getInvoice();
      const data = response?.data || response;
      setInvoices(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error(
        'Error fetching invoices:',
        err.response?.data || err.message
      );
    }
  };
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name.startsWith('billTo.')) {
      const key = name.split('.')[1];
      setInvoiceData((prev) => ({
        ...prev,
        billTo: { ...prev.billTo, [key]: value },
      }));
    } else if (name.startsWith('shipTo.')) {
      const key = name.split('.')[1];
      setInvoiceData((prev) => ({
        ...prev,
        shipTo: { ...prev.shipTo, [key]: value },
      }));
    } else {
      setInvoiceData((prev) => ({ ...prev, [name]: value }));
    }
  };

  useEffect(() => {
    calculateTotals();
  }, [items]);

  const calculateTotals = () => {
    const subTotal = items.reduce(
      (acc, item) => acc + (item.quantity || 0) * (item.rate || 0),
      0
    );
    const taxTotal = items.reduce(
      (acc, item) =>
        acc + (item.quantity || 0) * (item.rate || 0) * ((item.tax || 0) / 100),
      0
    );
    const total = subTotal + taxTotal;
    setInvoiceData((prev) => ({
      ...prev,
      subTotal,
      taxTotal, // Use taxTotal from per-item calculation
      total,
      balanceDue: total,
    }));
  };
  const handleAddRow = () => {
    setItems([
      ...items,
      { description: '', details: '', quantity: 0, rate: 0, amount: 0 },
    ]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        client: invoiceData.companyName || invoiceData.client, // Send companyName, fallback to ID

        invoiceDate: invoiceData.invoiceDate,
        dueDate: invoiceData.dueDate,

        gstin: invoiceData.gst, // renamed
        pan: invoiceData.pan,

        contactPerson: invoiceData.billTo.recipientName,
        street: invoiceData.billTo.street,
        city: invoiceData.billTo.city,
        pincode: invoiceData.billTo.zipCode,
        state: invoiceData.billTo.state,

        email: invoiceData.shipTo.email,
        phone: invoiceData.shipTo.phone,

        // map items to backend format
        items: items.map((item) => ({
          product: item.description,
          details: item.details,
          quantity: item.quantity,
          rate: item.rate,
          amount: item.amount,
          tax: item.tax,
        })),

        subTotal: invoiceData.subTotal,
        taxTotal: invoiceData.taxTotal,
        total: invoiceData.total,
        paid: invoiceData.paid || 0,
      };

      if (editId) {
        await invoiceService.updateInvoice(editId, payload);
        setEditId(null);
        toast.success('Invoice updated successfully!');
      } else {
        await invoiceService.addInvoice(payload);
        toast.success('Invoice added successfully!');
      }

      // Reset form
      setInvoiceData({
        client: '',
        firm: '',
        billTo: {
          recipientName: '',
          street: '',
          city: '',
          zipCode: '',
          state: '',
        },
        shipTo: {
          recipientName: '',
          street: '',
          city: '',
          zipCode: '',
          state: '',
        },
        dueDate: '',
        invoiceDate: '',
        terms: '',
        pan: '',
        tan: '',
        gst: '',
        taxRate: 0,
        subTotal: 0,
        total: 0,
        balanceDue: 0,
      });
      setItems([
        { description: '', details: '', quantity: 0, rate: 0, amount: 0 },
      ]);

      fetchInvoices(); 
    } catch (err) {
      console.error('Error saving invoice:', err.response?.data || err.message);
      toast.error(
        `Error saving invoice: ${err.response?.data?.message || err.message}`
      );
    }
  };
  const handleEdit = (invoice) => {
    setInvoiceData({
      client: invoice.client || '',
      firm: invoice.firm || '',
      invoiceDate: invoice.invoiceDate ? invoice.invoiceDate.split('T')[0] : '',
      dueDate: invoice.dueDate ? invoice.dueDate.split('T')[0] : '',

      gst: invoice.gstin || '',
      pan: invoice.pan || '',
      tan: invoice.tan || '',

      taxRate: 0,
      subTotal: invoice.subTotal || 0,
      total: invoice.total || 0,
      balanceDue: invoice.balanceDue || 0,

      billTo: {
        recipientName: invoice.contactPerson || '',
        street: invoice.street || '',
        city: invoice.city || '',
        zipCode: invoice.pincode || '',
        state: invoice.state || '',
      },

      shipTo: {
        email: invoice.email || '',
        phone: invoice.phone || '',
        recipientName: invoice.contactPerson || '',
        street: invoice.street || '',
        city: invoice.city || '',
        state: invoice.state || '',
        district: invoice.city || '',
      },
    });

    setItems(
      invoice.items?.map((item) => ({
        description: item.product || '',
        details: item.details || '',
        quantity: Number(item.quantity) || 0,
        rate: Number(item.rate) || 0,
        amount: Number(item.amount) || 0,
        tax: Number(item.tax) || 0,
      })) || []
    );

    setEditId(invoice._id);
    setView('form');
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this invoice?')) {
      try {
        await invoiceService.deleteInvoice(id);
        toast.success('Invoice delete successfully!');
        fetchInvoices();
      } catch (err) {
        console.error(
          'Error deleting invoice:',
          err.response?.data || err.message
        );
      }
    }
  };

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...items];
    if (field === 'rate' || field === 'quantity') {
      updatedItems[index][field] = Number(value) || 0;
    } else {
      updatedItems[index][field] = value;
    }
    updatedItems[index].amount =
      (updatedItems[index].rate || 0) * (updatedItems[index].quantity || 0);
    setItems(updatedItems);
  };

  const handleRemoveRow = (index) => {
    const updatedItems = [...items];
    updatedItems.splice(index, 1);
    setItems(updatedItems);
  };

 const invoiceColumns = [
  {
    field: 'client',
    headerName: 'Client Name',
    flex: 1,
    headerClassName: 'header-style',
  },
  {
    field: 'invoiceDate',
    headerName: 'Invoice Date',
    flex: 1,
    headerClassName: 'header-style',
    renderCell: (params) => {
      if (!params.value) return '';
      return new Date(params.value).toLocaleDateString('en-CA');
    },
  },
  {
    field: 'pdfLink',
    headerName: 'PDF',
    flex: 1,
    sortable: false,
    headerClassName: 'header-style',
    renderCell: (params) => (
      <Button
        variant="outlined"
        size="small"
        href={params.row.pdfLink}
        target="_blank"
      >
        PDF
      </Button>
    ),
  },
  {
    field: 'actions',
    headerName: 'Actions',
    flex: 1,
    sortable: false,
    headerClassName: 'header-style',
    renderCell: (params) => (
      <Box sx={{ display: 'flex', gap: 0.5 }}>
        
        <IconButton
          size="small"
          color="info"
          onClick={() => setSelectedInvoice(params.row)}
          sx={{ border: '1px solid', padding: '4px', borderRadius: '8px', }}
        >
          <VisibilityIcon fontSize="small" />
        </IconButton>

        <IconButton
          size="small"
          color="primary"
          onClick={() => {
            handleEdit(params.row);
            setOpenListModal(false);

          }}
          sx={{ border: '1px solid', padding: '4px', borderRadius: '8px', }}
        >
          <EditIcon fontSize="small" />
        </IconButton>

        <IconButton
          size="small"
          color="error"
          onClick={() => handleDelete(params.row._id)}
          sx={{ border: '1px solid', padding: '4px', borderRadius: '8px', }}
        >
          <DeleteIcon fontSize="small" />
        </IconButton>

      </Box>
    ),
  },
];


  return (
    <CommonPageLayout title= 
           {editId ? 'Update Invoice' : 'Add Invoice'}>
             <Button
          variant="outlined"
          onClick={() => {
            setOpenListModal(true);
            fetchInvoices();
          }}
          sx={{  textTransform: "none", ml: 115, mt: -18 }}
        >
          View Invoice
        </Button>
      {/* <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h4" mb={2} fontWeight='bold'>
          {editId ? 'Update Invoice' : 'Add Invoice'}
        </Typography>

        <Button
          variant="outlined"
          onClick={() => {
            setOpenListModal(true);
            fetchInvoices();
          }}
        >
          View Invoice
        </Button>
      </Box> */}

      {/* <Paper elevation={3} sx={{ p: 3, mt: -2 }}> */}
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Box
              sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: -1 }}
            >
              <label
                htmlFor="gst"
                style={{
                  marginBottom: '6px',
                  fontWeight: 500,
                  fontSize: '14px',
                  color: '#333',
                }}
              >
                Firm
              </label>

              <TextField
                select
                name="client"
                value={invoiceData.client || ''}
                onChange={(e) => {
                  const id = e.target.value;

                  // Find selected firm
                  const selectedFirm = firms.find((f) => f._id === id);

                  setInvoiceData((prev) => ({
                    ...prev,
                    client: id, // store firm ID
                    companyName: selectedFirm?.companyName || '', // store COMPANY NAME
                  }));
                }}
                size="small"
                sx={{
                  width: '200px',
                  '& .MuiOutlinedInput-root': {
                    height: '40px',
                    '& fieldset': { borderColor: '#ccc' },
                    '&:hover fieldset': { borderColor: '#1976d2' },
                    '&.Mui-focused fieldset': { borderColor: '#1976d2' },
                  },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                  mt: -1,
                }}
              >
                {firms.map((firm) => (
                  <MenuItem key={firm._id} value={firm._id}>
                    {firm.companyName} {/* SHOW COMPANY NAME */}
                  </MenuItem>
                ))}
              </TextField>
            </Box>

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                mt: -1,
              }}
            >
              <label
                htmlFor="dueDate"
                style={{
                  marginBottom: '6px',
                  fontWeight: 500,
                  fontSize: '14px',
                  color: '#333',
                }}
              >
                Due Date
              </label>
              <TextField
                id="dueDate"
                name="dueDate"
                type="date"
                value={invoiceData.dueDate || ''}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '130px',
                  '& .MuiOutlinedInput-root': {
                    height: '40px',
                    '& fieldset': {
                      borderColor: '#ccc',
                    },
                    '&:hover fieldset': {
                      borderColor: '#1976d2',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#1976d2',
                    },
                  },
                  '& .MuiOutlinedInput-input': {
                    padding: '8px',
                  },
                  mt: -1,
                }}
                InputLabelProps={{ shrink: true }}
              />
            </Box>

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                mt: -1,
              }}
            >
              <label
                htmlFor="dueDate"
                style={{
                  marginBottom: '6px',
                  fontWeight: 500,
                  fontSize: '14px',
                  color: '#333',
                }}
              >
                InvoiceDate
              </label>
              <TextField
                id="invoiceDate"
                name="invoiceDate"
                type="date"
                value={invoiceData.invoiceDate || ''}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '130px',
                  '& .MuiOutlinedInput-root': {
                    height: '40px',
                    '& fieldset': {
                      borderColor: '#ccc',
                    },
                    '&:hover fieldset': {
                      borderColor: '#1976d2',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#1976d2',
                    },
                  },
                  '& .MuiOutlinedInput-input': {
                    padding: '8px',
                  },
                  mt: -1,
                }}
                InputLabelProps={{ shrink: true }}
              />
            </Box>
<Box
  sx={{
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    mt: -1,
  }}
>
  <label
    htmlFor="gst"
    style={{
      marginBottom: "6px",
      fontWeight: 500,
      fontSize: "14px",
      color: "#333",
    }}
  >
    GST Number
  </label>

  <TextField
    id="gst"
    name="gst"
    value={invoiceData.gst || ""}

    onChange={(e) => {
      let value = e.target.value.toUpperCase(); // GST always uppercase

      // Allow only GST characters
      if (/^[0-9A-Z]*$/.test(value) && value.length <= 15) {
        handleChange({
          target: { name: "gst", value }
        });
      }
    }}

    error={
      invoiceData.gst &&
      !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(
        invoiceData.gst
      )
    }

    helperText={
      invoiceData.gst &&
      !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(
        invoiceData.gst
      )
        ? "Enter valid GST Number (Example: 27ABCDE1234F1Z5)"
        : ""
    }

    inputProps={{
      maxLength: 15
    }}

    variant="outlined"

    sx={{
      width: "200px",
      "& .MuiOutlinedInput-root": {
        height: "40px",
        "& fieldset": { borderColor: "#ccc" },
        "&:hover fieldset": { borderColor: "#1976d2" },
        "&.Mui-focused fieldset": { borderColor: "#1976d2" },
      },
      "& .MuiOutlinedInput-input": { padding: "8px" },
      mt: -1,
    }}

    InputLabelProps={{ shrink: true }}
  />
</Box>


           <Box
  sx={{
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    mt: -1,
  }}
>
  <label
    htmlFor="pan"
    style={{
      marginBottom: "6px",
      fontWeight: 500,
      fontSize: "14px",
      color: "#333",
    }}
  >
    PAN
  </label>

  <TextField
    id="pan"
    name="pan"
    value={invoiceData.pan || ""}

    onChange={(e) => {
      let value = e.target.value.toUpperCase(); // PAN always uppercase

      // Allow only PAN characters
      if (/^[A-Z0-9]*$/.test(value) && value.length <= 10) {
        handleChange({
          target: { name: "pan", value }
        });
      }
    }}

    error={
      invoiceData.pan &&
      !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(invoiceData.pan)
    }

    helperText={
      invoiceData.pan &&
      !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(invoiceData.pan)
        ? "Enter valid PAN (Example: ABCDE1234F)"
        : ""
    }

    inputProps={{
      maxLength: 10
    }}

    variant="outlined"

    sx={{
      width: "200px",
      "& .MuiOutlinedInput-root": {
        height: "40px",
        "& fieldset": { borderColor: "#ccc" },
        "&:hover fieldset": { borderColor: "#1976d2" },
        "&.Mui-focused fieldset": { borderColor: "#1976d2" },
      },
      "& .MuiOutlinedInput-input": { padding: "8px" },
      mt: -1,
    }}
  />
</Box>

          </Grid>

          <Typography variant="h6" marginTop={1}>
            Billing To
          </Typography>

          <Grid container spacing={2} mb={2} marginTop={-0.2}>
            {/* Bill To */}

            <Grid item xs={12} sm={6}>
              <label
                htmlFor="recipientName"
                style={{ marginBottom: '8px', display: 'block' }}
              >
                Contact Person Name
              </label>
              <TextField
                name="billTo.recipientName"
                value={invoiceData.billTo?.recipientName || ''}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '230px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <label
                htmlFor="recipientName"
                style={{ marginBottom: '8px', display: 'block' }}
              >
                Street
              </label>
              <TextField
                name="billTo.street"
                value={invoiceData.billTo?.street || ''}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '230px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Grid>

            {/* City */}
            <Grid item xs={12} sm={6}>
              <label
                htmlFor="billTo.city"
                style={{ marginBottom: '8px', display: 'block' }}
              >
                City
              </label>
              <TextField
                id="billTo.city"
                name="billTo.city"
                value={invoiceData.billTo?.city || ''}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '230px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Grid>

            {/* Zip Code */}
            <Grid item xs={12} sm={6}>
              <label
                htmlFor="billTo.zipCode"
                style={{ marginBottom: '8px', display: 'block' }}
              >
                Pin Code
              </label>
              <TextField
                id="billTo.zipCode"
                name="billTo.zipCode"
                value={invoiceData.billTo?.zipCode || ''}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '130px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Grid>

            {/* State */}
            <Grid item xs={12} sm={6}>
              <label
                htmlFor="billTo.state"
                style={{ marginBottom: '8px', display: 'block' }}
              >
                State
              </label>
              <TextField
                id="billTo.state"
                name="billTo.state"
                value={invoiceData.billTo?.state || ''}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '160px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Grid>

            {/* Ship To */}

            <Typography variant="h6">Contact Details</Typography>

            {/* BILL TO Section */}

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                mt: 4,
                ml: -21,
              }}
            >
              <label
                htmlFor="billTo.recipientName"
                style={{
                  marginBottom: '6px',
                  fontWeight: 500,

                  color: '#333',
                }}
              >
                Recipient Name
              </label>
              <TextField
                name="shipTo.recipientName"
                value={invoiceData.shipTo?.recipientName || ''}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '200px',
                  '& .MuiOutlinedInput-root': {
                    height: '40px',
                    '& fieldset': {
                      borderColor: '#ccc',
                    },
                    '&:hover fieldset': {
                      borderColor: '#1976d2',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#1976d2',
                    },
                  },
                  '& .MuiOutlinedInput-input': {
                    padding: '8px',
                  },
                  mt: -1,
                }}
              />
            </Box>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                mt: 4,
              }}
            >
              <label
                htmlFor="billTo.street"
                style={{ marginBottom: '8px', display: 'block' }}
              >
                Building/Street
              </label>
              <TextField
                name="shipTo.street"
                value={invoiceData.shipTo?.street || ''}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '200px',
                  '& .MuiOutlinedInput-root': {
                    height: '40px',
                    '& fieldset': {
                      borderColor: '#ccc',
                    },
                    '&:hover fieldset': {
                      borderColor: '#1976d2',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#1976d2',
                    },
                  },
                  '& .MuiOutlinedInput-input': {
                    padding: '8px',
                  },
                  mt: -1,
                }}
              />
            </Box>

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                mt: 4,
              }}
            >
              <label
                htmlFor="billTo.city"
                style={{ marginBottom: '8px', display: 'block' }}
              >
                City
              </label>
              <TextField
                name="shipTo.city"
                value={invoiceData.shipTo?.city || ''}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '200px',
                  '& .MuiOutlinedInput-root': {
                    height: '40px',
                    '& fieldset': {
                      borderColor: '#ccc',
                    },
                    '&:hover fieldset': {
                      borderColor: '#1976d2',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#1976d2',
                    },
                  },
                  '& .MuiOutlinedInput-input': {
                    padding: '8px',
                  },
                  mt: -1,
                }}
              />
            </Box>

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                mt: 4,
              }}
            >
              <label
                htmlFor="billTo.zipCode"
                style={{ marginBottom: '8px', display: 'block' }}
              >
                District
              </label>
              <TextField
                name="shipTo.district"
                value={invoiceData.shipTo?.district || ''}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '200px',
                  '& .MuiOutlinedInput-root': {
                    height: '40px',
                    '& fieldset': {
                      borderColor: '#ccc',
                    },
                    '&:hover fieldset': {
                      borderColor: '#1976d2',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#1976d2',
                    },
                  },
                  '& .MuiOutlinedInput-input': {
                    padding: '8px',
                  },
                  mt: -1,
                }}
              />
            </Box>

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                mt: 4,
              }}
            >
              <label
                htmlFor="billTo.state"
                style={{ marginBottom: '8px', display: 'block' }}
              >
                State
              </label>
              <TextField
                name="shipTo.state"
                value={invoiceData.shipTo?.state || ''}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '200px',
                  '& .MuiOutlinedInput-root': {
                    height: '40px',
                    '& fieldset': {
                      borderColor: '#ccc',
                    },
                    '&:hover fieldset': {
                      borderColor: '#1976d2',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#1976d2',
                    },
                  },
                  '& .MuiOutlinedInput-input': {
                    padding: '8px',
                  },
                  mt: -1,
                }}
              />
            </Box>

            {/* Email Field */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                mt: -1,
              }}
            >
              <label
                htmlFor="shipTo.email"
                style={{ marginBottom: '8px', display: 'block' }}
              >
                Email
              </label>
              <TextField
                id="shipTo.email"
                name="shipTo.email"
                value={invoiceData.shipTo?.email || ''}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '200px',
                  '& .MuiOutlinedInput-root': {
                    height: '40px',
                    '& fieldset': { borderColor: '#ccc' },
                    '&:hover fieldset': { borderColor: '#1976d2' },
                    '&.Mui-focused fieldset': { borderColor: '#1976d2' },
                  },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                  mt: -1,
                }}
              />
            </Box>

            {/* Phone Number Field */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                mt: -1,
              }}
            >
              <label
                htmlFor="shipTo.phone"
                style={{ marginBottom: '8px', display: 'block' }}
              >
                Phone Number
              </label>
              <TextField
                id="shipTo.phone"
                name="shipTo.phone"
                value={invoiceData.shipTo?.phone || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  // ✅ Allow only up to 10 digits
                  if (/^\d{0,10}$/.test(value)) {
                    handleChange(e);
                  }
                }}
                variant="outlined"
                sx={{
                  width: '200px',
                  '& .MuiOutlinedInput-root': {
                    height: '40px',
                    '& fieldset': { borderColor: '#ccc' },
                    '&:hover fieldset': { borderColor: '#1976d2' },
                    '&.Mui-focused fieldset': { borderColor: '#1976d2' },
                  },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                  mt: -1,
                }}
              />
            </Box>
          </Grid>

          <TableContainer mt={2}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Description</TableCell>
                  <TableCell>Details</TableCell>
                  <TableCell>Quantity</TableCell>
                  <TableCell>Rate</TableCell>
                  <TableCell>Tax (%)</TableCell>
                  <TableCell>Amount</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {items.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <TextField
                        value={item.description}
                        onChange={(e) =>
                          handleItemChange(index, 'description', e.target.value)
                        }
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>

                    <TableCell>
                      <TextField
                        value={item.details}
                        onChange={(e) =>
                          handleItemChange(index, 'details', e.target.value)
                        }
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>

                    <TableCell>
                      <TextField
                        type="number"
                        value={item.quantity}
                        onChange={(e) =>
                          handleItemChange(index, 'quantity', e.target.value)
                        }
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>

                    <TableCell>
                      <TextField
                        type="number"
                        value={item.rate}
                        onChange={(e) =>
                          handleItemChange(index, 'rate', e.target.value)
                        }
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>

                    {/* ✅ NEW Tax column */}
                    <TableCell>
                      <TextField
                        type="number"
                        value={item.tax}
                        onChange={(e) =>
                          handleItemChange(index, 'tax', e.target.value)
                        }
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>

                    {/* ✅ Calculated Amount */}
                    <TableCell>
                      <TextField
                        type="number"
                        value={(
                          (item.quantity || 0) *
                          (item.rate || 0) *
                          (1 + (item.tax || 0) / 100)
                        ).toFixed(2)}
                        variant="outlined"
                        size="small"
                        InputProps={{
                          readOnly: true,
                        }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Button
                        variant="outlined"
                        color="error"
                        onClick={() => handleRemoveRow(index)}
                        disabled={items.length === 1} // prevents deleting the very last row
                      >
                        Remove
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}

                <TableRow>
                  <TableCell colSpan={6}>
                    <Button variant="outlined" onClick={handleAddRow}>
                      + Add New
                    </Button>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column', // 🔹 vertical stack
                gap: 2, // 🔹 adds vertical spacing between each field
                alignItems: 'flex-end', // optional — aligns them neatly to the right side
                mt: 3,
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center', // vertically center label & input
                }}
              >
                <label
                  htmlFor="total"
                  style={{
                    marginRight: '10px',
                    color: '#333',
                  }}
                >
                  Total
                </label>
                <TextField
                  id="total"
                  value={
                    invoiceData.total ? invoiceData.total.toFixed(2) : '0.00'
                  }
                  InputProps={{ readOnly: true }}
                  variant="outlined"
                  sx={{
                    width: '200px',
                    '& .MuiInputBase-root': { height: '40px' },
                    '& .MuiOutlinedInput-input': { padding: '8px' },
                  }}
                />
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center', // vertically center label & input
                }}
              >
                <label
                  htmlFor="total"
                  style={{
                    marginRight: '10px',
                    color: '#333',
                  }}
                >
                  Sub Total
                </label>
                <TextField
                  id="subTotal"
                  value={
                    invoiceData.subTotal
                      ? invoiceData.subTotal.toFixed(2)
                      : '0.00'
                  }
                  InputProps={{ readOnly: true }}
                  variant="outlined"
                  sx={{
                    width: '200px',
                    '& .MuiInputBase-root': { height: '40px' },
                    '& .MuiOutlinedInput-input': { padding: '8px' },
                  }}
                />
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center', // vertically center label & input
                }}
              >
                <label
                  htmlFor="total"
                  style={{
                    marginRight: '10px',
                    color: '#333',
                  }}
                >
                  Tax Total
                </label>
                <TextField
                  id="taxTotal"
                  value={
                    invoiceData.taxTotal
                      ? invoiceData.taxTotal.toFixed(2)
                      : '0.00'
                  }
                  InputProps={{ readOnly: true }}
                  variant="outlined"
                  sx={{
                    width: '200px',
                    '& .MuiInputBase-root': { height: '40px' },
                    '& .MuiOutlinedInput-input': { padding: '8px' },
                  }}
                />
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center', // vertically center label & input
                }}
              >
                <label
                  htmlFor="total"
                  style={{
                    marginRight: '10px',
                    color: '#333',
                  }}
                >
                  Balance Due
                </label>
                <TextField
                  value={
                    invoiceData.balanceDue
                      ? invoiceData.balanceDue.toFixed(2)
                      : '0.00'
                  }
                  InputProps={{ readOnly: true }}
                  variant="outlined"
                  sx={{
                    width: '200px',
                    '& .MuiInputBase-root': { height: '40px' },
                    '& .MuiOutlinedInput-input': { padding: '8px' },
                  }}
                />
              </Box>
            </Box>
          </TableContainer>

          <Box mt={3} ml={125}>
            <Button type="submit" variant="contained" color="primary">
              {editId ? 'Update' : 'Save'}
            </Button>
          </Box>
        </form>
        <Box p={3}>
          {view === 'list' && (
            <Box>
              <Box mb={2}>
                <Button variant="outlined" onClick={() => setView('form')}>
                  Back to Form
                </Button>
              </Box>
              <TableContainer component={Paper} sx={{ mt: 1 }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Invoice Number</TableCell>
                      <TableCell>Client</TableCell>
                      <TableCell>Due Date</TableCell>
                      <TableCell>Total</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {invoices.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          No invoices found
                        </TableCell>
                      </TableRow>
                    )}
                    {invoices.map((inv) => (
                      <TableRow key={inv._id}>
                        <TableCell>{inv.invoiceNumber}</TableCell>
                        <TableCell>{inv.client}</TableCell>
                        <TableCell>{inv.dueDate}</TableCell>
                        <TableCell>{inv.total}</TableCell>
                        <TableCell>
                          <IconButton
                            onClick={() => handleEdit(inv)}
                            color="primary"
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            onClick={() => handleDelete(inv._id)}
                            color="error"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
        </Box>
      {/* </Paper> */}
      {view === 'list' && (
        <Box>
          <Box mb={2}>
            <Button variant="outlined" onClick={() => setView('form')}>
              Back to Form
            </Button>
          </Box>
          <TableContainer component={Paper} sx={{ mt: 1 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Invoice Number</TableCell>
                  <TableCell>Client</TableCell>
                  <TableCell>Due Date</TableCell>
                  <TableCell>Total</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {invoices.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      No invoices found
                    </TableCell>
                  </TableRow>
                )}
                {invoices.map((inv) => (
                  <TableRow key={inv._id}>
                    <TableCell>{inv.invoiceNumber}</TableCell>
                    <TableCell>{inv.client}</TableCell>
                    <TableCell>{inv.dueDate}</TableCell>
                    <TableCell>{inv.total}</TableCell>
                    <TableCell>
                      <IconButton
                        onClick={() => handleEdit(inv)}
                        color="primary"
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        onClick={() => handleDelete(inv._id)}
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />

      <Dialog
        open={openListModal}
        onClose={() => setOpenListModal(false)}
        maxWidth="md"
        fullWidth
      >
        <Box p={3}>
          <Typography variant="h6" mb={2}>
            All Invoices
          </Typography>

          {/* ⭐ DATA GRID HERE ⭐ */}
          <div style={{ height: 350, width: '100%' }}>
            <DataGrid
              rows={invoices || []}
              columns={invoiceColumns}
              getRowId={(row) => row._id}
              pageSizeOptions={[5, 10]}
              disableRowSelectionOnClick
              sx={{
                '& .header-style': {
                  fontWeight: 'bold',
                  fontSize: '16px',
                },
              }}
            />
          </div>
        </Box>
      </Dialog>

      <Dialog
        open={!!selectdInvoice}
        onClose={() => setSelectedInvoice(null)}
        maxWidth="sm"
        fullWidth
      >
        <Box p={3}>
          <Typography variant="h6" mb={2}>
            Invoice Details
          </Typography>

          {selectdInvoice && (
            <TableContainer>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell>
                      <b>Client</b>
                    </TableCell>
                    <TableCell>{selectdInvoice.client || '-'}</TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell>
                      <b>Contact Person</b>
                    </TableCell>
                    <TableCell>{selectdInvoice.contactPerson || '-'}</TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell>
                      <b>Email</b>
                    </TableCell>
                    <TableCell>{selectdInvoice.email || '-'}</TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell>
                      <b>Phone</b>
                    </TableCell>
                    <TableCell>{selectdInvoice.phone || '-'}</TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell>
                      <b>Address</b>
                    </TableCell>
                    <TableCell>
                      {selectdInvoice.street}, {selectdInvoice.city},{' '}
                      {selectdInvoice.state} - {selectdInvoice.pincode}
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell>
                      <b>Invoice Date</b>
                    </TableCell>
                    <TableCell>
                      {selectdInvoice.invoiceDate?.split('T')[0]}
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell>
                      <b>Due Date</b>
                    </TableCell>
                    <TableCell>
                      {selectdInvoice.dueDate?.split('T')[0]}
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell>
                      <b>GSTIN</b>
                    </TableCell>
                    <TableCell>{selectdInvoice.gstin || '-'}</TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell>
                      <b>PAN</b>
                    </TableCell>
                    <TableCell>{selectdInvoice.pan || '-'}</TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell>
                      <b>Sub Total</b>
                    </TableCell>
                    <TableCell>{selectdInvoice.subTotal}</TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell>
                      <b>Tax Total</b>
                    </TableCell>
                    <TableCell>{selectdInvoice.taxTotal}</TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell>
                      <b>Total</b>
                    </TableCell>
                    <TableCell>{selectdInvoice.total}</TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell>
                      <b>Paid</b>
                    </TableCell>
                    <TableCell>{selectdInvoice.paid}</TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell>
                      <b>Balance Due</b>
                    </TableCell>
                    <TableCell>{selectdInvoice.balanceDue}</TableCell>
                  </TableRow>

                  {/* ITEMS */}
                  {selectdInvoice.items?.map((item, idx) => (
                    <React.Fragment key={idx}>
                      <TableRow>
                        <TableCell>
                          <b>Item {idx + 1}</b>
                        </TableCell>
                        <TableCell>{item.product}</TableCell>
                      </TableRow>

                      <TableRow>
                        <TableCell>Details</TableCell>
                        <TableCell>{item.details}</TableCell>
                      </TableRow>

                      <TableRow>
                        <TableCell>Rate</TableCell>
                        <TableCell>{item.rate}</TableCell>
                      </TableRow>

                      <TableRow>
                        <TableCell>Quantity</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                      </TableRow>

                      <TableRow>
                        <TableCell>Tax %</TableCell>
                        <TableCell>{item.tax}</TableCell>
                      </TableRow>

                      <TableRow>
                        <TableCell>Amount</TableCell>
                        <TableCell>{item.amount}</TableCell>
                      </TableRow>
                    </React.Fragment>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          <Box mt={2} display="flex" justifyContent="flex-end">
            <Button onClick={() => setSelectedInvoice(null)} variant="outlined">
              Close
            </Button>
          </Box>
        </Box>
      </Dialog>
    </CommonPageLayout>
  );
};

export default InvoiceMasterPage;
