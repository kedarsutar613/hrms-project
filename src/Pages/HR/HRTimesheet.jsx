import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  Checkbox,
  MenuItem,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogActions,
  DialogContent,
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { TimesheetService } from '../../API/HR Services/TimesheetService';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import CommonPageLayout from "../HR/CommonPageLayout";
const initialFormState = {
  date: '',
  task: '',
  description: '',
  time: '',
  taskStatus: 'Pending',
};

const timesheetService = new TimesheetService();

const HRTimesheet = () => {
  const [formData, setFormData] = useState(initialFormState);
  const [savedTasks, setSavedTasks] = useState([]);
  const [submittedTasks, setSubmittedTasks] = useState([]);
  const [editId, setEditId] = useState(null);
  const [selectedTaskIds, setSelectedTaskIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openListModal, setOpenListModal] = useState(false);

  // ✅ Fetch drafts and submitted tasks
  useEffect(() => {
    fetchDraftTasks();
    fetchSubmittedTasks();
  }, []);

  const fetchDraftTasks = async () => {
    setLoading(true);
    try {
      const response = await timesheetService.getDrafts();
      setSavedTasks(
        response.data.map((task) => ({
          ...task,
          id: task._id,
          date: dayjs(task.date),
        }))
      );
    } catch (error) {
      console.error('Error fetching draft tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubmittedTasks = async () => {
    setLoading(true);
    try {
      const response = await timesheetService.getSubmittedTasks();
      setSubmittedTasks(
        response.data.map((task) => ({
          ...task,
          id: task._id,
          date: dayjs(task.date),
        }))
      );
    } catch (error) {
      console.error('Error fetching submitted tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Handle field changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ Handle save draft
  const handleSave = async () => {
    if (loading) return;
    if (!formData.date || !formData.task || !formData.time) {
      toast.error('Please fill in Date, Tasks, and Time.');
      return;
    }

    const payload = {
      date: dayjs(formData.date).format('YYYY-MM-DD'),
      task: formData.task,
      description: formData.description,
      time: parseInt(formData.time, 10),
      taskStatus: formData.taskStatus,
    };

    setLoading(true);
    try {
      if (editId !== null) {
        await timesheetService.updateDraft(editId, payload);
        toast.success('Draft updated successfully!');
      } else {
        await timesheetService.createDraft(payload);
        toast.success('Draft saved successfully!');
      }

      setFormData(initialFormState);
      setEditId(null);
      fetchDraftTasks();
    } catch (error) {
      console.error('Error saving draft:', error);
      toast.error(error.response?.data?.message || 'Failed to save draft.');
    } finally {
      setLoading(false);
    }
  };

  // ✅ Handle submit
  const handleSubmit = async () => {
    if (loading) return;
    if (!formData.date || !formData.task || !formData.time) {
      toast.error('Please fill in Date, Tasks, and Time.');
      return;
    }

    const payload = [
      {
        date: dayjs(formData.date).format('YYYY-MM-DD'),
        task: formData.task,
        description: formData.description,
        time: parseInt(formData.time, 10),
        taskStatus: formData.taskStatus,
      },
    ];

    setLoading(true);
    try {
      await timesheetService.submitTasks(payload);
      toast.success('Task submitted successfully!');

      if (editId !== null) {
        await timesheetService.deleteDraft(editId);
      }

      setFormData(initialFormState);
      setEditId(null);
      fetchDraftTasks();
      fetchSubmittedTasks();
    } catch (error) {
      console.error('Error submitting task:', error);
      toast.error(error.response?.data?.message || 'Failed to submit task.');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (task) => {
    setFormData({
      date: dayjs(task.date).format('YYYY-MM-DD'),
      task: task.task,
      description: task.description,
      time: task.time,
      taskStatus: task.taskStatus || 'Pending',
    });
    setEditId(task.id);
  };

  const handleSingleSubmit = async (task) => {
    if (loading) return;
    if (!window.confirm('Are you sure you want to submit this task?')) return;

    const payload = [
      {
        date: dayjs(task.date).format('YYYY-MM-DD'),
        task: task.task,
        description: task.description,
        time: parseInt(task.time, 10),
        taskStatus: 'Completed',
      },
    ];

    setLoading(true);
    try {
      await timesheetService.submitTasks(payload);
      await timesheetService.deleteDraft(task.id);
      toast.success('Task submitted successfully!');
      fetchDraftTasks();
      fetchSubmittedTasks();
    } catch (error) {
      console.error('Error submitting task:', error);
      toast.error(error.response?.data?.message || 'Failed to submit task.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (loading) return;
    if (!window.confirm('Are you sure you want to delete this draft?')) return;

    setLoading(true);
    try {
      await timesheetService.deleteDraft(id);
      toast.success('Draft deleted successfully!');
      fetchDraftTasks();
      if (editId === id) {
        setFormData(initialFormState);
        setEditId(null);
      }
    } catch (error) {
      console.error('Error deleting draft:', error);
      toast.error(error.response?.data?.message || 'Failed to delete draft.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedTaskIds(savedTasks.map((task) => task.id));
    } else {
      setSelectedTaskIds([]);
    }
  };

  const handleSelectOne = (id) => {
    setSelectedTaskIds((prev) =>
      prev.includes(id) ? prev.filter((tid) => tid !== id) : [...prev, id]
    );
  };

  const renderTaskTable = (title, tasks, isSubmitted = false) => (
    <Box mt={4}>
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              {!isSubmitted && (
                <TableCell padding="checkbox">
                  <Checkbox
                    indeterminate={
                      selectedTaskIds.length > 0 &&
                      selectedTaskIds.length < tasks.length
                    }
                    checked={
                      tasks.length > 0 &&
                      selectedTaskIds.length === tasks.length
                    }
                    onChange={handleSelectAll}
                  />
                </TableCell>
              )}
              <TableCell>Date</TableCell>
              <TableCell>Tasks</TableCell>
              <TableCell>Description</TableCell>

              <TableCell>Time (mins)</TableCell>
              {!isSubmitted && <TableCell>Actions</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {tasks.length > 0 ? (
              tasks.map((task) => (
                <TableRow key={task.id}>
                  {!isSubmitted && (
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={selectedTaskIds.includes(task.id)}
                        onChange={() => handleSelectOne(task.id)}
                      />
                    </TableCell>
                  )}
                  <TableCell>{dayjs(task.date).format('YYYY-MM-DD')}</TableCell>
                  <TableCell>{task.task}</TableCell>
                  <TableCell>{task.description}</TableCell>

                  <TableCell>{task.time}</TableCell>
                  {!isSubmitted && (
                    <TableCell>
                      <Button
                        size="small"
                        variant="outlined"
                        color="secondary"
                        onClick={() => handleSingleSubmit(task)}
                        sx={{ mr: 1 }}
                      >
                        Submit
                      </Button>
                      <IconButton
                        onClick={() => handleEdit(task)}
                        color="primary"
                        sx={{
                          border: '1px solid ',
                          padding: '4px',
                          borderRadius: '8px',
                          marginRight: '1.5px'
                        }}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        onClick={() => handleDelete(task.id)}
                        color="error"
                        sx={{
                          border: '1px solid ',
                          padding: '4px',
                          borderRadius: '8px',
                        }}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  )}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={isSubmitted ? 5 : 7} align="center">
                  No tasks found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <CommonPageLayout title={  " Timesheet"}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={2}
          mt={-4}
        >
          {/* <Typography variant="h4" fontWeight="bold">
            Timesheet
          </Typography> */}
          <Button
            variant="outlined"
            onClick={() => {
              fetchSubmittedTasks();
              setOpenListModal(true);
              window.scrollTo({
                top: document.body.scrollHeight,
                behavior: 'smooth',
              });
            }}
            sx={{ marginRight: '1.5px' ,ml: 110,mt: 2} }
          >
            View Timesheet
          </Button>
        </Box>

        <Paper elevation={3} sx={{ p: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Date
              </Typography>
              <TextField
                type="date"
                name="date"
                value={formData.date || ''}
                onChange={handleChange}
                fullWidth
                required
                sx={{
                  width: '150px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Tasks
              </Typography>
              <TextField
                name="task"
                value={formData.task}
                onChange={handleChange}
                fullWidth
                sx={{
                  width: '230px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Description
              </Typography>
              <TextField
                name="description"
                value={formData.description}
                onChange={handleChange}
                fullWidth
                sx={{
                  width: '200px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Time in Minutes
              </Typography>
              <TextField
                name="time"
                type="number"
                value={formData.time}
                onChange={handleChange}
                fullWidth
                sx={{
                  width: '130px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              />
            </Grid>
          </Grid>

          <Box mt={3} display="flex" gap={2}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleSave}
              disabled={loading}
            >
              {editId !== null ? 'Update' : 'Save'}
            </Button>
            <Button
              variant="contained"
              color="secondary"
              onClick={handleSubmit}
              disabled={loading}
            >
              Submit
            </Button>
          </Box>
        </Paper>

        <Dialog
          open={openListModal}
          onClose={() => setOpenListModal(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogContent dividers>
            {renderTaskTable('Submitted Timesheet', submittedTasks, true)}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenListModal(false)}>Close</Button>
          </DialogActions>
        </Dialog>

        {renderTaskTable('Saved Tasks', savedTasks)}

        <ToastContainer position="top-right" autoClose={3000} />
     </CommonPageLayout>
    </LocalizationProvider>
  );
};

export default HRTimesheet;
