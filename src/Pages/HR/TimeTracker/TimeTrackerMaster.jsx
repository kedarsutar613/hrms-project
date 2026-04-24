import { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Grid,
  IconButton,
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
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import CommonPageLayout from '../CommonPageLayout';
import {
  addSubcategory,
  deleteCategory,
  deleteSubcategory,
  loadTimeTrackerData,
  updateCategory,
  updateSubcategory,
} from './store';

const TimeTrackerMaster = () => {
  const [trackerData, setTrackerData] = useState(loadTimeTrackerData());
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [subcategoryName, setSubcategoryName] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState('');
  const [editingCategoryName, setEditingCategoryName] = useState('');
  const [editingSubcategory, setEditingSubcategory] = useState({
    categoryId: '',
    oldName: '',
    newName: '',
  });

  const categoryOptions = useMemo(() => trackerData.categories || [], [trackerData]);

  const handleAddSubcategory = () => {
    const result = addSubcategory(selectedCategoryId, subcategoryName);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }

    setTrackerData(result.data);
    setSubcategoryName('');
    toast.success('Subcategory added successfully.');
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

  const handleEditSubcategory = (categoryId, subcategoryValue) => {
    setEditingSubcategory({
      categoryId,
      oldName: subcategoryValue,
      newName: subcategoryValue,
    });
  };

  const handleUpdateSubcategory = () => {
    const result = updateSubcategory(
      editingSubcategory.categoryId,
      editingSubcategory.oldName,
      editingSubcategory.newName
    );
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    setTrackerData(result.data);
    setEditingSubcategory({ categoryId: '', oldName: '', newName: '' });
    toast.success('Subcategory updated successfully.');
  };

  const handleDeleteSubcategory = (categoryId, subcategoryValue) => {
    if (!window.confirm('Delete this subcategory and related tasks?')) return;
    const result = deleteSubcategory(categoryId, subcategoryValue);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    setTrackerData(result.data);
    setEditingSubcategory({ categoryId: '', oldName: '', newName: '' });
    toast.success('Subcategory deleted successfully.');
  };

  return (
    <CommonPageLayout title="Subcategory">
      <Grid container spacing={3}>
        <Grid item xs={12} md={12}>
          <Grid container spacing={1.5}>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Select Category
              </Typography>
              <TextField
                select
                fullWidth
                value={selectedCategoryId}
                onChange={(e) => setSelectedCategoryId(e.target.value)}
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
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Enter Subcategory
              </Typography>
              <Box display="flex" gap={1.5}>
                <TextField
                  fullWidth
                  placeholder="Enter subcategory"
                  value={subcategoryName}
                  onChange={(e) => setSubcategoryName(e.target.value)}
                  sx={{ '& .MuiInputBase-root': { height: '40px' } }}
                />
                <Button variant="contained" onClick={handleAddSubcategory}>
                  Save
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Grid>
      </Grid>

      <Box mt={3}>
        <Typography variant="h6" sx={{ mb: 1.5 }}>
          Category and Subcategory List
        </Typography>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Category</TableCell>
                <TableCell>Subcategories</TableCell>
                <TableCell align="right" sx={{ width: 140, pr: 3 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {categoryOptions.length > 0 ? (
                categoryOptions.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell sx={{ width: 200, verticalAlign: 'top' }}>
                      {editingCategoryId === category.id ? (
                        <Box display="flex" flexDirection="column" gap={0.5}>
                          <TextField
                            size="small"
                            fullWidth
                            value={editingCategoryName}
                            onChange={(e) => setEditingCategoryName(e.target.value)}
                            sx={{ '& .MuiInputBase-root': { height: '34px' } }}
                          />
                          <Box display="flex" gap={0.5}>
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
                        </Box>
                      ) : (
                        <Typography variant="body2">{category.name}</Typography>
                      )}
                    </TableCell>
                    <TableCell sx={{ verticalAlign: 'top' }}>
                      {category.subcategories.length > 0 ? (
                        <Box display="flex" flexDirection="column" gap={1}>
                          {category.subcategories.map((subValue) => {
                            const isEditingSub =
                              editingSubcategory.categoryId === category.id &&
                              editingSubcategory.oldName === subValue;

                            return (
                              <Box
                                key={`${category.id}-${subValue}`}
                                display="flex"
                                alignItems="center"
                                justifyContent="space-between"
                                gap={1}
                                sx={{ minHeight: 36 }}
                              >
                                {isEditingSub ? (
                                  <TextField
                                    size="small"
                                    value={editingSubcategory.newName}
                                    onChange={(e) =>
                                      setEditingSubcategory((prev) => ({
                                        ...prev,
                                        newName: e.target.value,
                                      }))
                                    }
                                    sx={{
                                      flex: 1,
                                      '& .MuiInputBase-root': { height: '34px' },
                                    }}
                                  />
                                ) : (
                                  <Typography variant="body2" sx={{ flex: 1 }}>
                                    {subValue}
                                  </Typography>
                                )}

                                {isEditingSub ? (
                                  <Box display="flex" gap={0.5} sx={{ flexShrink: 0 }}>
                                    <Button
                                      size="small"
                                      variant="contained"
                                      onClick={handleUpdateSubcategory}
                                      sx={{ minWidth: 58 }}
                                    >
                                      Save
                                    </Button>
                                    <Button
                                      size="small"
                                      variant="outlined"
                                      sx={{ minWidth: 58 }}
                                      onClick={() =>
                                        setEditingSubcategory({
                                          categoryId: '',
                                          oldName: '',
                                          newName: '',
                                        })
                                      }
                                    >
                                      Cancel
                                    </Button>
                                  </Box>
                                ) : (
                                  <Box sx={{ width: 1 }} />
                                )}
                              </Box>
                            );
                          })}
                        </Box>
                      ) : (
                        '-'
                      )}
                    </TableCell>
                    <TableCell align="right" sx={{ verticalAlign: 'top', pr: 3 }}>
                      {editingCategoryId === category.id ? null : (
                        <Box display="flex" gap={0.5} justifyContent="flex-end">
                          <IconButton
                            onClick={() => handleEditCategory(category)}
                            color="primary"
                            size="small"
                            sx={{ border: '1px solid', p: 0.5, borderRadius: '8px' }}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            onClick={() => handleDeleteCategory(category.id)}
                            color="error"
                            size="small"
                            sx={{ border: '1px solid', p: 0.5, borderRadius: '8px' }}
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
                  <TableCell colSpan={3} align="center">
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

export default TimeTrackerMaster;
