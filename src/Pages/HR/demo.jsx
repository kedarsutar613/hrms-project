// import React, { useState, useEffect } from 'react';
// import {
//   Box,
//   TextField,
//   Button,
//   Typography,
//   Grid,
//   Table,
//   TableBody,
//   TableCell,
//   TableContainer,
//   TableHead,
//   TableRow,
//   Paper,
//   IconButton,
//   MenuItem,
//   Dialog,
//   DialogTitle,
//   DialogContent,
//   DialogActions,
//   Card,
//   CardContent,
// } from '@mui/material';
// import EditIcon from '@mui/icons-material/Edit';
// import DeleteIcon from '@mui/icons-material/Delete';
// import VisibilityIcon from '@mui/icons-material/Visibility';
// import CloseIcon from '@mui/icons-material/Close';
// import { AssetService } from '../../API/HR Services/Asset.Service';
// import { EmployeService } from '../../API/HR Services/Employee.service';
// import { toast } from 'react-toastify';
// import FormField from '../../Components/FormField';

// const assetService = new AssetService();
// const employeeService = new EmployeService();

// const initialAssetData = {
//   category: '',
//   modelName: '',
//   manufacturer: '',
//   serialNumber: '',
//   allocatedTo: '', // Employee ObjectId
//   purchaseCost: '',
//   vendorName: '',
//   allocationDate: new Date().toISOString().split('T')[0],
//   warrantyExpiry: '',
//   force: false,
// };

// const Assets = () => {
//   const [assetData, setAssetData] = useState(initialAssetData);
//   const [assets, setAssets] = useState([]);
//   const [employees, setEmployees] = useState([]);
//   const [editId, setEditId] = useState(null);
//   const [view, setView] = useState('list'); // 'form' or 'list'
//   const [selectedAsset, setSelectedAsset] = useState(null);
//   const [confirmationModal, setConfirmationModal] = useState({
//     open: false,
//     message: '',
//     category: '',
//     serialNumber: '',
//     employeeName: '',
//   });

//   useEffect(() => {
//     fetchAssets();
//     fetchEmployees();
//   }, []);

//   const fetchAssets = async () => {
//     try {
//       const response = await assetService.getAssets();

//       const data = response?.data;
//       if (Array.isArray(data)) {
//         setAssets(data);
//       } else if (data && typeof data === 'object') {
//         setAssets([data]);
//       } else {
//         setAssets([]);
//       }
//     } catch (err) {
//       console.error('Error fetching assets:', err);
//       toast.error('Failed to fetch assets');
//       setAssets([]);
//     }
//   };

//   const fetchEmployees = async () => {
//     try {
//       const response = await employeeService.getEmploye();

