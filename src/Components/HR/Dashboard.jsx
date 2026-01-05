import React, { useEffect, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
} from '@mui/material';
import { LineChart, PieChart, BarChart } from '@mui/x-charts';
import LoginRoundedIcon from '@mui/icons-material/LoginRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import { toast } from 'react-toastify';
import { AttendenceService } from '../../API/Employee/Attendance.service';
import { DashboardService } from '../../API/HR Services/Dashboard.service';

const dashboardService = new DashboardService();
const attendanceService = new AttendenceService();

const num = (v) => v ?? 0;
const arr = (a) => (Array.isArray(a) ? a : []);

export default function VacancyProcess() {
  const [isPunchedIn, setIsPunchedIn] = useState(false);
  const [attendanceId, setAttendanceId] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionType, setActionType] = useState('');

  const [emp, setEmp] = useState({});
  const [attendance, setAttendance] = useState({});
  const [leave, setLeave] = useState({});
  const [dept, setDept] = useState({});
  const [payroll, setPayroll] = useState({});

  useEffect(() => {
    (async () => {
      try {
        setEmp(await dashboardService.getemp());
        setAttendance(await dashboardService.geattendance());
        setLeave(await dashboardService.gealeave());
        setDept(await dashboardService.getdepartment());
        setPayroll(await dashboardService.getGeneratePayroll());
      } catch {
        toast.error('Dashboard load failed');
      }
    })();
  }, []);

  const handlePunchIn = async () => {
    const res = await attendanceService.addAttendance({
      date: new Date().toISOString().split('T')[0],
      punchIn: new Date().toISOString(),
    });
    setAttendanceId(res?.data?._id);
    setIsPunchedIn(true);
    toast.success('Punched In');
  };

  const handlePunchOut = async () => {
    await attendanceService.updateAttendance(attendanceId, {
      punchOut: new Date().toISOString(),
    });
    setIsPunchedIn(false);
    toast.success('Punched Out');
  };

  const employeeX = arr(emp.departmentHeadcount).map((d) => d.department);
  const employeeY = arr(emp.departmentHeadcount).map((d) => d.count);

  const attendancePie = [
    { id: 0, value: num(attendance.todayStats?.present), label: 'Present' },
    { id: 1, value: num(attendance.todayStats?.absent), label: 'Absent' },
  ];

  const leavePie = arr(leave.statusBreakdown).map((s, i) => ({
    id: i,
    value: s.count,
    label: s.status,
  }));

  const deptX = arr(dept.departmentStats).map((d) => d.name);
  const deptY = arr(dept.departmentStats).map((d) => d.employeeCount);

  const payrollPie = [
    { id: 0, value: num(payroll.summary?.totalGrossSalary), label: 'Gross' },
    { id: 1, value: num(payroll.summary?.totalNetSalary), label: 'Net' },
    { id: 2, value: num(payroll.summary?.totalTDS), label: 'TDS' },
  ];

  return (
    <Box
      sx={{
        height: 'calc(100vh - 70px)',
        background: '#f5f6fa',
        p: 2,
        overflowX: 'hidden',
        overflowY: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
      }}
    >
      <Grid container spacing={2}>
        <TopCard title="Total Employees" value={emp.totalEmployees} />
        <TopCard
          title="Active Employees"
          value={emp.statusBreakdown?.[0]?.count}
        />
        <TopCard title="New Joiners" value={emp.newJoiners} />

        <Grid item xs={3}>
          <Paper
            sx={{
              ...card,
              height: 100,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Button
              onClick={() => {
                setActionType(isPunchedIn ? 'out' : 'in');
                setConfirmOpen(true);
              }}
              sx={{
                width: 90,
                height: 90,
                borderRadius: '50%',
                background: isPunchedIn ? '#dc2626' : '#16a34a',
                color: '#fff',
              }}
            >
              {isPunchedIn ? <LogoutRoundedIcon /> : <LoginRoundedIcon />}
            </Button>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={{ flex: 1 }}>
        <Grid item xs={8}>
          <Paper sx={card}>
            <Header title="Employee Analytics" />
            <LineChart
              height={220}
              xAxis={[{ scaleType: 'point', data: employeeX }]}
              series={[{ data: employeeY }]}
            />
          </Paper>
        </Grid>

        <Grid item xs={4}>
          <Paper sx={card}>
            <Header title="Attendance Overview" />
            <PieChart height={220} series={[{ data: attendancePie }]} />
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={{ flex: 1 }}>
        <Grid item xs={4}>
          <Paper sx={card}>
            <Header title="Leave Overview" />
            <PieChart height={200} series={[{ data: leavePie }]} />
          </Paper>
        </Grid>

        <Grid item xs={4}>
          <Paper sx={card}>
            <Header title="Department Overview" />
            <BarChart
              height={200}
              xAxis={[{ scaleType: 'band', data: deptX }]}
              series={[{ data: deptY }]}
            />
          </Paper>
        </Grid>

        <Grid item xs={4} mt={-40} ml={100}>
          <Paper sx={card}>
            <Header title="Payroll Overview" />
            <PieChart height={200} series={[{ data: payrollPie }]} />
          </Paper>
        </Grid>
      </Grid>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Confirm</DialogTitle>
        <DialogContent>
          Are you sure you want to punch {actionType}?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => {
              setConfirmOpen(false);
              actionType === 'in' ? handlePunchIn() : handlePunchOut();
            }}
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

const card = {
  p: 2,
  height: '100%',
  borderRadius: 3,
  background: '#fff',
  boxShadow: '0 10px 25px rgba(0,0,0,0.08)',
};

const Header = ({ title }) => (
  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
    <Typography fontWeight={700}>{title}</Typography>
    <Chip size="small" label="This Month" />
  </Box>
);

const TopCard = ({ title, value }) => (
  <Grid item xs={3}>
    <Paper sx={{ ...card, height: 100 }}>
      <Typography color="text.secondary">{title}</Typography>
      <Typography variant="h6" fontWeight={700}>
        {value ?? 0}
      </Typography>
    </Paper>
  </Grid>
);
