import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Avatar,
  Divider,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import { AttendenceService } from "../../API/Employee/Attendance.service";
import { toast } from "react-toastify";
import { DashbordEmpService } from "../../API/Employee/DashbordEmp.service";

const attendanceService = new AttendenceService();
const dashbordEmpService = new DashbordEmpService();
export default function VacancyProcess() {
  const [isPunchedIn, setIsPunchedIn] = useState(false);
  const [attendanceId, setAttendanceId] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionType, setActionType] = useState("");
  const [attendanceData, setAttendanceData] = useState(null);
  const [leaveData, setLeaveData] = useState(null);
  const [timesheetData, setTimesheetData] = useState(null);

   const processColumns = [
    {
      title: "Attendance Alerts",
      candidates: attendanceData?.alerts || [],
    },
    {
    title: "Leave Summary",
    candidates: leaveData ? [leaveData] : [], // ✅ pass object
  },
     {
    title: "Timesheet Summary",
    candidates: timesheetData ? [timesheetData] : [], // ✅ NEW
  },
    { title: "Negotiations", candidates: [] },
    { title: "Signed", candidates: [] },
    { title: "Started", candidates: ["Kasimir Malevich"] },
  ];

  // -------------------- PUNCH IN --------------------
  const handlePunchIn = async () => {
    try {
      const payload = {
        date: new Date().toISOString().split("T")[0],
        punchIn: new Date().toISOString(),
      };

      const res = await attendanceService.addAttendance(payload);

      if (res?.data?._id) {
        setAttendanceId(res.data._id);
        setIsPunchedIn(true);
        toast.success("Punched in successfully!");
      }
    } catch (err) {
      toast.error("Failed to punch in");
    }
  };

  // -------------------- PUNCH OUT --------------------
  const handlePunchOut = async () => {
    try {
      if (!attendanceId) {
        toast.error("No attendance record found for punch-out!");
        return;
      }

      const payload = { punchOut: new Date().toISOString() };
      await attendanceService.updateAttendance(attendanceId, payload);

      setIsPunchedIn(false);
      setAttendanceId(null);
      toast.success("Punched out successfully!");
    } catch (err) {
      toast.error("Failed to punch out");
    }
  };


  useEffect(() => {
  fetchDashboard();
}, []);

const fetchDashboard = async () => {
  try {
    const attendance = await dashbordEmpService.getAttendance();
     setAttendanceData(attendance);
    const leave = await dashbordEmpService.getLeave();
     setLeaveData(leave);
    const timesheet = await dashbordEmpService.getTimesheet();
      setTimesheetData(timesheet);
    console.log("Attendance:", attendance);
    console.log("Leave:", leave);
    console.log("Timesheet:", timesheet);
  } catch (err) {
    console.error(err);
  }
};

