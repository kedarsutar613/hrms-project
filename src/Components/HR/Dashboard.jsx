import React, { useEffect, useState, useMemo } from 'react';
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
} from '@mui/material';
import { LineChart, PieChart, BarChart } from '@mui/x-charts';
import LoginRoundedIcon from '@mui/icons-material/LoginRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import PersonIcon from '@mui/icons-material/Person';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { toast } from 'react-toastify';
import { AttendenceService } from '../../API/Employee/Attendance.service';
import { DashboardService } from '../../API/HR Services/Dashboard.service';
import DashboardCard from '../Common/DashboardCard';
import StatsCard from '../Common/StatsCard';

const dashboardService = new DashboardService();
const attendanceService = new AttendenceService();

const num = (v) => v ?? 0;
const arr = (a) => (Array.isArray(a) ? a : []);

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [isPunchedIn, setIsPunchedIn] = useState(false);
  const [attendanceId, setAttendanceId] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionType, setActionType] = useState('');

  const [emp, setEmp] = useState({});
  const [attendance, setAttendance] = useState({});
  const [leave, setLeave] = useState({});
  const [dept, setDept] = useState({});
  const [payroll, setPayroll] = useState({});

  // Load all dashboard data in parallel
  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        const [empData, attData, leaveData, deptData, payrollData] = await Promise.all([
          dashboardService.getemp(),
          dashboardService.geattendance(),
          dashboardService.gealeave(),
          dashboardService.getdepartment(),
          dashboardService.getGeneratePayroll(),
        ]);

        setEmp(empData);
        setAttendance(attData);
        setLeave(leaveData);
        setDept(deptData);
        setPayroll(payrollData);
      } catch (error) {
        toast.error('Failed to load dashboard data');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  const handlePunchIn = async () => {
    try {
      const res = await attendanceService.addAttendance({
        date: new Date().toISOString().split('T')[0],
        punchIn: new Date().toISOString(),
      });
      setAttendanceId(res?.data?._id);
      setIsPunchedIn(true);
      setConfirmOpen(false);
      toast.success('Successfully clocked in!');
    } catch (error) {
      toast.error('Failed to punch in');
      console.error(error);
    }
  };

  const handlePunchOut = async () => {
    try {
      await attendanceService.updateAttendance(attendanceId, {
        punchOut: new Date().toISOString(),
      });
      setIsPunchedIn(false);
      setConfirmOpen(false);
      toast.success('Successfully clocked out!');
    } catch (error) {
      toast.error('Failed to punch out');
      console.error(error);
    }
  };

  // Memoize chart data to prevent unnecessary recalculations
  const chartData = useMemo(() => {
    return {
      employeeX: arr(emp.departmentHeadcount).map((d) => d.department),
      employeeY: arr(emp.departmentHeadcount).map((d) => d.count),
      attendancePie: [
        { id: 0, value: num(attendance.todayStats?.present), label: 'Present', color: '#16a34a' },
        { id: 1, value: num(attendance.todayStats?.absent), label: 'Absent', color: '#dc2626' },
      ],
      leavePie: arr(leave.statusBreakdown).map((s, i) => ({
        id: i,
        value: s.count,
        label: s.status,
      })),
      deptX: arr(dept.departmentStats).map((d) => d.name),
      deptY: arr(dept.departmentStats).map((d) => d.employeeCount),
      payrollPie: [
        { id: 0, value: num(payroll.summary?.totalGrossSalary), label: 'Gross' },
        { id: 1, value: num(payroll.summary?.totalNetSalary), label: 'Net' },
        { id: 2, value: num(payroll.summary?.totalTDS), label: 'TDS' },
      ],
    };
  }, [emp, attendance, leave, dept, payroll]);

  const statsConfig = [
    {
      title: 'Total Employees',
      value: num(emp.totalEmployees),
      icon: PeopleAltIcon,
      color: '#1976d2',
    },
    {
      title: 'Active Employees',
      value: num(emp.statusBreakdown?.[0]?.count),
      icon: PersonIcon,
      color: '#16a34a',
    },
    {
      title: 'New Joiners',
      value: num(emp.newJoiners),
      icon: PersonAddIcon,
      color: '#f59e0b',
    },
  ];

  return (
    <Box
      sx={{
        minHeight: 'calc(100vh - 70px)',
        background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
        p: { xs: 2, md: 3 },
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
      }}
    >
      {/* Header Section */}
      <Box>
        <Typography
          sx={{
            fontSize: { xs: 24, md: 32 },
            fontWeight: 800,
            color: '#1a202c',
            mb: 0.5,
          }}
        >
          Dashboard
        </Typography>
        <Typography
          sx={{
            fontSize: 14,
            color: '#718096',
          }}
        >
          Welcome back! Here's your HR overview
        </Typography>
      </Box>

      {/* Stats Cards & Punch Button Row - 2 per row on desktop, 1 on mobile */}
      <Grid container spacing={2.5}>
        {statsConfig.map((stat, idx) => (
          <Grid item xs={12} sm={6} md={4} key={idx}>
            <StatsCard
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
              color={stat.color}
              loading={loading}
            />
          </Grid>
        ))}

        {/* Punch In/Out Card */}
        <Grid item xs={12} sm={6} md={4}>
          <Paper
            sx={{
              height: 110,
              borderRadius: 2.5,
              background: isPunchedIn
                ? 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)'
                : 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              cursor: 'pointer',
              border: '1px solid rgba(255,255,255,0.2)',
              '&:hover': {
                boxShadow: '0 12px 32px rgba(0, 0, 0, 0.12)',
                transform: 'translateY(-4px)',
                border: '1px solid rgba(255,255,255,0.3)',
              },
            }}
            onClick={() => {
              setActionType(isPunchedIn ? 'out' : 'in');
              setConfirmOpen(true);
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <Button
                sx={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.25)',
                  color: '#fff',
                  border: '2px solid rgba(255,255,255,0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  '&:hover': {
                    background: 'rgba(255,255,255,0.35)',
                    border: '2px solid rgba(255,255,255,0.5)',
                  },
                  transition: 'all 0.3s ease',
                  minWidth: 0,
                }}
                aria-label={isPunchedIn ? 'Clock out' : 'Clock in'}
              >
                {isPunchedIn ? (
                  <LogoutRoundedIcon sx={{ fontSize: 38 }} />
                ) : (
                  <LoginRoundedIcon sx={{ fontSize: 38 }} />
                )}
              </Button>
              <Typography
                sx={{
                  fontSize: 12,
                  color: 'rgba(255,255,255,0.9)',
                  fontWeight: 600,
                }}
              >
                {isPunchedIn ? 'Clock Out' : 'Clock In'}
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Primary Charts Row */}
      <Grid container spacing={2.5} sx={{ flex: 1 }}>
        {/* Employee Analytics */}
        <Grid item xs={12} lg={8}>
          <DashboardCard
            title="Employee Analytics by Department"
            loading={loading}
            isEmpty={chartData.employeeX.length === 0}
            emptyMessage="No department data available"
            height={380}
          >
            <LineChart
              width={350}
              height={300}
              xAxis={[{ scaleType: 'point', data: chartData.employeeX }]}
              series={[{ data: chartData.employeeY, color: '#1976d2', curveType: 'linear' }]}
              margin={{ left: 45, right: 15, top: 15, bottom: 35 }}
              slotProps={{
                legend: { hidden: true },
              }}
            />
          </DashboardCard>
        </Grid>

        {/* Attendance Today */}
        <Grid item xs={12} lg={4}>
          <DashboardCard
            title="Today's Attendance"
            subtitle={`${num(attendance.todayStats?.present) + num(attendance.todayStats?.absent)} employees`}
            loading={loading}
            isEmpty={chartData.attendancePie.every((p) => p.value === 0)}
            emptyMessage="No attendance data"
            height={380}
          >
            <PieChart
              width={280}
              height={300}
              series={[{ data: chartData.attendancePie, innerRadius: 40 }]}
              margin={{ left: 10, right: 10, top: 15, bottom: 10 }}
              slotProps={{
                legend: { position: 'bottom', direction: 'row', hidden: false },
              }}
            />
          </DashboardCard>
        </Grid>
      </Grid>

      {/* Secondary Charts Row - 2 per row on desktop, 1 on mobile */}
      <Grid container spacing={2.5} sx={{ flex: 1 }}>
        {/* Leave Overview */}
        <Grid item xs={12} md={6}>
          <DashboardCard
            title="Leave Overview"
            subtitle={`${arr(leave.statusBreakdown).reduce((sum, s) => sum + (s.count || 0), 0)} total leaves`}
            loading={loading}
            isEmpty={chartData.leavePie.length === 0}
            emptyMessage="No leave data"
            height={380}
          >
            <PieChart
              width={280}
              height={300}
              series={[{ data: chartData.leavePie, innerRadius: 40 }]}
              margin={{ left: 10, right: 10, top: 15, bottom: 10 }}
              slotProps={{
                legend: { position: 'bottom', direction: 'row', hidden: false },
              }}
            />
          </DashboardCard>
        </Grid>

        {/* Department Overview */}
        <Grid item xs={12} md={6}>
          <DashboardCard
            title="Department Overview"
            subtitle={`${chartData.deptX.length} departments`}
            loading={loading}
            isEmpty={chartData.deptX.length === 0}
            emptyMessage="No department data"
            height={380}
          >
            <BarChart
              width={280}
              height={300}
              xAxis={[{ scaleType: 'band', data: chartData.deptX }]}
              series={[{ data: chartData.deptY, color: '#1976d2' }]}
              margin={{ left: 45, right: 15, top: 15, bottom: 50 }}
              slotProps={{
                legend: { hidden: true },
              }}
            />
          </DashboardCard>
        </Grid>

        {/* Payroll Overview */}
        <Grid item xs={12} md={6}>
          <DashboardCard
            title="Payroll Overview"
            subtitle="Salary distribution"
            loading={loading}
            isEmpty={chartData.payrollPie.every((p) => p.value === 0)}
            emptyMessage="No payroll data"
            height={380}
          >
            <PieChart
              width={280}
              height={300}
              series={[{ data: chartData.payrollPie, innerRadius: 40 }]}
              margin={{ left: 10, right: 10, top: 15, bottom: 10 }}
              slotProps={{
                legend: { position: 'bottom', direction: 'row', hidden: false },
              }}
            />
          </DashboardCard>
        </Grid>
      </Grid>

      {/* Punch Confirmation Dialog */}
      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: 2.5,
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.12)',
          },
        }}
      >
        <DialogTitle
          sx={{
            fontSize: 18,
            fontWeight: 700,
            color: '#1a202c',
          }}
        >
          {actionType === 'in' ? 'Clock In' : 'Clock Out'}
        </DialogTitle>
        <DialogContent
          sx={{
            color: '#718096',
            minWidth: 320,
          }}
        >
          Are you sure you want to {actionType === 'in' ? 'clock in' : 'clock out'}?{' '}
          {new Date().toLocaleTimeString()}
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button
            onClick={() => setConfirmOpen(false)}
            sx={{
              textTransform: 'none',
              color: '#718096',
              '&:hover': {
                background: '#f1f5f9',
              },
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              actionType === 'in' ? handlePunchIn() : handlePunchOut();
            }}
            sx={{
              textTransform: 'none',
              background: actionType === 'in' ? '#16a34a' : '#dc2626',
              color: '#fff',
              borderRadius: 1.5,
              '&:hover': {
                background: actionType === 'in' ? '#15803d' : '#b91c1c',
              },
            }}
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
