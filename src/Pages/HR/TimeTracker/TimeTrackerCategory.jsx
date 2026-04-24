import { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Grid,
  IconButton,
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
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import CommonPageLayout from '../CommonPageLayout';
import {
  addCategory,
  deleteCategory,
  loadTimeTrackerData,
  updateCategory,
} from './store';

const TimeTrackerCategory = () => {
  const [trackerData, setTrackerData] = useState(loadTimeTrackerData());
  const [categoryName, setCategoryName] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState('');
  const [editingCategoryName, setEditingCategoryName] = useState('');

  const categoryOptions = useMemo(() => trackerData.categories || [], [trackerData]);

  const handleAddCategory = () => {
    const result = addCategory(categoryName);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }

    setTrackerData(result.data);
    setCategoryName('');
    toast.success('Category added successfully.');
  };

  const handleEditCategory = (category) => {
    setEditingCategoryId(category.id);
    setEditingCategoryName(category.name);
  };

  const handleUpdateCategory = () => {
    const result = updateCategory(editingCategoryId, editingCategoryName);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }

    setTrackerData(result.data);
    setEditingCategoryId('');
    setEditingCategoryName('');
    toast.success('Category updated successfully.');
  };

  const handleDeleteCategory = (categoryId) => {
    if (!window.confirm('Delete this category and related tasks?')) return;

    const result = deleteCategory(categoryId);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }

    setTrackerData(result.data);
    if (editingCategoryId === categoryId) {
      setEditingCategoryId('');
      setEditingCategoryName('');
    }
    toast.success('Category deleted successfully.');
  };

  return (
    <CommonPageLayout title="Time Tracker Category">
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Typography variant="body2" sx={{ mb: 1 }}>
            Add Category
          </Typography>
          <Box display="flex" gap={1.5}>
            <TextField
              fullWidth
              placeholder="Enter category name"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              sx={{ '& .MuiInputBase-root': { height: '40px' } }}
            />
            <Button variant="contained" onClick={handleAddCategory}>
              Save
            </Button>
          </Box>
        </Grid>
      </Grid>

      <Box mt={3}>
        <Typography variant="h6" sx={{ mb: 1.5 }}>
          Category List
        </Typography>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Category</TableCell>
                <TableCell align="right" sx={{ width: 140, pr: 3 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {categoryOptions.length > 0 ? (
                categoryOptions.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell>
                      {editingCategoryId === category.id ? (
                        <TextField
                          fullWidth
                          value={editingCategoryName}
                          onChange={(e) => setEditingCategoryName(e.target.value)}
                          sx={{ '& .MuiInputBase-root': { height: '36px' } }}
                        />
                      ) : (
                        category.name
                      )}
                    </TableCell>
                    <TableCell align="right" sx={{ pr: 3 }}>
                      {editingCategoryId === category.id ? (
                        <Box display="flex" gap={1} justifyContent="flex-end">
                          <Button size="small" variant="contained" onClick={handleUpdateCategory}>
                            Save
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => {
                              setEditingCategoryId('');
                              setEditingCategoryName('');
                            }}
                          >
                            Cancel
                          </Button>
                        </Box>
                      ) : (
                        <Box display="flex" gap={0.5} justifyContent="flex-end">
                          <IconButton
                            onClick={() => handleEditCategory(category)}
                            color="primary"
                            sx={{ border: '1px solid', padding: '4px', borderRadius: '8px' }}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            onClick={() => handleDeleteCategory(category.id)}
                            color="error"
                            sx={{ border: '1px solid', padding: '4px', borderRadius: '8px' }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={2} align="center">
                    No categories found.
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

export default TimeTrackerCategory;