const getAvatarText = (item) => {
    if (typeof item === "string") return item.charAt(0).toUpperCase();
    if (typeof item === "object" && item.type)
      return item.type.charAt(0).toUpperCase();
    return "?";
  };

  const getDisplayText = (item) => {
    if (typeof item === "string") return item;
    if (typeof item === "object") return item.message;
    return "";
  };

  return (
    <Box
      sx={{
        p: 3,
        backgroundColor: "#f8f9fa",
        minHeight: "100vh",
        display: "flex",
        gap: 2,
        ml: -5
      }}
    >
      <Box flex={3}>
        

        {/* -------------------- STATS + PUNCH BLOCK -------------------- */}
      <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
          {[
            { label: "Views", value: 120, color: "#d7b5b5ff" },
            { label: "Active", value: 67, color: "#a8e063" },
            { label: "Candidates", value: 10, color: "#ccc" },
            { label: "Interviewed", value: 10, color: "#ccc" },
          ].map((stat, i) => (
            <Paper
              key={i}
              sx={{
                p: 2,
                flex: 1,
                textAlign: "center",
                backgroundColor: "#fff",
                border: "1px solid #e0e0e0",
                borderRadius: 2,
              }}
            >
              <Typography variant="h6" fontWeight="bold">
                {stat.value}
              </Typography>
              <Typography variant="body2">{stat.label}</Typography>
            </Paper>
          ))}

          {/* ⭐ PUNCH IN / OUT CARD */}
          <Paper
            sx={{
              p: 2,
              flex: 1,
              textAlign: "center",
              borderRadius: 2,
              border: "2px solid #1976d2",
              backgroundColor: "#fff",
            }}
          >
            {/* <Typography variant="h6" fontWeight="bold" color="#1976d2">
              {isPunchedIn ? "Punched In" : "Not Punched In"}
            </Typography> */}

            <Button
              variant="contained"
              sx={{ mt: 1, bgcolor: isPunchedIn ? "error.main" : "success.main" }}
              onClick={() => {
                setActionType(isPunchedIn ? "out" : "in");
                setConfirmOpen(true);
              }}
            >
              {isPunchedIn ? "Punch Out" : "Punch In"}
            </Button>
          </Paper>
        </Box>  

        <Box sx={{ display: "flex", gap: 2, overflowX: "auto" }}>


          {/* -------------------- TODAY STATUS -------------------- */}
{attendanceData?.today && (
  <Paper sx={{ p: 2, mb: 2, borderRadius: 2 }}>
    <Typography variant="h6" fontWeight={600}>
      Today Status
    </Typography>

    <Divider sx={{ my: 1 }} />

    <Typography fontSize={14}>
      📅 Date:{" "}
      {new Date(attendanceData.today.date).toDateString()}
    </Typography>

    <Typography fontSize={14}>
      🟢 Status:{" "}
      <strong>{attendanceData.today.status}</strong>
    </Typography>

    <Typography fontSize={14}>
      ⏰ Punch In:{" "}
      {attendanceData.today.punchIn
        ? new Date(attendanceData.today.punchIn).toLocaleTimeString()
        : "-"}
    </Typography>

    <Typography fontSize={14}>
      🕒 Working Hours:{" "}
      {attendanceData.today.workingHours?.toFixed(2)} hrs
    </Typography>
  </Paper>
)}
{/* -------------------- MONTH SUMMARY -------------------- */}
{attendanceData?.monthSummary && (
  <Box
    sx={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
      gap: 2,
      mb: 2,
    }}
  >
    {[
      { label: "Present", value: attendanceData.monthSummary.present },
      { label: "Absent", value: attendanceData.monthSummary.absent },
      { label: "Leave", value: attendanceData.monthSummary.leave },
      { label: "Late", value: attendanceData.monthSummary.late },
      { label: "Early Exit", value: attendanceData.monthSummary.earlyExit },
    ].map((item, i) => (
      <Paper
        key={i}
        sx={{
          p: 2,
          textAlign: "center",
          borderRadius: 2,
          backgroundColor: "#fff",
          border: "1px solid #e0e0e0",
        }}
      >
        <Typography variant="h6" fontWeight="bold">
          {item.value}
        </Typography>
        <Typography variant="body2">{item.label}</Typography>
      </Paper>
    ))}
  </Box>
)}

        {processColumns.map((column, index) => (
          <Paper key={index} sx={{ minWidth: 220, p: 2 }}>
            <Typography fontWeight={600}>{column.title}</Typography>
            <Divider sx={{ my: 1 }} />

            {column.candidates.length === 0 ? (
              <Typography fontStyle="italic" color="text.secondary">
                No data
              </Typography>
            ) : (
              column.candidates.map((item, i) => (
                <Paper
                  key={i}
                  sx={{
                    p: 1.5,
                    mt: 1,
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                  }}
                >
                  <Avatar sx={{ bgcolor: "#04befe", width: 30, height: 30 }}>
                    {getAvatarText(item)}
                  </Avatar>
<Box>
  {/* 🕒 TIMESHEET SUMMARY */}
  {item?.month && item?.today ? (
    <>
      <Typography fontSize={13} fontWeight={600}>
        📅 Today
      </Typography>
      <Typography fontSize={12}>
        Entries: {item.today.entriesCount}
      </Typography>
      <Typography fontSize={12}>
        Hours: {item.today.totalHours}
      </Typography>

      <Divider sx={{ my: 1 }} />

      <Typography fontSize={13} fontWeight={600}>
        📊 This Month
      </Typography>
      <Typography fontSize={12}>
        Total Hours: {item.month.totalHours}
      </Typography>
      <Typography fontSize={12}>
        Submitted: {item.month.submittedEntries}
      </Typography>
      <Typography fontSize={12}>
        Draft: {item.month.draftEntries}
      </Typography>

      {item.alerts?.length > 0 && (
        <>
          <Divider sx={{ my: 1 }} />
          <Typography fontSize={12} fontWeight={600}>
            ⚠ Missing Timesheets
          </Typography>
          {item.alerts.map((a, idx) => (
            <Typography key={idx} fontSize={11} color="error">
              • {new Date(a.date).toDateString()}
            </Typography>
          ))}
        </>
      )}
    </>
  ) : item?.balances ? (
    /* 🟩 LEAVE SUMMARY */
    <>
      {item.balances.map((b, idx) => (
        <Box key={idx}>
          <Typography fontSize={13} fontWeight={600}>
            {b.leaveType} Leave
          </Typography>
          <Typography fontSize={12}>
            Used: {b.used} | Remaining: {b.remaining}
          </Typography>
          <Typography fontSize={12} color="text.secondary">
            Pending: {b.pending}
          </Typography>
        </Box>
      ))}

      <Divider sx={{ my: 1 }} />

      <Typography fontSize={12}>
        ✅ Approved: {item.requestStats?.Approved}
      </Typography>
      <Typography fontSize={12}>
        ⏳ Pending: {item.requestStats?.Pending}
      </Typography>
      <Typography fontSize={12}>
        ❌ Rejected: {item.requestStats?.Rejected}
      </Typography>
    </>
  ) : (
    /* 🔵 ATTENDANCE ALERT / STRING */
    <>
      <Typography fontSize={13} fontWeight={500}>
        {getDisplayText(item)}
      </Typography>

      {item?.date && (
        <Typography fontSize={11} color="text.secondary">
          {new Date(item.date).toDateString()}
        </Typography>
      )}
    </>
  )}
</Box>

                </Paper>
              ))
            )}
          </Paper>
        ))}
      </Box>

      
      </Box>

      {/* -------------------- CONFIRMATION DIALOG -------------------- */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>
          {actionType === "in" ? "Confirm Punch In" : "Confirm Punch Out"}
        </DialogTitle>

        <DialogContent>
          <Typography>
            Are you sure you want to{" "}
            {actionType === "in" ? "Punch In" : "Punch Out"}?
          </Typography>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={async () => {
              setConfirmOpen(false);
              if (actionType === "in") await handlePunchIn();
              else await handlePunchOut();
            }}
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