//       const data = response;
//       if (Array.isArray(data)) {
//         setEmployees(data);
//       } else if (data && typeof data === 'object') {
//         setEmployees([data]);
//       } else {
//         setEmployees([]);
//       }
//     } catch (err) {
//       console.error('Error fetching employees:', err);
//       toast.error('Failed to fetch employees');
//       setEmployees([]);
//     }
//   };

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setAssetData((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     // Validate required fields
//     if (!assetData.category) {
//       toast.error('Please select a category');
//       return;
//     }
//     if (!assetData.modelName) {
//       toast.error('Please enter model name');
//       return;
//     }
//     if (!assetData.manufacturer) {
//       toast.error('Please enter manufacturer');
//       return;
//     }
//     if (!assetData.allocatedTo) {
//       toast.error('Please select an employee');
//       return;
//     }

//     // Prepare data with proper types
//     const payload = {
//       category: assetData.category,
//       modelName: assetData.modelName,
//       manufacturer: assetData.manufacturer,
//       serialNumber: assetData.serialNumber || '',
//       allocatedTo: assetData.allocatedTo, // Employee ObjectId
//       purchaseCost: Number(assetData.purchaseCost) || 0,
//       vendorName: assetData.vendorName || '',
//       allocationDate: assetData.allocationDate,
//       warrantyExpiry: assetData.warrantyExpiry || '',
//       force: assetData.force,
//     };

//     try {
//       if (editId) {
//         await assetService.updateAssets(editId, payload);
//         toast.success('Asset updated successfully!');
//         setEditId(null);
//       } else {
//         await assetService.addAssets(payload);
//         toast.success('Asset added successfully!');
//       }
//       setAssetData(initialAssetData);
//       await fetchAssets();
//       setView('list');
//     } catch (err) {
//       console.error('Full error:', err);
//       console.error('Error response:', err.response);

//       // Check if it's a conflict error (409 status)
//       if (
//         err.response?.status === 409 &&
//         err.response?.data?.message?.includes('already has')
//       ) {
//         // Get employee name for the confirmation modal
//         const selectedEmployee = employees.find(
//           (emp) => emp._id === assetData.allocatedTo
//         );
//         const employeeName =
//           selectedEmployee?.name ||
//           (selectedEmployee?.firstName
//             ? `${selectedEmployee.firstName} ${selectedEmployee.lastName || ''}`.trim()
//             : 'Unknown');

//         // Show confirmation modal
//         setConfirmationModal({
//           open: true,
//           message: `This person has already allocated this ${assetData.category} asset, are you want to allocate again this asset (${assetData.category}${assetData.serialNumber ? ` - ${assetData.serialNumber}` : ''})?`,
//           category: assetData.category,
//           serialNumber: assetData.serialNumber,
//           employeeName: employeeName,
//         });
//         return;
//       }

//       const errorMessage =
//         err.response?.data?.message ||
//         err.response?.data?.error ||
//         'Failed to save asset';
//       toast.error(errorMessage);
//     }
//   };

//   const handleEdit = (asset) => {
//     // Format dates for input fields
//     const formatDate = (dateString) => {
//       if (!dateString) return '';
//       return new Date(dateString).toISOString().split('T')[0];
//     };

//     // Extract employee _id from populated allocatedTo
//     const allocatedToId =
//       typeof asset.allocatedTo === 'object'
//         ? asset.allocatedTo?._id || ''
//         : asset.allocatedTo || '';

//     setAssetData({
//       category: asset.category || '',
//       modelName: asset.modelName || '',
//       manufacturer: asset.manufacturer || '',
//       serialNumber: asset.serialNumber || '',
//       allocatedTo: allocatedToId,
//       purchaseCost: asset.purchaseCost || '',
//       vendorName: asset.vendorName || '',
//       allocationDate: formatDate(asset.allocationDate),
//       warrantyExpiry: formatDate(asset.warrantyExpiry),
//       force: true,
//     });
//     setEditId(asset._id);
//     setView('form');
//   };

//   const handleDelete = async (id) => {
//     if (!window.confirm('Are you sure you want to delete this asset?')) return;
//     try {
//       await assetService.deleteAssets(id);
//       toast.success('Asset deleted successfully!');
//       fetchAssets();
//     } catch (err) {
//       console.error('Error deleting asset:', err.response?.data || err.message);
//       toast.error(err.response?.data?.message || 'Failed to delete asset');
//     }
//   };

//   const handleView = (asset) => {
//     setSelectedAsset(asset);
//   };

//   const handleClose = () => {
//     setSelectedAsset(null);
//   };

//   const handleConfirmationYes = async () => {
//     // Set force to true and retry the submission
//     setAssetData((prev) => ({ ...prev, force: true }));

//     // Close the confirmation modal
//     setConfirmationModal((prev) => ({ ...prev, open: false }));

//     // Retry the submission with force: true
//     const payload = {
//       category: assetData.category,
//       modelName: assetData.modelName,
//       manufacturer: assetData.manufacturer,
//       serialNumber: assetData.serialNumber || '',
//       allocatedTo: assetData.allocatedTo,
//       purchaseCost: Number(assetData.purchaseCost) || 0,
//       vendorName: assetData.vendorName || '',
//       allocationDate: assetData.allocationDate,
//       warrantyExpiry: assetData.warrantyExpiry || '',
//       force: true,
//     };

//     try {
//       if (editId) {
//         await assetService.updateAssets(editId, payload);
//         toast.success('Asset updated successfully!');
//         setEditId(null);
//       } else {
//         await assetService.addAssets(payload);
//         toast.success('Asset added successfully!');
//       }
//       setAssetData(initialAssetData);
//       await fetchAssets();
//       setView('list');
//     } catch (err) {
//       console.error('Error after confirmation:', err);
//       const errorMessage =
//         err.response?.data?.message ||
//         err.response?.data?.error ||
//         'Failed to save asset';
//       toast.error(errorMessage);
//     }
//   };

//   const handleConfirmationNo = () => {
//     // Close the confirmation modal without saving
//     setConfirmationModal((prev) => ({ ...prev, open: false }));
//     toast.info('Asset allocation cancelled');
//   };

//   // Category options
//   const categoryOptions = [
//     'Laptop',
//     'Mobile',
//     'Desktop',
//     'Furniture',
//     'Vehicle',
//     'Others',
//   ];

//   // List View
//   if (view === 'list') {
//     return (
//       <Box p={3}>
//         <Box
//           display="flex"
//           justifyContent="space-between"
//           alignItems="center"
//           mb={2}
//         >
//           <Typography variant="h5">Assets List</Typography>
//           <Button
//             variant="contained"
//             onClick={() => {
//               setView('form');
//               setAssetData(initialAssetData);
//               setEditId(null);
//             }}
//           >
//             Add New Asset
//           </Button>
//         </Box>
//         <TableContainer component={Paper}>
//           <Table>
//             <TableHead>
//               <TableRow>
//                 <TableCell>Asset ID</TableCell>
//                 <TableCell>Category</TableCell>
//                 <TableCell>Model Name</TableCell>
//                 <TableCell>Manufacturer</TableCell>
//                 <TableCell>Serial Number</TableCell>
//                 <TableCell>Allocated To</TableCell>
//                 <TableCell>Purchase Cost</TableCell>
//                 <TableCell>Actions</TableCell>
//               </TableRow>
//             </TableHead>
//             <TableBody>
//               {Array.isArray(assets) &&
//                 assets.map((asset) => (
//                   <TableRow key={asset._id}>
//                     <TableCell>{String(asset.assetId || '-')}</TableCell>
//                     <TableCell>{String(asset.category || '-')}</TableCell>
//                     <TableCell>{String(asset.modelName || '-')}</TableCell>
//                     <TableCell>{String(asset.manufacturer || '-')}</TableCell>
//                     <TableCell>{String(asset.serialNumber || '-')}</TableCell>
//                     <TableCell>
//                       {asset.allocatedTo?.name
//                         ? asset.allocatedTo.name
//                         : asset.allocatedTo?.firstName
//                           ? `${asset.allocatedTo.firstName} ${asset.allocatedTo.lastName || ''}`.trim()
//                           : String(asset.allocatedTo) || '-'}
//                     </TableCell>
//                     <TableCell>
//                       ₹{Number(asset.purchaseCost || 0).toFixed(2)}
//                     </TableCell>
//                     <TableCell>
//                       <IconButton
//                         onClick={() => handleView(asset)}
//                         color="info"
//                       >
//                         <VisibilityIcon />
//                       </IconButton>
//                       <IconButton
//                         onClick={() => handleEdit(asset)}
//                         color="primary"
//                       >
//                         <EditIcon />
//                       </IconButton>
//                       <IconButton
//                         onClick={() => handleDelete(asset._id)}
//                         color="error"
//                       >
//                         <DeleteIcon />
//                       </IconButton>
//                     </TableCell>
//                   </TableRow>
//                 ))}
//               {(!Array.isArray(assets) || assets.length === 0) && (
//                 <TableRow>
//                   <TableCell colSpan={8} align="center">
//                     No assets found
//                   </TableCell>
//                 </TableRow>
//               )}
//             </TableBody>
//           </Table>
//         </TableContainer>

//         {/* View Dialog - Shared between list and form views */}
//         <Dialog
//           open={!!selectedAsset}
//           onClose={handleClose}
//           maxWidth="lg"
//           fullWidth
//         >
//           <DialogTitle>
//             <Box
//               display="flex"
//               justifyContent="space-between"
//               alignItems="center"
//             >
//               <Typography variant="h6">Asset Details</Typography>
//               <IconButton onClick={handleClose} size="small">
//                 <CloseIcon />
//               </IconButton>
//             </Box>
//           </DialogTitle>
//           <DialogContent>
//             {selectedAsset && (
//               <Box sx={{ mt: 2 }}>
//                 {/* Basic Information */}
//                 <Card variant="outlined" sx={{ mb: 2, p: 2 }}>
//                   <Typography variant="h6" gutterBottom>
//                     Asset Information
//                   </Typography>
//                   <TableContainer>
//                     <Table>
//                       <TableBody>
//                         {[
//                           { label: 'Asset ID', value: selectedAsset.assetId },
//                           { label: 'Category', value: selectedAsset.category },
//                           {
//                             label: 'Model Name',
//                             value: selectedAsset.modelName,
//                           },
//                           {
//                             label: 'Manufacturer',
//                             value: selectedAsset.manufacturer,
//                           },
//                           {
//                             label: 'Serial Number',
//                             value: selectedAsset.serialNumber,
//                           },
//                           {
//                             label: 'Allocated To',
//                             value:
//                               typeof selectedAsset.allocatedTo === 'object'
//                                 ? selectedAsset.allocatedTo?.name ||
//                                   `${selectedAsset.allocatedTo?.firstName} ${selectedAsset.allocatedTo?.lastName || ''}`.trim()
//                                 : selectedAsset.allocatedTo,
//                           },
//                           {
//                             label: 'Purchase Cost',
//                             value: `₹${Number(selectedAsset.purchaseCost || 0).toFixed(2)}`,
//                           },
//                           {
//                             label: 'Vendor Name',
//                             value: selectedAsset.vendorName,
//                           },
//                           {
//                             label: 'Allocation Date',
//                             value: selectedAsset.allocationDate
//                               ? new Date(
//                                   selectedAsset.allocationDate
//                                 ).toLocaleDateString()
//                               : '-',
//                           },
//                           {
//                             label: 'Warranty Expiry',
//                             value: selectedAsset.warrantyExpiry
//                               ? new Date(
//                                   selectedAsset.warrantyExpiry
//                                 ).toLocaleDateString()
//                               : '-',
//                           },
//                           {
//                             label: 'Return Date',
//                             value: selectedAsset.returnDate
//                               ? new Date(
//                                   selectedAsset.returnDate
//                                 ).toLocaleDateString()
//                               : 'Active',
//                           },
//                           {
//                             label: 'Created At',
//                             value: selectedAsset.createdAt
//                               ? new Date(
//                                   selectedAsset.createdAt
//                                 ).toLocaleDateString()
//                               : '-',
//                           },
//                           {
//                             label: 'Updated At',
//                             value: selectedAsset.updatedAt
//                               ? new Date(
//                                   selectedAsset.updatedAt
//                                 ).toLocaleDateString()
//                               : '-',
//                           },
//                         ].map((field, index) => (
//                           <TableRow key={index}>
//                             <TableCell sx={{ fontWeight: 600, width: '40%' }}>
//                               {field.label}
//                             </TableCell>
//                             <TableCell>{field.value || '-'}</TableCell>
//                           </TableRow>
//                         ))}
//                       </TableBody>
//                     </Table>
//                   </TableContainer>
//                 </Card>
//               </Box>
//             )}
//           </DialogContent>
//           <DialogActions>
//             <Button onClick={handleClose} variant="contained" color="primary">
//               Close
//             </Button>
//           </DialogActions>
//         </Dialog>

//         {/* Confirmation Modal for Duplicate Allocation */}
//         <Dialog
//           open={confirmationModal.open}
//           onClose={handleConfirmationNo}
//           maxWidth="sm"
//           fullWidth
//         >
//           <DialogTitle>
//             <Typography variant="h6" color="warning.main">
//               ⚠️ Duplicate Asset Allocation
//             </Typography>
//           </DialogTitle>
//           <DialogContent>
//             <Typography variant="body1" sx={{ mt: 2 }}>
//               {confirmationModal.message}
//             </Typography>
//             <Box sx={{ mt: 2, p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
//               <Typography variant="body2" color="text.secondary">
//                 <strong>Employee:</strong> {confirmationModal.employeeName}
//               </Typography>
//               <Typography variant="body2" color="text.secondary">
//                 <strong>Category:</strong> {confirmationModal.category}
//               </Typography>
//               {confirmationModal.serialNumber && (
//                 <Typography variant="body2" color="text.secondary">
//                   <strong>Serial Number:</strong>{' '}
//                   {confirmationModal.serialNumber}
//                 </Typography>
//               )}
//             </Box>
//           </DialogContent>
//           <DialogActions>
//             <Button
//               onClick={handleConfirmationNo}
//               variant="outlined"
//               color="secondary"
//             >
//               No, Cancel
//             </Button>
//             <Button
//               onClick={handleConfirmationYes}
//               variant="contained"
//               color="warning"
//             >
//               Yes, Allocate Anyway
//             </Button>
//           </DialogActions>
//         </Dialog>
//       </Box>
//     );
//   }

//   // Form View
//   return (
//     <Box p={3}>
//       <Box
//         display="flex"
//         justifyContent="space-between"
//         alignItems="center"
//         mb={3}
//       >
//         <Typography variant="h5" sx={{ fontWeight: 600 }}>
//           {editId ? 'Update Asset' : 'Add Asset'}
//         </Typography>
//         <Button
//           variant="outlined"
//           onClick={() => setView('list')}
//           sx={{ minWidth: '150px' }}
//         >
//           View All Assets
//         </Button>
//       </Box>
//       <Paper elevation={3} sx={{ p: { xs: 2, sm: 3, md: 4 }, borderRadius: 2 }}>
//         <form onSubmit={handleSubmit}>
//           <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
//             {/* Category */}
//             <Grid item xs={12} sm={6} md={4}>
//               <FormField
//                 label="Category"
//                 name="category"
//                 value={assetData.category}
//                 onChange={handleChange}
//                 select
//                 required
//                 options={[
//                   { value: '', label: 'Select Category' },
//                   ...categoryOptions.map((cat) => ({ value: cat, label: cat })),
//                 ]}
//                 placeholder="Select category"
//               />
//             </Grid>

//             {/* Model Name */}
//             <Grid item xs={12} sm={6} md={4}>
//               <FormField
//                 label="Model Name"
//                 name="modelName"
//                 value={assetData.modelName}
//                 onChange={handleChange}
//                 required
//               />
//             </Grid>

//             {/* Manufacturer */}
//             <Grid item xs={12} sm={6} md={4}>
//               <FormField
//                 label="Manufacturer"
//                 name="manufacturer"
//                 value={assetData.manufacturer}
//                 onChange={handleChange}
//                 required
//               />
//             </Grid>

//             {/* Serial Number */}
//             <Grid item xs={12} sm={6} md={4}>
//               <FormField
//                 label="Serial Number"
//                 name="serialNumber"
//                 value={assetData.serialNumber}
//                 onChange={handleChange}
//               />
//             </Grid>

//             {/* Allocated To */}
//             <Grid item xs={12} sm={6} md={4}>
//               <FormField
//                 label="Allocated To"
//                 name="allocatedTo"
//                 value={assetData.allocatedTo}
//                 onChange={handleChange}
//                 select
//                 required
//                 options={[
//                   { value: '', label: 'Select Employee' },
//                   ...(employees.length === 0
//                     ? [
//                         {
//                           value: '',
//                           label: 'No employees found',
//                           disabled: true,
//                         },
//                       ]
//                     : employees.map((employee) => ({
//                         value: employee._id,
//                         label: `${employee.name || `${employee.firstName || ''} ${employee.lastName || ''}`.trim()}${
//                           employee.internalId
//                             ? ` (${employee.internalId})`
//                             : employee.employeeId
//                               ? ` (${employee.employeeId})`
//                               : ''
//                         }`,
//                       }))),
//                 ]}
//                 placeholder="Select Employee"
//               />
//             </Grid>

//             {/* Purchase Cost */}
//             <Grid item xs={12} sm={6} md={4}>
//               <FormField
//                 label="Purchase Cost"
//                 name="purchaseCost"
//                 value={assetData.purchaseCost}
//                 onChange={handleChange}
//                 type="number"
//                 placeholder="Enter amount in ₹"
//               />
//             </Grid>

//             {/* Vendor Name */}
//             <Grid item xs={12} sm={6} md={4}>
//               <FormField
//                 label="Vendor Name"
//                 name="vendorName"
//                 value={assetData.vendorName}
//                 onChange={handleChange}
//               />
//             </Grid>

//             {/* Allocation Date */}
//             <Grid item xs={12} sm={6} md={4}>
//               <FormField
//                 label="Allocation Date"
//                 name="allocationDate"
//                 value={assetData.allocationDate}
//                 onChange={handleChange}
//                 type="date"
//                 required
//               />
//             </Grid>

//             {/* Warranty Expiry */}
//             <Grid item xs={12} sm={6} md={4}>
//               <FormField
//                 label="Warranty Expiry"
//                 name="warrantyExpiry"
//                 value={assetData.warrantyExpiry}
//                 onChange={handleChange}
//                 type="date"
//               />
//             </Grid>
//           </Grid>

//           <Box
//             display="flex"
//             justifyContent="flex-end"
//             gap={2}
//             mt={{ xs: 3, sm: 4 }}
//             sx={{
//               borderTop: '1px solid #e0e0e0',
//               pt: 3,
//             }}
//           >
//             <Button
//               variant="outlined"
//               onClick={() => {
//                 setView('list');
//                 setAssetData(initialAssetData);
//                 setEditId(null);
//               }}
//               sx={{ minWidth: '120px' }}
//             >
//               Cancel
//             </Button>
//             <Button
//               type="submit"
//               variant="contained"
//               color="primary"
//               sx={{ minWidth: '120px' }}
//             >
//               {editId ? 'Update Asset' : 'Save Asset'}
//             </Button>
//           </Box>
//         </form>
//       </Paper>

//       {/* Confirmation Modal for Duplicate Allocation */}
//       <Dialog
//         open={confirmationModal.open}
//         onClose={handleConfirmationNo}
//         maxWidth="sm"
//         fullWidth
//       >
//         <DialogTitle>
//           <Typography variant="h6" color="warning.main">
//             ⚠️ Duplicate Asset Allocation
//           </Typography>
//         </DialogTitle>
//         <DialogContent>
//           <Typography variant="body1" sx={{ mt: 2 }}>
//             {confirmationModal.message}
//           </Typography>
//           <Box sx={{ mt: 2, p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
//             <Typography variant="body2" color="text.secondary">
//               <strong>Employee:</strong> {confirmationModal.employeeName}
//             </Typography>
//             <Typography variant="body2" color="text.secondary">
//               <strong>Category:</strong> {confirmationModal.category}
//             </Typography>
//             {confirmationModal.serialNumber && (
//               <Typography variant="body2" color="text.secondary">
//                 <strong>Serial Number:</strong> {confirmationModal.serialNumber}
//               </Typography>
//             )}
//           </Box>
//         </DialogContent>
//         <DialogActions>
//           <Button
//             onClick={handleConfirmationNo}
//             variant="outlined"
//             color="secondary"
//           >
//             No, Cancel
//           </Button>
//           <Button
//             onClick={handleConfirmationYes}
//             variant="contained"
//             color="warning"
//           >
//             Yes, Allocate Anyway
//           </Button>
//         </DialogActions>
//       </Dialog>
//     </Box>
//   );
// };

// export default Assets;


// import React, { useState } from 'react';
import {
  Box,
  Button,
  Divider,
  Grid,
  MenuItem,
  Paper,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
} from '@mui/material';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import CompanyList from '../../components/SuperAdmin/CompanyList';
import { useCompany } from '../../hooks/SuperAdmin/useCompany';

const steps = ['Company Details', 'Compliance & Documents', 'Employee Details'];


const labelSx = { fontWeight: 600, mb: 0.5, display: 'block' };
const fieldSx = () => ({
  width: '100%',
  '& .MuiInputBase-root': { height: 44 },
  '& .MuiOutlinedInput-input': { padding: '10px' },
});

const LabeledField = ({ label, children }) => (
  <Grid item xs={12} sm={6} md={4}>
    <Typography variant="body2" sx={labelSx}>
      {label}
    </Typography>
    {children}
  </Grid>
);

const CompanyManagement = () => {
  const [view, setView] = useState('form');
  const [activeStep, setActiveStep] = useState(0);
  const {
    companyData,
    setCompanyData,
    editId,
    handleChange,
    handleSubmit,
    handleEdit,
    resetForm,
    deleteCompany,
    toggleCompanyStatus, 
    queries: { plans, states, districts, countryCodes, companies },
    loading,
  } = useCompany();

  const handleNext = () => setActiveStep((prev) => prev + 1);
  const handleBack = () => setActiveStep((prev) => Math.max(prev - 1, 0));

  const handleStateChange = (e) => {
    const { value } = e.target;
    setCompanyData((prev) => ({
      ...prev,
      state: value,
      townCityDistrict: '',
    }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (activeStep === steps.length - 1) {
      handleSubmit(e);
      return;
    }
    handleNext();
  };

  const startNewCompany = () => {
    resetForm();
    setActiveStep(0);
    setView('form');
  };

  const renderCompanyBasics = () => (
    <Grid container spacing={2} rowSpacing={3}>
     <LabeledField label="Code">
  <TextField
    name="code"
    value={companyData.code || ''}
    InputProps={{ readOnly: true }}
  />
</LabeledField>


      <LabeledField label="CIN">
        <TextField
          name="cin"
          value={companyData.cin}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Company Name">
        <TextField
          name="name"
          value={companyData.name}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Type of Company">
        <TextField
          select
          name="typeOfCompany"
          value={companyData.typeOfCompany}
          onChange={handleChange}
          sx={fieldSx()}
        >
          <MenuItem value="">Select</MenuItem>
          <MenuItem value="Proprietorship">Proprietorship</MenuItem>
          <MenuItem value="Partnership">Partnership</MenuItem>
          <MenuItem value="Private Limited">Private Limited</MenuItem>
          <MenuItem value="Public Limited">Public Limited</MenuItem>
          <MenuItem value="LLP">LLP</MenuItem>
        </TextField>
      </LabeledField>
      {/* <LabeledField label="Registration Year">
        <TextField
          name="registrationYear"
          value={companyData.registrationYear}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField> */}
      <LabeledField label="Registration No">
        <TextField
          name="registrationNo"
          value={companyData.registrationNo}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      {/* <LabeledField label="Branch / Division">
        <TextField
          name="branchOrDivision"
          value={companyData.branchOrDivision}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField> */}
    </Grid>
  );

  const renderAddress = () => (
    <Grid container spacing={2} rowSpacing={3} sx={{ mt: -2 }}>
      <LabeledField label="Address">
        <TextField
          name="flat"
          value={companyData.flat}
          onChange={handleChange}
          multiline
          minRows={1}
          sx={{
            ...fieldSx(),
            width: '300px',
            '& .MuiInputBase-root': { height: 'auto' }
          }}
        />

      </LabeledField>
      {/* <LabeledField label="Premise / Building">
        <TextField
          name="premiseOrBuilding"
          value={companyData.premiseOrBuilding}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Road / Street / Lane">
        <TextField
          name="roadStreetLane"
          value={companyData.roadStreetLane}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Area / Location">
        <TextField
          name="areaLocation"
          value={companyData.areaLocation}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField> */}

      <LabeledField label="State">
        <TextField
          select
          name="state"
          value={companyData.state}
          onChange={handleStateChange}
          sx={fieldSx()}
        >
          {states.length ? (
            states.map((st) => (
              <MenuItem key={st.stateCode} value={st.stateCode}>
                {st.stateName}
              </MenuItem>
            ))
          ) : (
            <MenuItem disabled>Loading states...</MenuItem>
          )}
        </TextField>
      </LabeledField>
      {/* <LabeledField label="District">
        <TextField
          select
          name="townCityDistrict"
          value={companyData.townCityDistrict}
          onChange={handleChange}
          sx={fieldSx()}
        >
          {districts.length ? (
            districts.map((district) => (
              <MenuItem key={district} value={district}>
                {district}
              </MenuItem>
            ))
          ) : (
            <MenuItem disabled>Select a state first</MenuItem>
          )}
        </TextField>
      </LabeledField> */}
      {/* <LabeledField label="Pincode">
        <TextField
          name="pincode"
          value={companyData.pincode}
          onChange={(e) => {
            const value = e.target.value.replace(/\D/g, ""); // Only numbers
            if (value.length <= 6) {
              handleChange({
                target: {
                  name: "pincode",
                  value: value
                }
              });
            }
          }}
          inputProps={{
            maxLength: 6,
            inputMode: "numeric",
            pattern: "[0-9]*"
          }}
          sx={{
            ...fieldSx(),
            width: "100px"
          }}
          error={
            companyData.pincode.length > 0 &&
            companyData.pincode.length !== 6
          }
          helperText={
            companyData.pincode.length > 0 &&
              companyData.pincode.length !== 6
              ? "Enter 6 digit pincode"
              : ""
          }
        />
      </LabeledField> */}

      <LabeledField label={
        <>
          Phone <span style={{ color: "red" }}>*</span>
        </>
      }>
        <TextField
          name="phone"
          value={companyData.phone}
          onChange={(e) => {
            const value = e.target.value.replace(/\D/g, ""); // Only digits
            if (value.length <= 10) {
              handleChange({
                target: {
                  name: "phone",
                  value: value
                }
              });
            }
          }}
          sx={fieldSx()}
          inputProps={{
            maxLength: 10,
            inputMode: "numeric",
            pattern: "[0-9]*"
          }}
          error={
            companyData.phone.length > 0 &&
            companyData.phone.length !== 10
          }
          helperText={
            companyData.phone.length > 0 &&
              companyData.phone.length !== 10
              ? "Enter 10 digit mobile number"
              : ""
          }
        />
      </LabeledField>


      <LabeledField label={
        <>
          Email <span style={{ color: "red" }}>*</span>
        </>
      }>
        <TextField
          name="email"
          value={companyData.email}
          onChange={handleChange}
          sx={fieldSx()}
          type="email"
          error={
            companyData.email.length > 0 &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(companyData.email)
          }
          helperText={
            companyData.email.length > 0 &&
              !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(companyData.email)
              ? "Enter valid email address"
              : ""
          }
        />
      </LabeledField>

    </Grid>
  );

  // const renderContact = () => (
  //   <Grid container spacing={2} rowSpacing={3} sx={{ mt: 1 }}>
  //     <LabeledField label="Country Code">
  //       <TextField
  //         select
  //         name="countryCode"
  //         value={companyData.countryCode}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       >
  //         {countryCodes.map((code) => (
  //           <MenuItem key={code._id} value={code.dialCode}>
  //             +{code.dialCode}
  //           </MenuItem>
  //         ))}
  //       </TextField>
  //     </LabeledField>
  //     <LabeledField label="Phone">
  //       <TextField
  //         name="phone"
  //         value={companyData.phone}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField>
  //     <LabeledField label="Email">
  //       <TextField
  //         name="email"
  //         value={companyData.email}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField>
  //     <LabeledField label="Website">
  //       <TextField
  //         name="website"
  //         value={companyData.website}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField>
  //     <LabeledField label="Bank Name">
  //       <TextField
  //         name="bankName"
  //         value={companyData.bankName}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField>
  //     <LabeledField label="Account Number">
  //       <TextField
  //         name="accountNumber"
  //         value={companyData.accountNumber}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField>
  //   </Grid>
  // );

  const renderTax = () => (
    <Grid container spacing={2} rowSpacing={3} sx={{ mt: -2 }}>
      <LabeledField label={
        <>
          PAN <span style={{ color: "red" }}>*</span>
        </>
      }>
        <TextField
          name="pan"
          value={companyData.pan}
          onChange={(e) => {
            const value = e.target.value.toUpperCase(); // Force uppercase
            if (value.length <= 10) {
              handleChange({
                target: {
                  name: "pan",
                  value: value
                }
              });
            }
          }}
          sx={fieldSx()}
          inputProps={{
            maxLength: 10
          }}
          error={
            companyData.pan.length > 0 &&
            !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(companyData.pan)
          }
          helperText={
            companyData.pan.length > 0 &&
              !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(companyData.pan)
              ? "Enter valid PAN (ABCDE1234F)"
              : ""
          }
        />
      </LabeledField>

      <LabeledField label="TAN">
        <TextField
          name="tan"
          value={companyData.tan}
          onChange={(e) => {
            const value = e.target.value
              .toUpperCase()
              .replace(/[^A-Z0-9]/g, ""); // Allow only alphanumeric

            if (value.length <= 10) {
              handleChange({
                target: {
                  name: "tan",
                  value: value
                }
              });
            }
          }}
          sx={fieldSx()}
          inputProps={{
            maxLength: 10
          }}
          error={
            companyData.tan.length > 0 &&
            !/^[A-Z]{4}[0-9]{5}[A-Z]$/.test(companyData.tan)
          }
          helperText={
            companyData.tan.length > 0 &&
              !/^[A-Z]{4}[0-9]{5}[A-Z]$/.test(companyData.tan)
              ? "Enter valid TAN (ABCD12345E)"
              : ""
          }
        />
      </LabeledField>

      <LabeledField label="GSTIN">
        <TextField
          name="gstin"
          value={companyData.gstin}
          onChange={(e) => {
            const value = e.target.value
              .toUpperCase()
              .replace(/[^A-Z0-9]/g, ""); // Allow only alphanumeric

            if (value.length <= 15) {
              handleChange({
                target: {
                  name: "gstin",
                  value: value
                }
              });
            }
          }}
          sx={fieldSx()}
          inputProps={{
            maxLength: 15
          }}
          error={
            companyData.gstin.length > 0 &&
            !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/.test(companyData.gstin)
          }
          helperText={
            companyData.gstin.length > 0 &&
              !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/.test(companyData.gstin)
              ? "Enter valid GSTIN (Example: 27ABCDE1234F1Z5)"
              : ""
          }
        />
      </LabeledField>

      <LabeledField label="Type of Deductor">
        <TextField
          select
          name="typeOfDeductor"
          value={companyData.typeOfDeductor}
          onChange={handleChange}
          sx={fieldSx()}
        >
          <MenuItem value="">Select</MenuItem>
          <MenuItem value="Government">Government</MenuItem>
          <MenuItem value="Union Government">Union Government</MenuItem>
          <MenuItem value="Other">Other</MenuItem>
        </TextField>
      </LabeledField>
      <LabeledField label="TDS Circle">
        <TextField
          name="tdsCircle"
          value={companyData.tdsCircle}
          onChange={(e) => {
            const value = e.target.value
              .toUpperCase()
              .replace(/[^A-Z0-9-]/g, ""); // Allow only A-Z, 0-9, -

            if (value.length <= 15) {
              handleChange({
                target: {
                  name: "tdsCircle",
                  value: value
                }
              });
            }
          }}
          sx={fieldSx()}
          inputProps={{
            maxLength: 15
          }}
          error={
            companyData.tdsCircle.length > 0 &&
            !/^[A-Z0-9-]{3,15}$/.test(companyData.tdsCircle)
          }
          helperText={
            companyData.tdsCircle.length > 0 &&
              !/^[A-Z0-9-]{3,15}$/.test(companyData.tdsCircle)
              ? "Enter valid TDS Circle (Ex: MUM-WD-01)"
              : ""
          }
        />
      </LabeledField>
      <LabeledField label="AIN of PAO / TO / CDDO">
        <TextField
          name="ainOfPAO_TO_CDDO"
          value={companyData.ainOfPAO_TO_CDDO}
          onChange={(e) => {
            const value = e.target.value.replace(/\D/g, ""); // Only numbers

            if (value.length <= 7) {
              handleChange({
                target: {
                  name: "ainOfPAO_TO_CDDO",
                  value: value
                }
              });
            }
          }}
          sx={fieldSx()}
          inputProps={{
            maxLength: 7,
            inputMode: "numeric",
            pattern: "[0-9]*"
          }}
          error={
            companyData.ainOfPAO_TO_CDDO.length > 0 &&
            companyData.ainOfPAO_TO_CDDO.length !== 7
          }
          helperText={
            companyData.ainOfPAO_TO_CDDO.length > 0 &&
              companyData.ainOfPAO_TO_CDDO.length !== 7
              ? "Enter valid 7 digit AIN number"
              : ""
          }
        />
      </LabeledField>

    </Grid>
  );

  const renderStep1 = () => (
    <Box display="flex" flexDirection="column" gap={3}>
      <Typography variant="h6" fontWeight={700}>
        Company Basics
      </Typography>
      {renderCompanyBasics()}
      <Divider sx={{ my: 2 }} />
      <Typography variant="h6" fontWeight={700} sx={{ mt: -4 }}>
        Address & Contact
      </Typography>
      {/* {renderAddress()}
      <Divider sx={{ my: 2 }} />
      <Typography variant="h6" fontWeight={700}>
        Contact & Banking
      </Typography> */}
      {renderAddress()}
      <Divider sx={{ my: 2 }} />
      <Typography variant="h6" fontWeight={700} mt={-4}>
        Tax & Registration
      </Typography>
      {renderTax()}
      <Divider sx={{ my: 2 }} />
      <Grid container spacing={2} rowSpacing={3} sx={{ mt: -2 }}>
        <LabeledField label="Plan">
          <TextField
            select
            name="plan"
            value={companyData.plan}
            onChange={handleChange}
            sx={fieldSx()}
          >
            <MenuItem value="">Select Plan</MenuItem>
            {plans.map((p) => (
              <MenuItem key={p._id} value={p._id}>
                {p.planName}
              </MenuItem>
            ))}
          </TextField>
        </LabeledField>
        <LabeledField label="Leave Setup Type">
          <TextField
            select
            name="leaveSetupType"
            value={companyData.leaveSetupType}
            onChange={handleChange}
            sx={fieldSx()}
          >
            <MenuItem value="">Select</MenuItem>
            <MenuItem value="Financial Year">Financial Year</MenuItem>
            <MenuItem value="Regular Year">Regular Year</MenuItem>
          </TextField>
        </LabeledField>
        <LabeledField label="Responsible Person">
          <TextField
            name="responsiblePerson"
            value={companyData.responsiblePerson}
            onChange={handleChange}
            sx={fieldSx()}
          />
        </LabeledField>
        <LabeledField label="Logo">
          <Button
            variant="outlined"
            component="label"
            sx={{ width: 240, height: 44 }}
          >
            Choose File
            <input type="file" hidden name="logo" onChange={handleChange} />
          </Button>
          {companyData.logo instanceof File && (
            <Typography variant="caption" display="block" mt={0.5}>
              {companyData.logo.name}
            </Typography>
          )}
        </LabeledField>
        <LabeledField label="Principal Employer Name">
          <TextField
            name="principleEmployerName"
            value={companyData.principleEmployerName}
            onChange={handleChange}
            sx={fieldSx()}
          />
        </LabeledField>
        <LabeledField label="Principal Employer Address">
          <TextField
            name="principleEmployerAddress"
            value={companyData.principleEmployerAddress}
            onChange={handleChange}
            multiline
            minRows={1}
            sx={{
              ...fieldSx(),
              width: '250px',
              '& .MuiInputBase-root': { height: 'auto' }
            }}
          />
        </LabeledField>
      </Grid>
    </Box>
  );

  // const renderStep2 = () => (
  //   <Grid container spacing={2} rowSpacing={3}>
  //     <LabeledField label="Establishment Code">
  //       <TextField
  //         name="establishmentCode"
  //         value={companyData.establishmentCode}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField>
  //     {/* <LabeledField label="Region Code">
  //       <TextField
  //         name="regionCode"
  //         value={companyData.regionCode}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="Office Code">
  //       <TextField
  //         name="officeCode"
  //         value={companyData.officeCode}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="Extension Code">
  //       <TextField
  //         name="extensionCode"
  //         value={companyData.extensionCode}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="EST ID">
  //       <TextField
  //         name="estId"
  //         value={companyData.estId}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="From Year">
  //       <TextField
  //         name="fromYear"
  //         value={companyData.fromYear}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="To Year">
  //       <TextField
  //         name="toYear"
  //         value={companyData.toYear}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="PF Number">
  //       <TextField
  //         name="pfNumber"
  //         value={companyData.pfNumber}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="PF Coverage Date">
  //       <TextField
  //         type="date"
  //         name="pfCoverageDate"
  //         value={companyData.pfCoverageDate}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //         InputLabelProps={{ shrink: true }}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="ESIC Number">
  //       <TextField
  //         name="esicNumber"
  //         value={companyData.esicNumber}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="ESIC Coverage Date">
  //       <TextField
  //         type="date"
  //         name="esicCoverageDate"
  //         value={companyData.esicCoverageDate}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //         InputLabelProps={{ shrink: true }}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="PT Reg Certificate Number">
  //       <TextField
  //         name="ptRegCertificateNumber"
  //         value={companyData.ptRegCertificateNumber}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="PT Enr Certificate Number">
  //       <TextField
  //         name="ptEnrCertificateNumber"
  //         value={companyData.ptEnrCertificateNumber}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="LWF Reg Number">
  //       <TextField
  //         name="lwfRegNumber"
  //         value={companyData.lwfRegNumber}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     {/* <LabeledField label="Labour Identification No">
  //       <TextField
  //         name="labourIdentificationNo"
  //         value={companyData.labourIdentificationNo}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}
  //     <LabeledField label="PF Contribution">
  //       <TextField
  //         name="pfContribution"
  //         value={companyData.pfContribution || "12.000"}
  //         onChange={(e) => {
  //           const value = e.target.value.replace(/[^0-9.]/g, "");

  //           // Allow only one decimal
  //           if ((value.match(/\./g) || []).length <= 1) {
  //             handleChange({
  //               target: {
  //                 name: "pfContribution",
  //                 value
  //               }
  //             });
  //           }
  //         }}
  //         sx={fieldSx()}
  //         inputProps={{
  //           maxLength: 6
  //         }}
  //         InputProps={{
  //           endAdornment: <span style={{ marginLeft: 6 }}>%</span>
  //         }}
  //       />
  //     </LabeledField>

  //     <LabeledField label="Employer %">
  //       <TextField
  //         name="emprPercentage"
  //         value={companyData.emprPercentage || "8.330"}
  //         onChange={(e) => {
  //           const value = e.target.value.replace(/[^0-9.]/g, "");

  //           // Allow only one decimal point
  //           if ((value.match(/\./g) || []).length <= 1) {
  //             handleChange({
  //               target: {
  //                 name: "emprPercentage",
  //                 value
  //               }
  //             });
  //           }
  //         }}
  //         sx={fieldSx()}
  //         inputProps={{
  //           maxLength: 6
  //         }}
  //         InputProps={{
  //           endAdornment: <span style={{ marginLeft: 6 }}>%</span>
  //         }}
  //       />
  //     </LabeledField>
  //     <LabeledField label="Employee %">
  //       <TextField
  //         name="emplPercentage"
  //         value={companyData.emplPercentage || "0.000"}
  //         onChange={(e) => {
  //           const value = e.target.value.replace(/[^0-9.]/g, "");

  //           // Allow only one decimal point
  //           if ((value.match(/\./g) || []).length <= 1) {
  //             handleChange({
  //               target: {
  //                 name: "emplPercentage",
  //                 value
  //               }
  //             });
  //           }
  //         }}
  //         sx={fieldSx()}
  //         inputProps={{
  //           maxLength: 6
  //         }}
  //         InputProps={{
  //           endAdornment: <span style={{ marginLeft: 6 }}>%</span>
  //         }}
  //       />
  //     </LabeledField>
  //     <LabeledField label="A/C 2">
  //       <TextField
  //         name="account2"
  //         value={companyData.account2 || "0.50"}
  //         onChange={(e) => {
  //           const value = e.target.value.replace(/[^0-9.]/g, "");

  //           // Allow only one decimal
  //           if ((value.match(/\./g) || []).length <= 1) {
  //             handleChange({
  //               target: {
  //                 name: "account2",
  //                 value
  //               }
  //             });
  //           }
  //         }}
  //         sx={fieldSx()}
  //         inputProps={{
  //           maxLength: 5
  //         }}
  //       />
  //     </LabeledField>

  //     <LabeledField label="A/C 21">
  //       <TextField
  //         name="account21"
  //         value={companyData.account21 || "0.500"}
  //         onChange={(e) => {
  //           const value = e.target.value.replace(/[^0-9.]/g, "");

  //           // Allow only one decimal
  //           if ((value.match(/\./g) || []).length <= 1) {
  //             handleChange({
  //               target: {
  //                 name: "account21",
  //                 value
  //               }
  //             });
  //           }
  //         }}
  //         sx={fieldSx()}
  //         inputProps={{
  //           maxLength: 6
  //         }}
  //       />
  //     </LabeledField>

  //     <LabeledField label="A/C 22">
  //       <TextField
  //         name="account22"
  //         value={companyData.account22 || "0.00"}
  //         onChange={(e) => {
  //           const value = e.target.value.replace(/[^0-9.]/g, "");

  //           // Allow only one decimal point
  //           if ((value.match(/\./g) || []).length <= 1) {
  //             handleChange({
  //               target: {
  //                 name: "account22",
  //                 value
  //               }
  //             });
  //           }
  //         }}
  //         sx={fieldSx()}
  //         inputProps={{
  //           maxLength: 5
  //         }}
  //       />
  //     </LabeledField>
  //     <LabeledField label="Retirement Age">
  //       <TextField
  //         name="retirementAge"
  //         value={companyData.retirementAge || "58"}
  //         onChange={(e) => {
  //           const value = e.target.value.replace(/\D/g, ""); // Only digits

  //           // Allow typing freely (max 2 digits)
  //           if (value.length <= 2) {
  //             handleChange({
  //               target: {
  //                 name: "retirementAge",
  //                 value
  //               }
  //             });
  //           }
  //         }}
  //         onBlur={(e) => {
  //           const num = Number(e.target.value);

  //           // Validate when user leaves input
  //           if (num < 18 || num > 70) {
  //             handleChange({
  //               target: {
  //                 name: "retirementAge",
  //                 value: "58" // Reset to default if invalid
  //               }
  //             });
  //           }
  //         }}
  //         sx={fieldSx()}
  //         inputProps={{
  //           maxLength: 2,
  //           inputMode: "numeric",
  //           pattern: "[0-9]*"
  //         }}
  //       />
  //     </LabeledField>
  //     <LabeledField label="Pension Salary Limit">
  //       <TextField
  //         name="pensionSalaryLimit"
  //         value={companyData.pensionSalaryLimit || "1500"}
  //         onChange={(e) => {
  //           const value = e.target.value.replace(/\D/g, ""); // Only digits

  //           // Allow editing (max 5 digits)
  //           if (value.length <= 5) {
  //             handleChange({
  //               target: {
  //                 name: "pensionSalaryLimit",
  //                 value
  //               }
  //             });
  //           }
  //         }}
  //         sx={fieldSx()}
  //         inputProps={{
  //           maxLength: 5,
  //           inputMode: "numeric",
  //           pattern: "[0-9]*"
  //         }}
  //       />
  //     </LabeledField>

  //     <LabeledField label="Employer PF Salary Limit">
  //       <TextField
  //         type="number"
  //         name="salaryLimit"
  //         value={companyData.salaryLimit}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField>
  //     {/* <LabeledField label="PF Salary Limit">
  //       <TextField
  //         type="number"
  //         name="pfSalaryLimit"
  //         value={companyData.pfSalaryLimit}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField> */}


  //     <LabeledField label="Group No">
  //       <TextField
  //         name="groupNo"
  //         value={companyData.groupNo}
  //         onChange={handleChange}
  //         sx={fieldSx()}
  //       />
  //     </LabeledField>
  //     <LabeledField label="Upload Document">
  //       <Button
  //         variant="outlined"
  //         component="label"
  //         sx={{ width: 240, height: 44 }}
  //       >
  //         Choose File
  //         <input
  //           type="file"
  //           hidden
  //           name="documentUpload"
  //           onChange={handleChange}
  //         />
  //       </Button>
  //       {companyData.documentUpload instanceof File && (
  //         <Typography variant="caption" display="block" mt={0.5}>
  //           {companyData.documentUpload.name}
  //         </Typography>
  //       )}
  //     </LabeledField>
  //   </Grid>
  // );

  const renderStep3 = () => (
    <Grid container spacing={2} rowSpacing={3}>
      <LabeledField label="Authorized Person Name">
        <TextField
          name="authorizedPersonName"
          value={companyData.authorizedPersonName}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Designation">
        <TextField
          select
          name="designation"
          value={companyData.designation}
          onChange={handleChange}
          sx={fieldSx()}
        >
          <MenuItem value="">Select Designation</MenuItem>
          <MenuItem value="Owner">Owner</MenuItem>
          <MenuItem value="Partner">Partner</MenuItem>
          <MenuItem value="Director">Director</MenuItem>
          <MenuItem value="Other">Other</MenuItem>
        </TextField>
      </LabeledField>

      <LabeledField label="Date of Birth">
        <TextField
          type="date"
          name="dateOfBirth"
          value={companyData.dateOfBirth}
          onChange={handleChange}
          sx={fieldSx()}
          InputLabelProps={{ shrink: true }}
        />
      </LabeledField>
      <LabeledField label="Sex">
        <TextField
          select
          name="sex"
          value={companyData.sex}
          onChange={handleChange}
          sx={fieldSx()}
        >
          <MenuItem value="Male">Male</MenuItem>
          <MenuItem value="Female">Female</MenuItem>
          <MenuItem value="Other">Other</MenuItem>
        </TextField>
      </LabeledField>
      {/* <LabeledField label="Authorized Email">
        <TextField
          name="authPersonEmail"
          value={companyData.authPersonEmail}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField> */}
      {/* <LabeledField label="Authorized PAN">
        <TextField
          name="authPersonPAN"
          value={companyData.authPersonPAN}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField> */}
      <LabeledField label="Country Code (Authorized)">
        <TextField
          select
          name="authPersonCountryCode"
          value={companyData.authPersonCountryCode}
          onChange={handleChange}
          sx={fieldSx()}

        >
          {countryCodes.map((code) => (
            <MenuItem key={code._id} value={code.dialCode}>
              +{code.dialCode}
            </MenuItem>
          ))}
        </TextField>
      </LabeledField>
    <LabeledField label="Authorized Phone">
  <TextField
    name="authPersonPhone"
    value={companyData.authPersonPhone}
    onChange={(e) => {
      const value = e.target.value.replace(/\D/g, ''); // only digits
      if (value.length <= 10) {
        setCompanyData({
          ...companyData,
          authPersonPhone: value
        });
      }
    }}
    error={
      companyData.authPersonPhone &&
      !/^[6-9]\d{9}$/.test(companyData.authPersonPhone)
    }
    helperText={
      companyData.authPersonPhone &&
      !/^[6-9]\d{9}$/.test(companyData.authPersonPhone)
        ? 'Enter valid 10-digit mobile number'
        : ''
    }
    inputProps={{
      maxLength: 10,
      inputMode: 'numeric',
      pattern: '[0-9]*'
    }}
    sx={fieldSx()}
  />
</LabeledField>

      {/* <LabeledField label="Flat">
        <TextField
          name="authPersonFlat"
          value={companyData.authPersonFlat}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Premise / Building">
        <TextField
          name="authPersonPremiseOrBuilding"
          value={companyData.authPersonPremiseOrBuilding}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Road / Street / Lane">
        <TextField
          name="authPersonRoadStreetLane"
          value={companyData.authPersonRoadStreetLane}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Area / Location">
        <TextField
          name="authPersonAreaLocation"
          value={companyData.authPersonAreaLocation}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Town / City / District">
        <TextField
          name="authPersonTownCityDistrict"
          value={companyData.authPersonTownCityDistrict}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField> */}

        {/* <LabeledField label="Address">
        <TextField
          name="authPersonAreaLocation"
          value={companyData.authPersonAreaLocation}
          onChange={handleChange}
          multiline
          minRows={1}
          sx={{
            ...fieldSx(),
            width: '300px',
            '& .MuiInputBase-root': { height: 'auto' }
          }}
        />

      </LabeledField> */}
      <LabeledField label="State">
        <TextField
          name="authPersonState"
          value={companyData.authPersonState}
          onChange={handleChange}
          sx={fieldSx()}
        />
      </LabeledField>
      <LabeledField label="Pincode">
  <TextField
    name="authPersonPincode"
    value={companyData.authPersonPincode}
    onChange={(e) => {
      const value = e.target.value.replace(/\D/g, ''); // only numbers
      if (value.length <= 6) {
        setCompanyData({
          ...companyData,
          authPersonPincode: value
        });
      }
    }}
    error={
      companyData.authPersonPincode &&
      !/^\d{6}$/.test(companyData.authPersonPincode)
    }
    helperText={
      companyData.authPersonPincode &&
      !/^\d{6}$/.test(companyData.authPersonPincode)
        ? 'Enter valid 6-digit pincode'
        : ''
    }
    inputProps={{
      maxLength: 6,
      inputMode: 'numeric',
      pattern: '[0-9]*'
    }}
    sx={fieldSx()}
  />
</LabeledField>

    </Grid>
  );

  if (view === 'list') {
    return (
      <>
        <CompanyList
          companies={companies}
          isLoading={loading.isCompaniesLoading}
          onAddNew={startNewCompany}
          onEdit={(company) => {
            handleEdit(company);
            setActiveStep(0);
            setView('form');
          }}
          onDelete={deleteCompany}
          onToggleStatus={toggleCompanyStatus} 
        />
        <ToastContainer position="top-right" autoClose={3000} />
      </>
    );
  }

  return (
    <Box p={3} sx={{ mt: -4, mr: -4, ml: -4 }}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
       {/* <Box
  display="flex"
  justifyContent="space-between"
  alignItems="center"
  mb={2}
>
  <Typography variant="h4" fontWeight='bold'>
    {editId ? 'Update Company' : 'Add Company'} - {steps[activeStep]}
  </Typography>

  
</Box> */}


        <Button variant="outlined" onClick={() => setView('list')}>
          View All Companies
        </Button>
      </Box>
      <Paper elevation={3} sx={{ p: 3 }}>
        <Stepper activeStep={activeStep} sx={{ mb: 3 }}>
          {steps.map((label, index) => (
            <Step key={label}>
              <StepLabel
                onClick={() => setActiveStep(index)}
                sx={{ cursor: 'pointer' }}
              >
                {label}
              </StepLabel>
            </Step>
          ))}
        </Stepper>

        <form onSubmit={handleFormSubmit} noValidate>
          {activeStep === 0 && renderStep1()}
          {/* {activeStep === 1 && renderStep2()} */}
          {activeStep === 2 && renderStep1()}

          <Box mt={4} display="flex" justifyContent="space-between">
            <Button
              disabled={activeStep === 0}
              variant="outlined"
              onClick={handleBack}
            >
              Back
            </Button>

            <Box display="flex" gap={1}>
              {editId && (
                <Button variant="text" onClick={resetForm}>
                  Cancel Edit
                </Button>
              )}
              <Button
                variant="contained"
                color="primary"
                type="submit"
                disabled={loading.isSaving}
              >
                {activeStep === steps.length - 1
                  ? editId
                    ? 'Update Company'
                    : 'Submit'
                  : 'Next'}
              </Button>
            </Box>
          </Box>
        </form>
      </Paper>
      <ToastContainer position="top-right" autoClose={3000} />
    </Box>
  );
};

export default CompanyManagement;
