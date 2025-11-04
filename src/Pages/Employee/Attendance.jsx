import React, { useState, useEffect } from "react";
import { Button, Typography, Box, Card, CardContent } from "@mui/material";
import { AttendenceService } from "../../API/Employee/Attendance.service";

const attendanceService = new AttendenceService();

function Attendance() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isPunchedIn, setIsPunchedIn] = useState(false);
  const [attendanceId, setAttendanceId] = useState(null);

  // ✅ Update current time every second
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // ✅ Handle Punch In
  const handlePunchIn = async () => {
    try {
      const payload = {
        date: new Date().toISOString().split("T")[0],
        punchIn: new Date().toISOString(),
      };

      const res = await attendanceService.addAttendance(payload);
      console.log("✅ Punch In Response:", res);

      if (res && res.data && res.data._id) {
        setAttendanceId(res.data._id);
        setIsPunchedIn(true);
      } else {
        alert("Punch In successful!");
        setIsPunchedIn(true);
      }
    } catch (err) {
      console.error("❌ Punch In Error:", err);
      alert("Failed to punch in!");
    }
  };

  // ✅ Handle Punch Out
  const handlePunchOut = async () => {
    try {
      const payload = {
        punchOut: new Date().toISOString(),
      };

      // Make sure we have the record ID
      if (!attendanceId) {
        alert("No attendance record found for punch-out!");
        return;
      }

      const res = await attendanceService.updateAttendance(attendanceId, payload);
      console.log("✅ Punch Out Response:", res);

      alert("Punched out successfully!");
      setIsPunchedIn(false);
      setAttendanceId(null);
    } catch (err) {
      console.error("❌ Punch Out Error:", err);
      alert("Failed to punch out!");
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        backgroundColor: "#f9fafb",
      }}
    >
      <Card sx={{ width: 400, textAlign: "center", p: 3, borderRadius: 3, boxShadow: 4 }}>
        <CardContent>
          <Typography variant="h5" fontWeight={600} gutterBottom>
            Attendance Tracker
          </Typography>

          <Typography variant="body1" color="textSecondary" sx={{ mb: 2 }}>
            {currentTime.toLocaleDateString()} • {currentTime.toLocaleTimeString()}
          </Typography>

          {!isPunchedIn ? (
            <Button
              variant="contained"
              color="primary"
              onClick={handlePunchIn}
              sx={{ mt: 2, px: 4, py: 1.2 }}
            >
              Punch In
            </Button>
          ) : (
            <Button
              variant="contained"
              color="error"
              onClick={handlePunchOut}
              sx={{ mt: 2, px: 4, py: 1.2 }}
            >
              Punch Out
            </Button>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}

export default Attendance;
