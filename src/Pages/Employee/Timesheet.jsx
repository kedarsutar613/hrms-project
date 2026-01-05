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
  DialogTitle,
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
import { DatePicker, TimePicker } from '@mui/x-date-pickers';

const initialFormState = {
  date: null,
  task: '',
  description: '',
  time: '',
  taskStatus: 'Pending', // Default status
};

const timesheetService = new TimesheetService();

const TimesheetEmp = () => {
  const [formData, setFormData] = useState(initialFormState);
  const [savedTasks, setSavedTasks] = useState([]);
  const [submittedTasks, setSubmittedTasks] = useState([]);
  const [editId, setEditId] = useState(null);
  const [selectedTaskIds, setSelectedTaskIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openListModal, setOpenListModal] = useState(false);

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
      toast.error('Failed to load draft tasks.');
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
      toast.error('Failed to load submitted tasks.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (newDate) => {
    setFormData((prev) => ({ ...prev, date: newDate }));
  };

  const handleSave = () => {
    if (loading) return;
    if (!formData.date || !formData.task || !formData.time) {
      toast.error('Please fill in Date, Tasks, and Time.');
      return;
    }

    const payload = {
      date: formData.date.format('YYYY-MM-DD'),
      task: formData.task,
      description: formData.description,
      time: parseInt(formData.time, 10),
      taskStatus: formData.taskStatus,
    };

    setLoading(true);
    (async () => {
      try {
        if (editId !== null) {
          // Update existing draft
          await timesheetService.updateDraft(editId, payload);
          toast.success('Draft task updated successfully!');
        } else {
          // Create new draft
          const response = await timesheetService.createDraft(payload);
          toast.success('Draft task saved successfully!');
          // Update the savedTasks with the new task including its backend ID
          setSavedTasks((prev) => [
            ...prev,
            { ...formData, id: response.data._id },
          ]);
        }
        setFormData(initialFormState);
        setEditId(null);
        fetchDraftTasks(); // Refresh draft list
      } catch (error) {
        console.error('Error saving draft task:', error);
      } finally {
        setLoading(false);
      }
    })();
  };

  const handleSubmit = () => {
    if (loading) return;
    if (!formData.date || !formData.task || !formData.time) {
      toast.error('Please fill in Date, Tasks, and Time.');
      return;
    }

    const payload = {
      date: formData.date.format('YYYY-MM-DD'),
      task: formData.task,
      description: formData.description,
      time: parseInt(formData.time, 10),
      taskStatus: formData.taskStatus,
    };

    setLoading(true);
    (async () => {
      try {
        // Submit the current form data as an array of one entry
        await timesheetService.submitTasks([payload]);
        toast.success('Task submitted successfully!');

        // If the submitted task was previously a draft, remove it from drafts
        if (editId !== null) {
          await timesheetService.deleteDraft(editId); // Delete from drafts after successful submission
        }

        setFormData(initialFormState);
        setEditId(null);
        fetchDraftTasks(); // Refresh draft list
        fetchSubmittedTasks(); // Refresh submitted list
      } catch (error) {
        console.error('Error submitting task:', error);
      } finally {
        setLoading(false);
      }
    })();
  };

  const handleEdit = (task) => {
    setFormData({ ...task, date: dayjs(task.date) });
    setEditId(task.id);
  };

  const handleSingleSubmit = async (task) => {
    if (loading) return;
    if (!window.confirm('Are you sure you want to submit this task?')) {
      return;
    }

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
      console.error('Error submitting single task:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitSelected = async () => {
    if (loading || selectedTaskIds.length === 0) return;
    if (
      !window.confirm(
        `Are you sure you want to submit ${selectedTaskIds.length} selected tasks?`
      )
    ) {
      return;
    }

    const tasksToSubmit = savedTasks.filter((task) =>
      selectedTaskIds.includes(task.id)
    );
    const payload = tasksToSubmit.map((task) => ({
      date: dayjs(task.date).format('YYYY-MM-DD'),
      task: task.task,
      description: task.description,
      time: parseInt(task.time, 10),
      taskStatus: 'Completed',
      _id: task.id, // Pass the draft ID for update
    }));

    setLoading(true);
    try {
      await timesheetService.submitTasks(payload);
      toast.success(`${payload.length} tasks submitted successfully!`);
      setSelectedTaskIds([]);
      // After successful submission, delete the drafts in bulk if the API supports it,
      // or individually. Here we'll delete them one by one.
      const deletePromises = tasksToSubmit.map((task) =>
        timesheetService.deleteDraft(task.id)
      );
      await Promise.all(deletePromises);
      fetchDraftTasks();
      fetchSubmittedTasks();
    } catch (error) {
      console.error('Error submitting selected tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (loading) return;
    if (!window.confirm('Are you sure you want to delete this draft task?')) {
      return;
    }

    setLoading(true);
    try {
      await timesheetService.deleteDraft(id);
      toast.success('Draft task deleted successfully!');
      fetchDraftTasks(); // Refresh draft list
      if (editId === id) {
        // If the deleted task was being edited, clear the form
        setFormData(initialFormState);
        setEditId(null);
      }
    } catch (error) {
      console.error('Error deleting draft task:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      const allTaskIds = savedTasks.map((task) => task.id);
      setSelectedTaskIds(allTaskIds);
    } else {
      setSelectedTaskIds([]);
    }
  };

  const handleSelectOne = (id) => {
    const selectedIndex = selectedTaskIds.indexOf(id);
    let newSelectedTaskIds = [];

    if (selectedIndex === -1) {
      newSelectedTaskIds = newSelectedTaskIds.concat(selectedTaskIds, id);
    } else {
      newSelectedTaskIds = selectedTaskIds.filter((taskId) => taskId !== id);
    }
    setSelectedTaskIds(newSelectedTaskIds);
  };

  const renderTaskTable = (title, tasks, isSubmitted = false) => (
    <Box mt={4}>
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>
      {!isSubmitted && tasks.length > 0 && (
        <Box mb={2} display="flex" justifyContent="flex-end">
          <Button
            variant="contained"
            color="secondary"
            disabled={selectedTaskIds.length === 0 || loading}
            onClick={handleSubmitSelected}
          >
            Submit Selected ({selectedTaskIds.length})
          </Button>
        </Box>
      )}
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
              <TableCell>Status</TableCell>
              <TableCell>Time (mins)</TableCell>
              {!isSubmitted && <TableCell>Actions</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {tasks.length > 0 ? (
              tasks.map((task) => (
                <TableRow
                  key={task.id}
                  hover
                  selected={selectedTaskIds.indexOf(task.id) !== -1}
                >
                  {!isSubmitted && (
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={selectedTaskIds.indexOf(task.id) !== -1}
                        onChange={() => handleSelectOne(task.id)}
                      />
                    </TableCell>
                  )}
                  <TableCell>{dayjs(task.date).format('YYYY-MM-DD')}</TableCell>
                  <TableCell>{task.task}</TableCell>
                  <TableCell>{task.description}</TableCell>
                  <TableCell>{task.taskStatus}</TableCell>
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
                  No tasks found. {isSubmitted ? 5 : 6}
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
      <Box p={3}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={2}
          mt={-5}
        >
          <Typography variant="h4" fontWeight="bold">
            Timesheet
          </Typography>
          <Button
            variant="outlined"
            onClick={() => {
              fetchSubmittedTasks(); // ✅ refresh submitted tasks
              setOpenListModal(true);
              window.scrollTo({
                top: document.body.scrollHeight,
                behavior: 'smooth',
              }); // optional: scroll down
            }}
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
                fullWidth
                name="claimDate"
                value={formData.date}
                onChange={handleChange}
                required
                sx={{
                  width: '150px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
                InputLabelProps={{
                  shrink: true,
                }}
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

            <Grid item xs={12} sm={6} md={3}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Task Status
              </Typography>
              <TextField
                select
                name="taskStatus"
                value={formData.taskStatus}
                onChange={handleChange}
                fullWidth
                sx={{
                  width: '130px',
                  '& .MuiInputBase-root': { height: '40px' },
                  '& .MuiOutlinedInput-input': { padding: '8px' },
                }}
              >
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
                <MenuItem value="Not Completed">Not Completed</MenuItem>
              </TextField>
            </Grid>
          </Grid>
          <Box mt={3} display="flex" justifyContent="flex-end" gap={2}>
            <Button variant="contained" color="primary" onClick={handleSave}>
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
        {/* {renderTaskTable("Submitted Tasks", submittedTasks, true)} */}
        <ToastContainer position="top-right" autoClose={3000} />
      </Box>
    </LocalizationProvider>
  );
};

export default TimesheetEmp;
