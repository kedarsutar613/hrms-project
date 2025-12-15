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
import { DashboardService } from "../../API/HR Services/Dashboard.service";

const dashboardService = new DashboardService();
const attendanceService = new AttendenceService();

export default function VacancyProcess() {
  const [isPunchedIn, setIsPunchedIn] = useState(false);
  const [attendanceId, setAttendanceId] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionType, setActionType] = useState("");
  const [dashboardData, setDashboardData] = useState(null);
  const [attendanceData, setattendanceData] = useState(null);
  const [leaveData, setleaveData] = useState(null);
  const [departmentData, setdepartmentData] = useState(null);
  const [payrollData, setPayrollData] = useState(null);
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

  const fetchempdashabord = async () => {
    try {
      const response = await dashboardService.getemp();
      if (response) {
        setDashboardData(response);
        console.log("Dashboard Data Set:", response);
      } else {
        console.log("❌ response is missing");
      }

    } catch (err) {
      console.error("Dashboard error:", err);
    }
  };


  const fetchattendancedashabord = async () => {
    try {
      const response = await dashboardService.geattendance();

     
      if (response) {
        setattendanceData(response);
        console.log("Dashboard Data attSet dwdd:", response);
      } else {
        console.log("❌ response is missing");
      }

    } catch (err) {
      console.error("Dashboard error:", err);
    }
  };


  const fetchaleavedashabord = async () => {
    try {
      const response = await dashboardService.gealeave ();

     

      if (response) {
        setleaveData(response);
        console.log("Dashboard Data leave dwdd:", response);
      } else {
        console.log("❌ response is missing");
      }

    } catch (err) {
      console.error("Dashboard error:", err);
    }
  };

  const fetchdepartmentedashabord = async () => {
    try {
      const response = await dashboardService.getdepartment();

     
      if (response) {
        setdepartmentData(response);
        console.log("Dashboard depat dwdd:", response);
      } else {
        console.log("❌ response is missing");
      }

    } catch (err) {
      console.error("Dashboard error:", err);
    }
  };

const fetchpayrolldashabord = async () => {
  try {
    const response = await dashboardService.getGeneratePayroll();

    console.log("Full API Response:", response);
    console.log("Response.data:", response?.data); // <-- will be undefined (correct)

    if (response) {
      setPayrollData(response);   // <-- USE response directly
      console.log("Dashboard Payroll:", response);
    } else {
      console.log("❌ response is missing");
    }

  } catch (err) {
    console.error("Payroll Dashboard Error:", err);
  }
};


  useEffect(() => {
    fetchempdashabord();
    fetchattendancedashabord();
    fetchaleavedashabord();
    fetchdepartmentedashabord(); 
    fetchpayrolldashabord();
  }, []);

const processColumns = [
  {
    title: "Employee Analytics",
    candidates: dashboardData ? [
      `Total Employees = ${dashboardData.totalEmployees}`,
      `Active Employees = ${dashboardData.statusBreakdown?.[0]?.count ?? 0}`,
      `New Joiners = ${dashboardData.newJoiners}`,
      `Exits = ${dashboardData.exits}`,
      ...dashboardData.departmentHeadcount.map(
        (d) => `${d.department} = ${d.count}`
      )
    ] : []
  },

  attendanceData && {
    title: "Attendance Overview",
    candidates: [
      `Today Total = ${attendanceData.todayStats?.total ?? 0}`,
      `Today Present = ${attendanceData.todayStats?.present ?? 0}`,
      `Today Absent = ${attendanceData.todayStats?.absent ?? 0}`,
      `Month Present % = ${attendanceData.monthStats?.presentPercentage ?? 0}`,
      `Month Absent % = ${attendanceData.monthStats?.absentPercentage ?? 0}`
    ]
  },

  leaveData && {
    title: "Leave Overview",
    candidates: [
      ...leaveData.statusBreakdown.map(
        (s) => `${s.status} = ${s.count}`
      ),
      ...leaveData.typeBreakdown.map(
        (t) => `${t.type} Leave Days = ${t.days}`
      ),
      `On Leave Today = ${leaveData.onLeaveToday?.length ?? 0}`,
      `Upcoming Leaves = ${leaveData.upcomingLeaves?.length ?? 0}`
    ]
  },

  departmentData && {
    title: "Department Overview",
    candidates: [
      `Total Departments = ${departmentData.totalDepartments}`,
      ...departmentData.departmentStats.map(
        (d) =>
          `${d.name}: Employees = ${d.employeeCount}, Designations = ${d.designationCount}`
      )
    ]
  },

  payrollData && {
    title: "Payroll Overview",
    candidates: [
      `Month = ${payrollData.period?.month ?? "-"}`,
      `Year = ${payrollData.period?.year ?? "-"}`,
      `Payroll Count = ${payrollData.summary?.count ?? 0}`,
      `Total Gross Salary = ${payrollData.summary?.totalGrossSalary ?? 0}`,
      `Total Net Salary = ${payrollData.summary?.totalNetSalary ?? 0}`,
      `Total TDS = ${payrollData.summary?.totalTDS ?? 0}`,
      `Total PF = ${payrollData.summary?.totalPF ?? 0}`,
      `Total ESIC = ${payrollData.summary?.totalESIC ?? 0}`,
      ...payrollData.departmentBreakdown.map(
        (d) =>
          `${d.department}: Employees = ${d.totalEmployees}, Salary = ${d.totalSalary}`
      )
    ]
  },

  { title: "Started", candidates: ["Kasimir Malevich"] }
].filter(Boolean);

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
      minWidth: 240,
      background: "linear-gradient(135deg, #ffffff 0%, #f5f7fa 100%)",
      borderRadius: 3,
      p: 2,
      boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
      border: "1px solid #e0e6ed",
      transition: "0.3s",
      "&:hover": {
        transform: "translateY(-4px)",
        boxShadow: "0 6px 18px rgba(0,0,0,0.12)",
      }
    }}
  >
    <Typography
      variant="subtitle1"
      fontWeight={700}
      mb={1}
      sx={{ color: "#1a1a1a", letterSpacing: 0.5 }}
    >
      {column.title}
    </Typography>

    <Divider sx={{ mb: 1 }} />

    <Box sx={{ mt: 1, display: "flex", flexDirection: "column", gap: 1.2 }}>
      {column.candidates.length > 0 ? (
        column.candidates.map((name, i) => (
          <Paper
            key={i}
            sx={{
              p: 1.5,
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              background: "#ffffff",
              border: "1px solid #e3e8ef",
              transition: "0.3s",
              "&:hover": {
                backgroundColor: "#eef2f7",
                transform: "translateX(4px)",
              }
            }}
          >
            <Avatar
              sx={{
                bgcolor: "#1976d2",
                width: 34,
                height: 34,
                fontSize: "1rem",
                boxShadow: "0 2px 6px rgba(0,0,0,0.15)"
              }}
            >
              {name.charAt(0)}
            </Avatar>

            <Typography variant="body2" sx={{ fontWeight: 600 }}>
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
