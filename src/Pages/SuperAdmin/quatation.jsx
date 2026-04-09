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
  MenuItem,
  Dialog,
  Autocomplete,
} from '@mui/material';
import { QuotationService } from '../../API/SuperAdmin/quatation.service';
import { CompanyService } from '../../API/SuperAdmin/Company.Service';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FirmMasterService } from '../../API/SuperAdmin/Firm.Service';
import { DataGrid } from '@mui/x-data-grid';
import CommonPageLayout from "../HR/CommonPageLayout";
const quotationService = new QuotationService();
const companyService = new CompanyService();
const firmService = new FirmMasterService();

const QuotationMasterPage = () => {
  // Keep both clientId (to send) and selectedFirm (object for Autocomplete)
  const [quotationData, setQuotationData] = useState({
    clientId: '', // <-- store ID here (backend)
    contactPerson: '',
    contactPersonEmail: '',
    contactPersonPhone: '',
    quotationStatus: '',
    quotationDate: new Date().toISOString().split('T')[0],
    expiryDate: new Date().toISOString().split('T')[0],
    taxPercentage: '',
  });

  const [selectedFirm, setSelectedFirm] = useState(null); // object Autocomplete value

  const [items, setItems] = useState([
    { productOrServiceName: '', unit: '', rate: '', quantity: '', amount: '' },
  ]);
  const [quotations, setQuotations] = useState([]);
  const [editId, setEditId] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [openListModal, setOpenListModal] = useState(false);
  const [selectedQuotation, setSelectedQuotation] = useState(null);
  const [firms, setFirms] = useState([]);

  useEffect(() => {
    fetchQuotations();
    fetchCompanies();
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

  const fetchCompanies = async () => {
    try {
      const response = await companyService.getCompanies();
      setCompanies(response?.data || []);
    } catch (err) {
      console.error(err);
      setCompanies([]);
    }
  };

  const fetchQuotations = async () => {
    try {
      const response = await quotationService.getQuotations();
      const data = response?.data || response;
      setQuotations(data);
    } catch (err) {
      console.error(
        'Error fetching quotations:',
        err.response?.data || err.message
      );
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setQuotationData((prev) => ({ ...prev, [name]: value }));
  };

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...items];
    if (field === 'rate' || field === 'quantity')
      updatedItems[index][field] = Number(value || 0);
    else updatedItems[index][field] = value;
    const rate = Number(updatedItems[index].rate) || 0;
    const quantity = Number(updatedItems[index].quantity) || 0;
    updatedItems[index].amount = rate * quantity;
    setItems(updatedItems);
  };

  const handleAddRow = () => {
    setItems([
      ...items,
      {
        productOrServiceName: '',
        unit: '',
        rate: '',
        quantity: '',
        amount: '',
      },
    ]);
  };

  const handleRemoveRow = (index) => {
    const updated = [...items];
    updated.splice(index, 1);
    setItems(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        client: quotationData.clientId, // <-- send ID
        contactPerson: quotationData.contactPerson,
        email: quotationData.contactPersonEmail,
        phone: quotationData.contactPersonPhone,
        status: quotationData.quotationStatus,
        quotationDate: quotationData.quotationDate
          ? new Date(quotationData.quotationDate).toISOString()
          : null,
        expiryDate: quotationData.expiryDate
          ? new Date(quotationData.expiryDate).toISOString()
          : null,
        items: items.map((item) => ({
          productOrServiceName: item.productOrServiceName,
          unit: item.unit,
          rate: Number(item.rate),
          quantity: Number(item.quantity),
          amount: Number(item.amount),
          tax: Number(item.tax || 0),
        })),
      };

      if (editId) {
        await quotationService.updateQuotation(editId, payload);
        toast.success('Quotation updated successfully!');
        setEditId(null);
      } else {
        await quotationService.addQuotation(payload);
        toast.success('Quotation added successfully!');
      }

      // Reset form
      setQuotationData({
        clientId: '',
        contactPerson: '',
        contactPersonEmail: '',
        contactPersonPhone: '',
        quotationStatus: '',
        quotationDate: '',
        expiryDate: '',
        taxPercentage: '',
      });
      setSelectedFirm(null);
      setItems([
        {
          productOrServiceName: '',
          unit: '',
          rate: '',
          quantity: '',
          amount: '',
        },
      ]);
      fetchQuotations();
    } catch (err) {
      console.error(
        'Error saving quotation:',
        err.response?.data || err.message
      );
    }
  };

  // ---------- KEY: When editing populate both selectedFirm (for autocomplete) and quotationData.clientId ----------
  const handleEdit = (quotation) => {
    // quotation.client might be just ID string or an object depending on backend populate
    const clientObj =
      quotation.client && typeof quotation.client === 'object'
        ? quotation.client
        : null;

    // find firm in loaded list (prefer firm object from 'firms' if available)
    const foundFirm = clientObj
      ? firms.find((f) => f._id === clientObj._id) || clientObj
      : firms.find((f) => f._id === quotation.client) || null;

    setSelectedFirm(foundFirm || null);

    setQuotationData({
      clientId:
        (clientObj && clientObj._id) ||
        (quotation.client && typeof quotation.client === 'string'
          ? quotation.client
          : ''),
      contactPerson: clientObj?.clientName || quotation.contactPerson || '',
      contactPersonEmail: quotation.email || clientObj?.email || '',
      contactPersonPhone: quotation.phone || clientObj?.phone || '',
      quotationStatus: quotation.status || '',
      quotationDate: quotation.quotationDate?.split('T')[0] || '',
      expiryDate: quotation.expiryDate?.split('T')[0] || '',
      taxPercentage: quotation.taxPercentage || '',
    });

    setItems(
      (quotation.items || []).map((item) => ({
        productOrServiceName: item.productOrServiceName,
        unit: item.unit,
        rate: item.rate,
        quantity: item.quantity,
        amount: item.amount,
        tax: item.tax,
      }))
    );

    setEditId(quotation._id);
    setOpenListModal(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await quotationService.deleteQuotation(id);
      toast.success('Quotation deleted');
      fetchQuotations();
    } catch (err) {
      console.error(err);
    }
  };

  const quotationColumns = [
    {
      field: 'clientName',
      headerName: 'Client Name',
      flex: 1,
      renderCell: (params) => params.row?.client?.clientName || '-',
    },
    {
      field: 'status',
      headerName: 'Status',
      flex: 1,
      headerClassName: 'header-style',
    },
    {
      field: 'quotationDate',
      headerName: 'Quotation Date',
      flex: 1,
      headerClassName: 'header-style',
      renderCell: (params) => {
        const date = params.value;
        if (!date) return '';
        const formattedDate = new Date(date).toLocaleDateString('en-CA'); // 'en-CA' gives YYYY-MM-DD format
        return formattedDate;
      },
    },
    {
      field: 'actions',
      headerName: 'Action',
      flex: 1,
      width: 160,
      sortable: false,
      renderCell: (params) => (
        <>
          <Button
            onClick={() => setSelectedQuotation(params.row)}
            color="info"
            sx={{
              border: '1px solid',
              padding: '4px',
              borderRadius: '8px',
              minWidth: '40px',
            }}
          >
            <VisibilityIcon />
          </Button>
          <Button
            onClick={() => handleEdit(params.row)}
            color="primary"
            sx={{
              border: '1px solid',
              padding: '4px',
              borderRadius: '8px',
              minWidth: '40px',
            }}
          >
            <EditIcon />
          </Button>

          <Button
            onClick={() => handleDelete(params.row._id)}
            color="error"
            sx={{
              border: '1px solid',
              padding: '4px',
              borderRadius: '8px',
              minWidth: '40px',
            }}
          >
            <DeleteIcon />
          </Button>
        </>
      ),
      headerClassName: 'header-style',
    },
  ];

  return (
   <CommonPageLayout title= 
          {editId ? 'Update Quotation' : 'Add Quotation'}>
             <Button
          variant="outlined"
          onClick={() => {
            setOpenListModal(true);
            fetchQuotations();
          }}
          sx={{  textTransform: "none", ml: 120, mt: -18 }}
        >
          View Quotation
        </Button>
      {/* <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h4" mb={2} fontWeight='bold'>
          {editId ? 'Update Quotation' : 'Add Quotation'}
        </Typography>
        <Button
          variant="outlined"
          onClick={() => {
            setOpenListModal(true);
            fetchQuotations();
          }}
        >
          View Quotation
        </Button>
      </Box> */}

      {/* <Paper elevation={3} sx={{ p: 3, mt: -2 }}> */}
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} mb={2}>
            <Grid item xs={12} sm={6}>
              <label style={{ marginBottom: '8px', display: 'block' }}>
                Client Name
              </label>

              <Autocomplete
                id="clientName"
                options={firms}
                getOptionLabel={(option) => option.companyName || ''}
                value={selectedFirm}
                onChange={(event, newValue) => {
                  // newValue is the selected firm object or null
                  setSelectedFirm(newValue);
                  if (newValue) {
                    setQuotationData((prev) => ({
                      ...prev,
                      clientId: newValue._id,
                      contactPerson: newValue.clientName || prev.contactPerson,
                      contactPersonEmail:
                        newValue.email || prev.contactPersonEmail,
                      contactPersonPhone:
                        newValue.phone || prev.contactPersonPhone,
                    }));
                  } else {
                    setQuotationData((prev) => ({
                      ...prev,
                      clientId: '',
                      contactPerson: '',
                      contactPersonEmail: '',
                      contactPersonPhone: '',
                    }));
                  }
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    variant="outlined"
                    sx={{
                      width: '330px',
                      '& .MuiInputBase-root': { height: '40px' },
                      '& .MuiOutlinedInput-input': { padding: '8px' },
                    }}
                  />
                )}
                isOptionEqualToValue={(option, value) =>
                  option._id === value._id
                }
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <label style={{ marginBottom: '8px', display: 'block' }}>
                Contact Person
              </label>
            <TextField
  id="contactPerson"
  name="contactPerson"
  value={quotationData.contactPerson || ""}
  onChange={(e) => {
    const value = e.target.value.replace(/[^A-Za-z ]/g, ""); // Only letters + space

    setQuotationData({
      ...quotationData,
      contactPerson: value
    });
  }}
  error={
    quotationData.contactPerson &&
    quotationData.contactPerson.length >= 3 &&
    !/^[A-Za-z ]{3,}$/.test(quotationData.contactPerson)
  }
  helperText={
    quotationData.contactPerson &&
    quotationData.contactPerson.length >= 3 &&
    !/^[A-Za-z ]{3,}$/.test(quotationData.contactPerson)
      ? "Enter valid name (only letters, min 3 characters)"
      : ""
  }
  variant="outlined"
  sx={{
    width: '330px',
    '& .MuiInputBase-root': { height: '40px' },
  }}
/>

            </Grid>

            <Grid item xs={12} sm={6}>
              <label style={{ marginBottom: '8px', display: 'block' }}>
                Email
              </label>
           <TextField
  id="contactPersonEmail"
  name="contactPersonEmail"
  value={quotationData.contactPersonEmail || ""}
  onChange={(e) => {
    const value = e.target.value.trim();

    setQuotationData({
      ...quotationData,
      contactPersonEmail: value
    });
  }}
  error={
    quotationData.contactPersonEmail &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(quotationData.contactPersonEmail)
  }
  helperText={
    quotationData.contactPersonEmail &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(quotationData.contactPersonEmail)
      ? "Enter valid email address"
      : ""
  }
  inputProps={{
    type: "email"
  }}
  variant="outlined"
  sx={{
    width: '330px',
    '& .MuiInputBase-root': { height: '40px' },
  }}
/>

            </Grid>

            <Grid item xs={12} sm={6}>
              <label style={{ marginBottom: '8px', display: 'block' }}>
                Phone Number
              </label>
              <TextField
                id="contactPersonPhone"
                name="contactPersonPhone"
                value={quotationData.contactPersonPhone}
                onChange={(e) => {
                  const value = e.target.value;

                  // Allow only digits, and maximum 10 characters
                  if (/^\d{0,10}$/.test(value)) {
                    handleChange(e);
                  }
                }}
                variant="outlined"
                sx={{
                  width: '330px',
                  '& .MuiInputBase-root': { height: '40px' },
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <label style={{ marginBottom: '8px', display: 'block' }}>
                Status
              </label>
              <TextField
                select
                id="quotationStatus"
                name="quotationStatus"
                value={quotationData.quotationStatus || ''}
                onChange={handleChange}
                variant="outlined"
                sx={{
                  width: '330px',
                  '& .MuiInputBase-root': { height: '40px' },
                }}
              >
                {['New', 'Sent', 'Accepted', 'Rejected', 'Invoiced'].map(
                  (status) => (
                    <MenuItem key={status} value={status}>
                      {status}
                    </MenuItem>
                  )
                )}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <label style={{ marginBottom: '8px', display: 'block' }}>
                Quotation Date
              </label>
              <TextField
                id="quotationDate"
                name="quotationDate"
                type="date"
                value={quotationData.quotationDate || ''}
                onChange={handleChange}
                sx={{
                  width: '330px',
                  '& .MuiInputBase-root': { height: '40px' },
                }}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <label style={{ marginBottom: '8px', display: 'block' }}>
                Expiry Date
              </label>
              <TextField
                id="expiryDate"
                name="expiryDate"
                type="date"
                value={quotationData.expiryDate || ''}
                onChange={handleChange}
                sx={{
                  width: '330px',
                  '& .MuiInputBase-root': { height: '40px' },
                }}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Product/Service Name</TableCell>
                  <TableCell>Unit</TableCell>
                  <TableCell>Rate</TableCell>
                  <TableCell>Quantity</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>GST (%)</TableCell>
                  <TableCell></TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {items.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <TextField
                        value={item.productOrServiceName}
                        onChange={(e) =>
                          handleItemChange(
                            index,
                            'productOrServiceName',
                            e.target.value
                          )
                        }
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        value={item.unit}
                        onChange={(e) =>
                          handleItemChange(index, 'unit', e.target.value)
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
                        value={item.amount}
                        InputProps={{ readOnly: true }}
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        type="number"
                        value={item.tax || ''}
                        onChange={(e) =>
                          handleItemChange(index, 'tax', e.target.value)
                        }
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outlined"
                        color="error"
                        onClick={() => handleRemoveRow(index)}
                      >
                        Remove
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}

                <TableRow>
                  <TableCell colSpan={7}>
                    <Button variant="outlined" onClick={handleAddRow}>
                      + Add New
                    </Button>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>

          <Button
            type="submit"
            variant="contained"
            color="primary"
            sx={{ mt: 2, ml: 125 }}
          >
            {editId ? 'Update' : 'Save'}
          </Button>
        </form>
      {/* </Paper> */}

      {/* List & details dialogs (unchanged) */}
      <Dialog
        open={openListModal}
        onClose={() => setOpenListModal(false)}
        maxWidth="md"
        fullWidth
      >
        <Box p={3}>
          <Typography variant="h6" mb={2}>
            All Quotations
          </Typography>
          <div style={{ height: 350, width: '100%' }}>
            <DataGrid
              rows={quotations || []}
              columns={quotationColumns}
              getRowId={(row) => row._id}
              pageSizeOptions={[5, 10]}
              disableRowSelectionOnClick
              sx={{
                '& .header-style': { fontWeight: 'bold', fontSize: '16px' },
              }}
            />
          </div>
          <Box mt={2} display="flex" justifyContent="flex-end">
            <Button onClick={() => setOpenListModal(false)} variant="outlined">
              Close
            </Button>
          </Box>
        </Box>
      </Dialog>

      <Dialog
        open={!!selectedQuotation}
        onClose={() => setSelectedQuotation(null)}
        maxWidth="sm"
        fullWidth
      >
        <Box p={3}>
          <Typography variant="h6" mb={2}>
            Quotation Details
          </Typography>
          {selectedQuotation && (
            <TableContainer>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell>
                      <b>Client Name</b>
                    </TableCell>
                    <TableCell>
                      {selectedQuotation.client.clientName || '-'}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <b>Contact Number</b>
                    </TableCell>
                    <TableCell>{selectedQuotation.phone}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <b>Status</b>
                    </TableCell>
                    <TableCell>{selectedQuotation.status}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <b>Quotation Date</b>
                    </TableCell>
                    <TableCell>{selectedQuotation.quotationDate}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <b>Expiry Date</b>
                    </TableCell>
                    <TableCell>{selectedQuotation.expiryDate}</TableCell>
                  </TableRow>
                  {selectedQuotation.items?.map((item, idx) => (
                    <React.Fragment key={idx}>
                      <TableRow>
                        <TableCell>
                          <b>Item {idx + 1}</b>
                        </TableCell>
                        <TableCell>{item.productOrServiceName}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Unit</TableCell>
                        <TableCell>{item.unit}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Tax %</TableCell>
                        <TableCell>{item.tax}</TableCell>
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
            <Button
              onClick={() => setSelectedQuotation(null)}
              variant="outlined"
            >
              Close
            </Button>
          </Box>
        </Box>
      </Dialog>

      <ToastContainer position="top-right" autoClose={3000} />
   </CommonPageLayout>
  );
};

export default QuotationMasterPage;
