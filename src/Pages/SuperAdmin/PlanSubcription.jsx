import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Card,
  CardContent,
  Grid,
  IconButton,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { PlanService } from '../../API/SuperAdmin/PlanSubcription.Service';

const planService = new PlanService();

const PlanSubscription = () => {
  const [plans, setPlans] = useState([]);
  const [formData, setFormData] = useState({
    planName: '',
    validity: '',
    amount: '',
    features: '',
  });
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await planService.getPlans();
      const plansArray = response?.data || response;
      setPlans(Array.isArray(plansArray) ? plansArray : []);
    } catch (err) {
      console.error('Error fetching plans:', err.response?.data || err.message);
      setPlans([]);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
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
      features: formData.features.split(',').map((f) => f.trim()),
    };

    try {
      if (editId) {
        await planService.updatePlan(editId, payload);
        setEditId(null);
        console.log('Plan updated successfully');
      } else {
        await planService.addPlan(payload);
      }

      setFormData({ planName: '', validity: '', amount: '', features: '' });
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
      features: plan.features.join(', '),
    });
    setEditId(plan._id);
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
    <Box p={3} sx={{ backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      <Typography variant="h5" mb={3} sx={{ fontWeight: 700, color: '#333' }}>
        {editId ? 'Update Plan' : 'Add Plan'}
      </Typography>

      <form onSubmit={handleSubmit}>
        <Grid container spacing={2} mb={3}>
          <Grid item xs={12} sm={4}>
            <TextField
              label="Plan Name"
              name="planName"
              value={formData.planName}
              onChange={handleChange}
              fullWidth
              required
              variant="outlined"
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              label="Validity (in days)"
              name="validity"
              type="number"
              value={formData.validity}
              onChange={handleChange}
              fullWidth
              required
              variant="outlined"
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              label="Amount"
              name="amount"
              type="number"
              value={formData.amount}
              onChange={handleChange}
              fullWidth
              required
              variant="outlined"
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              label="Features (comma separated)"
              name="features"
              value={formData.features}
              onChange={handleChange}
              fullWidth
              multiline
              rows={3}
              required
              variant="outlined"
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
    </Box>
  );
};

export default PlanSubscription;
