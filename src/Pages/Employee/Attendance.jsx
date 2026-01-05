import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  CircularProgress,
} from '@mui/material';
import { AttendenceService } from '../../API/Employee/Attendance.service';
import { toast } from 'react-toastify';

const attendanceService = new AttendenceService();

function Attendance() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isPunchedIn, setIsPunchedIn] = useState(false);
  const [attendanceId, setAttendanceId] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionType, setActionType] = useState(''); // "in" | "out"

  const [openListModal, setOpenListModal] = useState(false);
  const [attendanceList, setAttendanceList] = useState([]);
  const [loading, setLoading] = useState(false);

  // ✅ Auto-update clock
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const response = await attendanceService.getAttendance();

      // Adjust this line based on your console result 👇
      const data = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.data)
            ? response.data.data
            : [];

      console.log('🧩 Final Parsed Data:', data);
      setAttendanceList(data);
    } catch (err) {
      console.error('❌ Error fetching attendance:', err);
      toast.error('Failed to fetch attendance');
      setAttendanceList([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenConfirm = (type) => {
    setActionType(type);
    setConfirmOpen(true);
  };
  const handleCloseConfirm = () => setConfirmOpen(false);

  const handleConfirmAction = async () => {
    setConfirmOpen(false);
    if (actionType === 'in') await handlePunchIn();
    else await handlePunchOut();
  };

  // ✅ Punch In Logic
  const handlePunchIn = async () => {
    try {
      const payload = {
        date: new Date().toISOString().split('T')[0],
        punchIn: new Date().toISOString(),
      };
      const res = await attendanceService.addAttendance(payload);
      console.log('✅ Punch In Response:', res);

      if (res?.data?._id) {
        setAttendanceId(res.data._id);
        setIsPunchedIn(true);
        toast.success('Punched in successfully!');
      }
    } catch (err) {
      console.error('❌ Punch In Error:', err);
      toast.error('Failed to punch in!');
    }
  };

  // ✅ Punch Out Logic
  const handlePunchOut = async () => {
    try {
      if (!attendanceId) {
        toast.error('No attendance record found for punch-out!');
        return;
      }

      const payload = { punchOut: new Date().toISOString() };
      const res = await attendanceService.updateAttendance(
        attendanceId,
        payload
      );
      console.log('✅ Punch Out Response:', res);

      toast.success('Punched out successfully!');
      setIsPunchedIn(false);
      setAttendanceId(null);
    } catch (err) {
      console.error('❌ Punch Out Error:', err);
      toast.error('Failed to punch out!');
    }
  };

  return (
    <>
      {/* 🕒 Main Attendance Card */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          backgroundColor: '#f9fafb',
        }}
      >
        <Button
          variant="outlined"
          sx={{ mt: -80, ml: 10 }}
          onClick={() => {
            setOpenListModal(true);
            fetchAttendance();
          }}
        >
          View All Attendance
        </Button>

        <Card
          sx={{
            width: 450,
            textAlign: 'center',
            p: 3,
            borderRadius: 3,
            boxShadow: 4,
          }}
        >
          <CardContent>
            <Typography variant="h5" fontWeight={600} gutterBottom>
              Attendance Tracker
            </Typography>

            <Typography variant="body1" color="textSecondary" sx={{ mb: 2 }}>
              {currentTime.toLocaleDateString()} •{' '}
              {currentTime.toLocaleTimeString()}
            </Typography>

            {!isPunchedIn ? (
              <Button
                variant="contained"
                color="primary"
                onClick={() => handleOpenConfirm('in')}
                sx={{ mt: 2, px: 4, py: 1.2 }}
              >
                Punch In
              </Button>
            ) : (
              <Button
                variant="contained"
                color="error"
                onClick={() => handleOpenConfirm('out')}
                sx={{ mt: 2, px: 4, py: 1.2 }}
              >
                Punch Out
              </Button>
            )}
          </CardContent>
        </Card>
      </Box>

      {/* ✅ Confirmation Dialog */}
      <Dialog open={confirmOpen} onClose={handleCloseConfirm}>
        <DialogTitle>
          {actionType === 'in' ? 'Confirm Punch In' : 'Confirm Punch Out'}
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to{' '}
            <b>{actionType === 'in' ? 'Punch In' : 'Punch Out'}</b>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseConfirm} color="secondary">
            Cancel
          </Button>
          <Button
            onClick={handleConfirmAction}
            color="primary"
            variant="contained"
          >
            OK
          </Button>
        </DialogActions>
      </Dialog>

      {/* ✅ Attendance List Modal */}
      <Dialog
        open={openListModal}
        onClose={() => setOpenListModal(false)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>All Attendance Records</DialogTitle>
        <DialogContent>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
              <CircularProgress />
            </Box>
          ) : attendanceList.length > 0 ? (
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>
                    <b>Date</b>
                  </TableCell>
                  <TableCell>
                    <b>Punch In</b>
                  </TableCell>
                  <TableCell>
                    <b>Punch Out</b>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {attendanceList.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      {new Date(item.date).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {item.punchIn
                        ? new Date(item.punchIn).toLocaleTimeString()
                        : '—'}
                    </TableCell>
                    <TableCell>
                      {item.punchOut
                        ? new Date(item.punchOut).toLocaleTimeString()
                        : '—'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <Typography sx={{ p: 2 }}>No attendance records found.</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenListModal(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default Attendance;
