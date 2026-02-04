import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Card,
  CardContent,
  Grid,
  IconButton, Paper
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { PlanService } from '../../API/SuperAdmin/PlanSubcription.Service';
import { MenuItem } from "@mui/material";
import { toast, ToastContainer} from 'react-toastify';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';

const planService = new PlanService();

const PlanSubscription = () => {
  const [plans, setPlans] = useState([]);
  const [formData, setFormData] = useState({
    planName: '',
    validity: '',
    amount: '',
      billingType: "",
    features: '',
  });
  const [editId, setEditId] = useState(null);
const [openDialog, setOpenDialog] = useState(false);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await planService.getPlans();
      console.log('Plans response:', response);
      const plansArray = response?.data || response;
      setPlans(Array.isArray(plansArray) ? plansArray : []);
    } catch (err) {
      console.error('Error fetching plans:', err.response?.data || err.message);
      setPlans([]);
    }
  };

  const handleChange = (e) => {
  const { name, value } = e.target;

  setFormData(prev => ({
    ...prev,
    [name]: value
  }));
};

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.planName ||
      !formData.validity ||
      !formData.amount ||
      !formData.features
    ) {
      alert('Please fill all fields');
      return;
    }

    const payload = {
      planName: formData.planName,
      validity: Number(formData.validity),
      amount: Number(formData.amount),
      billingType: formData.billingType,
      features: formData.features.split(',').map((f) => f.trim()),
    };

    try {
      if (editId) {
        await planService.updatePlan(editId, payload);
        toast.success('Plan updated successfully');
        setEditId(null);
      } else {
        await planService.addPlan(payload);
        toast.success('Plan added successfully');
      }

      setFormData({ planName: '', validity: '', amount: '', billingType: "", features: '' });
      fetchPlans();
    } catch (err) {
      console.error('Error saving plan:', err.response?.data || err.message);
      alert(err.response?.data?.message || 'Failed to save plan');
    }
  };

