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

const attendanceService = new AttendenceService();

export default function VacancyProcess() {
  const [isPunchedIn, setIsPunchedIn] = useState(false);
  const [attendanceId, setAttendanceId] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionType, setActionType] = useState("");

  const processColumns = [
    { title: "Delivered", candidates: ["Paula Pieters", "Bruno Braun", "Samuel Sandermann", "Art Feynmann"] },
    { title: "Contacted", candidates: ["Kasimir Krause"] },
    { title: "Interviews", candidates: ["Leslie Laurens"] },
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

        {/* -------------------- COLUMN LAYOUT -------------------- */}
        <Box
          sx={{
            display: "flex",
            overflowX: "auto",
            gap: 2,
            pb: 1,
          }}
        >
          {processColumns.map((column, index) => (
            <Paper
              key={index}
              sx={{
                minWidth: 180,
                background: "#fff",
                borderRadius: 2,
                p: 2,
                border: "1px solid #eee",
              }}
            >
              <Typography
                variant="subtitle2"
                fontWeight={600}
                mb={1}
                sx={{ color: "#333" }}
              >
                {column.title}
              </Typography>
              <Divider />

              <Box sx={{ mt: 1, display: "flex", flexDirection: "column", gap: 1 }}>
                {column.candidates.length > 0 ? (
                  column.candidates.map((name, i) => (
                    <Paper
                      key={i}
                      sx={{
                        p: 1.5,
                        border: "1px solid #e0e0e0",
                        borderRadius: 1.5,
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        cursor: "pointer",
                        "&:hover": { backgroundColor: "#f1f5f9" },
                      }}
                    >
                      <Avatar sx={{ bgcolor: "#04befe", width: 30, height: 30 }}>
                        {name.charAt(0)}
                      </Avatar>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {name}
                      </Typography>
                    </Paper>
                  ))
                ) : (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ fontStyle: "italic", textAlign: "center", mt: 1 }}
                  >
                    No data
                  </Typography>
                )}
              </Box>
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
