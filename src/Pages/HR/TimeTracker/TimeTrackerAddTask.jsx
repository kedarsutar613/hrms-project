import { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Grid,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import CommonPageLayout from '../CommonPageLayout';
import { addTask, loadTimeTrackerData } from './store';

const initialState = {
  categoryId: '',
  subcategory: '',
  taskName: '',
  subTaskName: '',
  staffName: '',
};

const TimeTrackerAddTask = () => {
  const [trackerData, setTrackerData] = useState(loadTimeTrackerData());
  const [formData, setFormData] = useState(initialState);

  const categoryOptions = useMemo(() => trackerData.categories || [], [trackerData]);

  const subcategoryOptions = useMemo(() => {
    const selected = categoryOptions.find((cat) => cat.id === formData.categoryId);
    return selected ? selected.subcategories : [];
  }, [categoryOptions, formData.categoryId]);

  const onChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'categoryId' ? { subcategory: '' } : {}),
    }));
  };

  const handleSaveTask = () => {
    if (
      !formData.categoryId ||
      !formData.subcategory ||
      !formData.taskName ||
      !formData.subTaskName ||
      !formData.staffName
    ) {
      toast.error('Please fill all fields before saving task.');
      return;
    }

    const selectedCategory = categoryOptions.find(
      (category) => category.id === formData.categoryId
    );

    const result = addTask({
      categoryId: formData.categoryId,
      categoryName: selectedCategory?.name || '',
      subcategory: formData.subcategory,
      taskName: formData.taskName.trim(),
      subTaskName: formData.subTaskName.trim(),
      staffName: formData.staffName.trim(),
    });

    if (!result.ok) {
      toast.error('Unable to save task.');
      return;
    }

    setTrackerData(result.data);
    setFormData(initialState);
    toast.success('Task saved successfully.');
  };

  return (
    <CommonPageLayout title="Time Tracker - Add Task">
      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={6} md={4}>
          <Typography variant="body2" sx={{ mb: 1 }}>
            Select Category
          </Typography>
          <TextField
            select
            fullWidth
            name="categoryId"
            value={formData.categoryId}
            onChange={onChange}
            sx={{ '& .MuiInputBase-root': { height: '40px' } }}
          >
            <MenuItem value="">Select Category</MenuItem>
            {categoryOptions.map((category) => (
              <MenuItem key={category.id} value={category.id}>
                {category.name} 
              </MenuItem>
              
            ))}
          </TextField>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Typography variant="body2" sx={{ mb: 1 }}> 
            Select Subcategory
          </Typography>
          <TextField
            select
            fullWidth
            name="subcategory"
            value={formData.subcategory}
            onChange={onChange}
            sx={{ '& .MuiInputBase-root': { height: '40px' } }}
          >
            <MenuItem value="">Select Subcategory</MenuItem>
            {subcategoryOptions.map((subcategory) => (
              <MenuItem key={subcategory} value={subcategory}>
                {subcategory}
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Typography variant="body2" sx={{ mb: 1 }}>
            Task
          </Typography>
          <TextField
            fullWidth
            name="taskName"
            value={formData.taskName}
            onChange={onChange}
            placeholder="Enter task"
            sx={{ '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Typography variant="body2" sx={{ mb: 1 }}>
            Sub Task
          </Typography>
          <TextField
            fullWidth
            name="subTaskName"
            value={formData.subTaskName}
            onChange={onChange}
            placeholder="Enter sub task"
            sx={{ '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Typography variant="body2" sx={{ mb: 1 }}>
            Staff
          </Typography>
          <TextField
            fullWidth
            name="staffName"
            value={formData.staffName}
            onChange={onChange}
            placeholder="Enter staff name"
            sx={{ '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Grid>
      </Grid>

      <Box mt={2.5} display="flex" justifyContent="flex-end">
        <Button variant="contained" onClick={handleSaveTask}>
          Save Task
        </Button>
      </Box>

      <Box mt={3}>
        <Typography variant="h6" sx={{ mb: 1.5 }}>
          Added Tasks
        </Typography>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Category</TableCell>
                <TableCell>Subcategory</TableCell>
                <TableCell>Task</TableCell>
                <TableCell>Sub Task</TableCell>
                <TableCell>Staff</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {trackerData.tasks.length > 0 ? (
                trackerData.tasks.map((task) => (
                  <TableRow key={task.id}>
                    <TableCell>{task.categoryName || '-'}</TableCell>
                    <TableCell>{task.subcategory || '-'}</TableCell>
                    <TableCell>{task.taskName || '-'}</TableCell>
                    <TableCell>{task.subTaskName || '-'}</TableCell>
                    <TableCell>{task.staffName || '-'}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    No tasks added yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      <ToastContainer position="top-right" autoClose={2500} />
    </CommonPageLayout>
  );
};

export default TimeTrackerAddTask;