const handleEdit = (plan) => {
  setFormData({
    planName: plan.planName,
    validity: plan.validity,
    amount: plan.amount,
    billingType: plan.billingType,
    features: plan.features.join(', ')
  });

  setEditId(plan._id);
  setOpenDialog(false);

  window.scrollTo({ top: 0, behavior: 'smooth' });
};


  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this plan?')) {
      try {
        await planService.deletePlan(id);
        fetchPlans();
      } catch (err) {
        console.error(
          'Error deleting plan:',
          err.response?.data || err.message
        );
        alert(err.response?.data?.message || 'Failed to delete plan');
      }
    }
  };

  return (
    <Box p={3} sx={{ maxWidth: 1200, mx: 'auto', mt: -4, mr: -4, ml: -4 }}>
      <Typography variant="h4" mb={3} sx={{ fontWeight: 700, color: '#333' }}>
        {editId ? 'Update Plan' : 'Add Plan'}
      </Typography>
      <Button
  variant="outlined"
  sx={{ mb: 2 ,ml:120,mt:-13}}
  onClick={() => setOpenDialog(true)}

>
  View All Plans
</Button>

      <Paper elevation={3} sx={{ p: 3, mt: -5 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} mb={3}>
            <Grid item xs={12} sm={4}>
              <label
                htmlFor="firmName"
                style={{
                  marginBottom: '8px',
                  display: 'block',
                  fontWeight: 500,
                  fontSize: '14px',
                  color: '#333',
                }}
              >
                Plan Name
              </label>
             <TextField
  select
  sx={{ width: "300px" }}
  name="planName"
  value={formData.planName}
  onChange={handleChange}
  fullWidth
  required
  variant="outlined"
  InputProps={{
    sx: {
      height: "40px"
    }
  }}
>
  <MenuItem value="">Select Plan</MenuItem>
  <MenuItem value="Paylite">Paylite</MenuItem>
  <MenuItem value="PaySmart">PaySmart</MenuItem>
  <MenuItem value="PayPro">PayPro</MenuItem>
  <MenuItem value="PayMaster">PayMaster</MenuItem>
</TextField>



            </Grid>

            <Grid item xs={12} sm={4}>
              <label
                htmlFor="firmName"
                style={{
                  marginBottom: '8px',
                  display: 'block',
                  fontWeight: 500,
                  fontSize: '14px',
                  color: '#333',

                }}
              >
                Validity (in days)
              </label>
              <TextField
                sx={{ width: "200px" }}
                name="validity"
                type="number"
                value={formData.validity}
                onChange={handleChange}
                fullWidth
                required
                variant="outlined"
                InputProps={{
                  sx: {
                    height: "40px"
                  }
                }}
              />
            </Grid>

       <Grid item xs={12} sm={4}>
  {/* Amount Label */}
  <label
    style={{
      marginBottom: '8px',
      display: 'block',
      fontWeight: 500,
      fontSize: '14px',
      color: '#333',
    }}
  >
    Amount
  </label>

  {/* Amount Input */}
  <TextField
    sx={{ width: "200px", mb: 1 }}
    name="amount"
    type="number"
    value={formData.amount}
    onChange={handleChange}
    fullWidth
    required
    variant="outlined"
    InputProps={{
      sx: {
        height: "40px"
      }
    }}
  />

  {/* Billing Type Dropdown */}
  <TextField
    select
    sx={{ width: "200px" }}
    name="billingType"
    value={formData.billingType}
    onChange={handleChange}
    fullWidth
    required
    variant="outlined"
    InputProps={{
      sx: {
        height: "40px"
      }
    }}
  >
    <MenuItem value="">Select Billing Type</MenuItem>
    <MenuItem value="monthly">Monthly</MenuItem>
    <MenuItem value="quarterly">Quarterly</MenuItem>
    <MenuItem value="annually">Annually</MenuItem>
  </TextField>
</Grid>

            <Grid item xs={12}>
              <label
                htmlFor="firmName"
                style={{
                  marginBottom: '8px',
                  display: 'block',
                  fontWeight: 500,
                  fontSize: '14px',
                  color: '#333',

                }}
              >
                Features (comma separated)
              </label>
              <TextField
                sx={{ width: "200px" }}
                name="features"
                value={formData.features}
                onChange={handleChange}
                fullWidth

                rows={3}
                required
                variant="outlined"
                InputProps={{
                  sx: {
                    height: "40px"
                  }
                }}
              />
            </Grid>
          </Grid>

          <Button
            type="submit"
            variant="contained"
            color="primary"
            sx={{
              px: 4,
              py: 1.5,
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: 2,
              boxShadow: '0px 4px 6px rgba(0,0,0,0.1)',
              '&:hover': {
                backgroundColor: '#1976d2',
                boxShadow: '0px 6px 10px rgba(0,0,0,0.15)',
              },
            }}
          >
            {editId ? 'Update Plan' : 'Add Plan'}
          </Button>
        </form>
      </Paper>
      {/* <Box mt={5}>
    <Typography variant="h6" mb={2} sx={{ fontWeight: 700, color: "#555" }}>
      Plan List
    </Typography>
    <Grid container spacing={3} justifyContent="flex-start">
      {plans.map((plan, index) => (
        <Grid item key={index}>
          <Card
            sx={{
              width: 320,
              minHeight: 260,
              display: "flex",
              flexDirection: "column",
              position: "relative",
              borderRadius: 3,
              boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
              transition: "transform 0.2s",
              "&:hover": {
                transform: "translateY(-5px)",
                boxShadow: "0 8px 20px rgba(0,0,0,0.12)",
              },
            }}
          >
            <Box sx={{ position: "absolute", top: 10, right: 10 }}>
              <IconButton
                color="primary"
                size="small"
                onClick={() => handleEdit(plan)}
              >
                <EditIcon />
              </IconButton>
              <IconButton
                color="error"
                size="small"
                onClick={() => handleDelete(plan._id)}
              >
                <DeleteIcon />
              </IconButton>
            </Box>

            <CardContent sx={{ flexGrow: 1, mt: 3 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                {plan.planName}
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>Validity:</strong> {plan.validity} days
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Amount:</strong> ₹{plan.amount}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                Features:
              </Typography>
              <ul style={{ margin: 0, paddingLeft: "20px" }}>
                {plan.features?.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  </Box> */}
  <Dialog
  open={openDialog}
  onClose={() => setOpenDialog(false)}
  fullWidth
  maxWidth="md"
>
  <DialogTitle>All Plans</DialogTitle>

  <DialogContent dividers>
    <Grid container spacing={2}>

      {plans.length === 0 && (
        <Typography>No plans found</Typography>
      )}

      {plans.map((plan) => (
        <Grid item xs={12} sm={6} key={plan._id}>
          <Card sx={{ p: 2, position: "relative" }}>

            <Box sx={{ position: "absolute", right: 8, top: 8 }}>
              <IconButton
                size="small"
                color="primary"
                onClick={() => handleEdit(plan)}
              >
                <EditIcon />
              </IconButton>

              <IconButton
                size="small"
                color="error"
                onClick={() => handleDelete(plan._id)}
              >
                <DeleteIcon />
              </IconButton>
            </Box>

            <Typography fontWeight={600}>
              {plan.planName}
            </Typography>

            <Typography variant="body2">
              Amount: ₹{plan.amount}
            </Typography>

            <Typography variant="body2">
              Billing: {plan.billingType}
            </Typography>

            <Typography variant="body2">
              Validity: {plan.validity} days
            </Typography>

          </Card>
        </Grid>
      ))}

    </Grid>
  </DialogContent>

  <DialogActions>
    <Button onClick={() => setOpenDialog(false)}>
      Close
    </Button>
  </DialogActions>
</Dialog>

    </Box>
  );
};

export default PlanSubscription;
