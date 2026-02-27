import React, { useMemo } from 'react';
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Box,
  Paper,
} from '@mui/material';
import { LineChart, PieChart, BarChart } from '@mui/x-charts';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import PersonIcon from '@mui/icons-material/Person';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import RefreshIcon from '@mui/icons-material/Refresh';
import useDashboard from '../../hooks/HR/useDashboard';
import DashboardCard from '../Common/HR/DashboardCard';
import StatsCard from '../Common/HR/StatsCard';
import {
  DashboardContainer,
  DashboardHeader,
  DashboardStatsRow,
  PrimaryChartsRow,
  SecondaryChartsRow,
  EmployeeAnalyticsItem,
  AttendanceItem,
  LeaveOverviewItem,
  DepartmentOverviewItem,
  PayrollOverviewItem,
  StatsCardItem,
  ClockInOutCardItem,
  ClockInOutCard,
  HeaderTitleBox,
} from '../Common/HR/DashboardLayout';

const num = (v) => v ?? 0;
const arr = (a) => (Array.isArray(a) ? a : []);

export default function Dashboard() {
  const {
    data,
    isLoading,
    handlePunchIn,
    handlePunchOut,
    handleRefresh,
    isPunchedIn,
    confirmOpen,
    setConfirmOpen,
    actionType,
    setActionType,
    isRefreshing,
  } = useDashboard();

  // Memoize chart data to prevent unnecessary recalculations
  const chartData = useMemo(() => {
    const { employees, attendance, leave, departments, payroll } = data;

    return {
      employeeX: arr(employees.departmentHeadcount).map((d) => d.department),
      employeeY: arr(employees.departmentHeadcount).map((d) => d.count),
      attendancePie: [
        {
          id: 0,
          value: num(attendance.todayStats?.present),
          label: 'Present',
          color: '#10b981',
        },
        {
          id: 1,
          value: num(attendance.todayStats?.absent),
          label: 'Absent',
          color: '#ef4444',
        },
      ],
      leavePie: arr(leave.statusBreakdown).map((s, i) => ({
        id: i,
        value: s.count,
        label: s.status,
        color: s.status === 'Approved' ? '#10b981' : 
                s.status === 'Pending' ? '#f59e0b' : '#ef4444',
      })),
      deptX: arr(departments.departmentStats).map((d) => d.name),
      deptY: arr(departments.departmentStats).map((d) => d.employeeCount),
      payrollPie: [
        {
          id: 0,
          value: num(payroll.summary?.totalGrossSalary),
          label: 'Gross',
          color: '#3b82f6',
        },
        {
          id: 1,
          value: num(payroll.summary?.totalNetSalary),
          label: 'Net',
          color: '#10b981',
        },
        {
          id: 2,
          value: num(payroll.summary?.totalTDS),
          label: 'TDS',
          color: '#f59e0b',
        },
      ],
    };
  }, [data]);

  const statsConfig = [
    {
      title: 'Total Employees',
      value: num(data.employees.totalEmployees),
      icon: PeopleAltIcon,
      color: '#3b82f6',
      bgColor: '#eff6ff',
    },
    {
      title: 'Active Employees',
      value: num(data.employees.statusBreakdown?.[0]?.count),
      icon: PersonIcon,
      color: '#10b981',
      bgColor: '#f0fdf4',
    },
    {
      title: 'New Joiners',
      value: num(data.employees.newJoiners),
      icon: PersonAddIcon,
      color: '#f59e0b',
      bgColor: '#fffbeb',
    },
  ];

  const totalAttendance = num(data.attendance.todayStats?.present) + 
                         num(data.attendance.todayStats?.absent);
  const totalLeaves = arr(data.leave.statusBreakdown).reduce(
    (sum, s) => sum + (s.count || 0), 0
  );

  return (
    <Box sx={{ p: 0, bgcolor: '#f8fafc', minHeight: '100vh' }}>
      <Paper 
        elevation={0} 
        sx={{ 
          p: 3, 
          borderRadius: 3,
          bgcolor: 'white',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 20px 25px -5px rgba(0,0,0,0.05)',
        }}
      >
        {/* Header Section */}
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          mb: 3,
        }}>
          <Box>
            <Typography
              sx={{
                fontSize: { xs: 28, sm: 32 },
                fontWeight: 700,
                color: '#0f172a',
                letterSpacing: '-0.02em',
                lineHeight: 1.2,
              }}
            >
              Company Dashboard
            </Typography>
            <Typography
              sx={{
                fontSize: 14,
                color: '#64748b',
                fontWeight: 400,
                mt: 0.5,
              }}
            >
              Complete overview of your organization's human resources
            </Typography>
          </Box>
          <Button
            onClick={handleRefresh}
            disabled={isRefreshing}
            startIcon={<RefreshIcon sx={{ fontSize: 18 }} />}
            sx={{
              textTransform: 'none',
              borderRadius: 2,
              px: 2.5,
              py: 1,
              bgcolor: '#f8fafc',
              border: '1px solid #e2e8f0',
              color: '#334155',
              fontWeight: 500,
              fontSize: 13,
              '&:hover': {
                bgcolor: '#f1f5f9',
                borderColor: '#cbd5e1',
              },
            }}
          >
            {isRefreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
        </Box>

        {/* Stats Cards Row */}
        <Box sx={{ 
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 2,
          mb: 3,
        }}>
          {statsConfig.map((stat, idx) => (
            <StatsCard
              key={idx}
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
              color={stat.color}
              bgColor={stat.bgColor}
              loading={isLoading}
            />
          ))}


 
          {/* Punch In/Out Card */}
          <ClockInOutCard
            isPunchedIn={isPunchedIn}
            onActionClick={() => {
              setActionType(isPunchedIn ? 'out' : 'in');
              setConfirmOpen(true);
            }}
          />
        </Box>




        {/* Primary Charts Row */}
        <Box sx={{ 
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gap: 2,
          mb: 3,
        }}>
          {/* Employee Analytics */}
          <DashboardCard
            title="Employee Distribution by Department"
            subtitle="Headcount across departments"
            loading={isLoading}
            isEmpty={chartData.employeeX.length === 0}
            emptyMessage="No department data available"
          >
            <Box sx={{ height: 280, mt: 1 }}>
              <LineChart
                xAxis={[{ 
                  scaleType: 'point', 
                  data: chartData.employeeX,
                  tickLabelStyle: { fontSize: 11, fill: '#64748b' }
                }]}
                yAxis={[{
                  tickLabelStyle: { fontSize: 11, fill: '#64748b' }
                }]}
                series={[
                  {
                    data: chartData.employeeY,
                    color: '#3b82f6',
                    curve: 'monotoneX',
                    showMark: true,
                    valueFormatter: (v) => `${v} employees`,
                  },
                ]}
                margin={{ left: 45, right: 15, top: 10, bottom: 25 }}
                height={280}
                slotProps={{
                  legend: { hidden: true },
                }}
              />
            </Box>
          </DashboardCard>


          {/* Attendance Today */}
          <DashboardCard
            title="Today's Attendance"
            subtitle={`${totalAttendance} employees marked · ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
            loading={isLoading}
            isEmpty={chartData.attendancePie.every((p) => p.value === 0)}
            emptyMessage="No attendance data"
          >


            <Box sx={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
  <PieChart
    series={[
      {
        data: chartData.attendancePie,
        innerRadius: 55,     // hole size
        outerRadius: 85,     // donut size (KEY FIX)
        paddingAngle: 2,
        cornerRadius: 4,
        cx: '50%',
        cy: '45%',           // slightly up for legend space
      },
    ]}
    margin={{ left: 10, right: 10, top: 10, bottom: 35 }}
    height={220}
    slotProps={{
      legend: { 
        position: 'bottom', 
        direction: 'row',
        labelStyle: { fontSize: 12, fill: '#334155' },
        itemMarkWidth: 10,
        itemMarkHeight: 10,
        spacing: 8,
      },
    }}
  />
</Box>


          </DashboardCard>
        </Box>





        {/* Secondary Charts Row */}
        <Box sx={{ 
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 2,
        }}>
          {/* Leave Overview */}
          <DashboardCard
            title="Leave Overview"
            subtitle={`${totalLeaves} total requests`}
            loading={isLoading}
            isEmpty={chartData.leavePie.length === 0}
            emptyMessage="No leave data"
          >
            <Box sx={{ height: 240, display: 'flex', alignItems: 'center' }}>
              <PieChart
                series={[
                  {
                    data: chartData.leavePie,
                    innerRadius: 45,
                    paddingAngle: 2,
                    cornerRadius: 4,
                  },
                ]}
                margin={{ left: 10, right: 10, top: 5, bottom: 35 }}
                height={240}
                slotProps={{
                  legend: { 
                    position: 'bottom', 
                    direction: 'row',
                    labelStyle: { fontSize: 11, fill: '#334155' },
                    itemMarkWidth: 8,
                    itemMarkHeight: 8,
                  },
                }}
              />
            </Box>
          </DashboardCard>

          {/* Department Overview */}
          <DashboardCard
            title="Department Overview"
            subtitle={`${chartData.deptX.length} active departments`}
            loading={isLoading}
            isEmpty={chartData.deptX.length === 0}
            emptyMessage="No department data"
          >
            <Box sx={{ height: 240, mt: 1 }}>
              <BarChart
                xAxis={[{ 
                  scaleType: 'band', 
                  data: chartData.deptX,
                  tickLabelStyle: { fontSize: 10, fill: '#64748b', angle: -15 }
                }]}
                yAxis={[{
                  tickLabelStyle: { fontSize: 10, fill: '#64748b' }
                }]}
                series={[
                  {
                    data: chartData.deptY,
                    color: '#3b82f6',
                    valueFormatter: (v) => `${v} emp`,
                  },
                ]}
                margin={{ left: 35, right: 10, top: 10, bottom: 45 }}
                height={240}
                slotProps={{
                  legend: { hidden: true },
                }}
              />
            </Box>
          </DashboardCard>

          {/* Payroll Overview */}
          <DashboardCard
            title="Payroll Summary"
            subtitle="Salary distribution analysis"
            loading={isLoading}
            isEmpty={chartData.payrollPie.every((p) => p.value === 0)}
            emptyMessage="No payroll data"
          >
            <Box sx={{ height: 240, display: 'flex', alignItems: 'center' }}>
              <PieChart
                series={[
                  {
                    data: chartData.payrollPie,
                    innerRadius: 45,
                    paddingAngle: 2,
                    cornerRadius: 4,
                  },
                ]}
                margin={{ left: 10, right: 10, top: 5, bottom: 35 }}
                height={240}
                slotProps={{
                  legend: { 
                    position: 'bottom', 
                    direction: 'row',
                    labelStyle: { fontSize: 11, fill: '#334155' },
                    itemMarkWidth: 8,
                    itemMarkHeight: 8,
                  },
                }}
              />
            </Box>
          </DashboardCard>
        </Box>
      </Paper>

      {/* Punch Confirmation Dialog */}
      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: 2.5,
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
            minWidth: 360,
          },
        }}
      >
        <DialogTitle
          sx={{
            fontSize: 16,
            fontWeight: 600,
            color: '#0f172a',
            borderBottom: '1px solid #e2e8f0',
            py: 2,
            px: 3,
          }}
        >
          {actionType === 'in' ? 'Clock In' : 'Clock Out'}
        </DialogTitle>
        <DialogContent sx={{ py: 2.5, px: 3 }}>
          <Typography sx={{ color: '#475569', fontSize: 14 }}>
            Are you sure you want to {actionType === 'in' ? 'clock in' : 'clock out'}?
          </Typography>
          <Typography
            sx={{
              mt: 1.5,
              fontWeight: 600,
              color: '#0f172a',
              fontSize: 15,
              fontFamily: 'monospace',
            }}
          >
            {new Date().toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: true,
            })}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1, borderTop: '1px solid #e2e8f0' }}>
          <Button
            onClick={() => setConfirmOpen(false)}
            sx={{
              textTransform: 'none',
              color: '#64748b',
              fontWeight: 500,
              fontSize: 13,
              px: 2.5,
              py: 0.75,
              borderRadius: 1.5,
              '&:hover': { bgcolor: '#f1f5f9' },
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
              bgcolor: actionType === 'in' ? '#10b981' : '#ef4444',
              color: 'white',
              fontWeight: 500,
              fontSize: 13,
              px: 2.5,
              py: 0.75,
              borderRadius: 1.5,
              boxShadow: 'none',
              '&:hover': {
                bgcolor: actionType === 'in' ? '#059669' : '#dc2626',
                boxShadow: 'none',
              },
            }}
          >
            {actionType === 'in' ? 'Clock In' : 'Clock Out'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}