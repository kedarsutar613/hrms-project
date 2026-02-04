import React, { useMemo } from 'react';
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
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
          color: '#16a34a',
        },
        {
          id: 1,
          value: num(attendance.todayStats?.absent),
          label: 'Absent',
          color: '#dc2626',
        },
      ],
      leavePie: arr(leave.statusBreakdown).map((s, i) => ({
        id: i,
        value: s.count,
        label: s.status,
      })),
      deptX: arr(departments.departmentStats).map((d) => d.name),
      deptY: arr(departments.departmentStats).map((d) => d.employeeCount),
      payrollPie: [
        {
          id: 0,
          value: num(payroll.summary?.totalGrossSalary),
          label: 'Gross',
          color: '#1976d2',
        },
        {
          id: 1,
          value: num(payroll.summary?.totalNetSalary),
          label: 'Net',
          color: '#16a34a',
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
      color: '#1976d2',
    },
    {
      title: 'Active Employees',
      value: num(data.employees.statusBreakdown?.[0]?.count),
      icon: PersonIcon,
      color: '#16a34a',
    },
    {
      title: 'New Joiners',
      value: num(data.employees.newJoiners),
      icon: PersonAddIcon,
      color: '#f59e0b',
    },
  ];

  return (
    <DashboardContainer>
      {/* Header Section with Refresh Button */}
      <DashboardHeader>
        <HeaderTitleBox>
          <Typography
            sx={{
              fontSize: { xs: 28, sm: 32, md: 36 },
              fontWeight: 800,
              color: '#0a3672',
              mb: 0.5,
              letterSpacing: '-0.5px',
            }}
          >
          Company Dashboard
          </Typography>
          <Typography
            sx={{
              fontSize: { xs: 13, md: 14.5 },
              color: '#64748b',
              fontWeight: 500,
            }}
          >
            Complete overview of your organization's human resources
          </Typography>
        </HeaderTitleBox>
        <Button
          onClick={handleRefresh}
          disabled={isRefreshing}
          startIcon={<RefreshIcon />}
          sx={{
            textTransform: 'none',
            borderRadius: 2,
            px: 3,
            py: 1.2,
            background: '#fff',
            border: '1.5px solid #e2e8f0',
            color: '#0a3672',
            fontWeight: 600,
            fontSize: 13,
            transition: 'all 0.3s ease',
            '&:hover': {
              background: '#0a3672',
              color: '#fff',
              borderColor: '#0a3672',
              boxShadow: '0 8px 24px rgba(10, 54, 114, 0.15)',
            },
            '&:disabled': {
              opacity: 0.6,
            },
          }}
        >
          {isRefreshing ? 'Refreshing...' : 'Refresh Data'}
        </Button>
      </DashboardHeader>

      {/* Stats Cards Row */}
      <DashboardStatsRow>
        {statsConfig.map((stat, idx) => (
          <StatsCardItem key={idx}>
            <StatsCard
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
              color={stat.color}
              loading={isLoading}
            />
          </StatsCardItem>
        ))}

        {/* Punch In/Out Card */}
        <ClockInOutCardItem>
          <ClockInOutCard
            isPunchedIn={isPunchedIn}
            onActionClick={() => {
              setActionType(isPunchedIn ? 'out' : 'in');
              setConfirmOpen(true);
            }}
          />
        </ClockInOutCardItem>
      </DashboardStatsRow>

      {/* Primary Charts Row */}
      <PrimaryChartsRow>
        {/* Employee Analytics - Line Chart */}
        <EmployeeAnalyticsItem>
          <DashboardCard
            title="Employee Distribution by Department"
            subtitle="Headcount across departments"
            loading={isLoading}
            isEmpty={chartData.employeeX.length === 0}
            emptyMessage="No department data available"
            // height={400}
          >
            <LineChart
              // width={350}
              // height={320}
              xAxis={[{ scaleType: 'point', data: chartData.employeeX }]}
              series={[
                {
                  data: chartData.employeeY,
                  color: '#0a3672',
                  curveType: 'monotoneX',
                  showMark: true,
                  strokeWidth: 2.5,
                },
              ]}
              margin={{ left: 50, right: 15, top: 15, bottom: 45 }}
              slotProps={{
                legend: { hidden: true },
              }}
              sx={{
                '& .MuiLineElement-root': {
                  strokeWidth: 2.5,
                },
              }}
            />
          </DashboardCard>
        </EmployeeAnalyticsItem>

        {/* Attendance Today */}
        <AttendanceItem>
          <DashboardCard
            title="Today's Attendance"
            subtitle={`${num(data.attendance.todayStats?.present) + num(data.attendance.todayStats?.absent)} employees marked`}
            loading={isLoading}
            isEmpty={chartData.attendancePie.every((p) => p.value === 0)}
            emptyMessage="No attendance data"
            // height={400}
          >
            <PieChart
              // width={320}
              // height={320}
              series={[
                {
                  data: chartData.attendancePie,
                  innerRadius: 50,
                  paddingAngle: 1,
                  cornerRadius: 5,
                },
              ]}
              margin={{ left: 20, right: 20, top: 20, bottom: 20 }}
              slotProps={{
                legend: { position: 'bottom', direction: 'row', hidden: false },
              }}
            />
          </DashboardCard>
        </AttendanceItem>
      </PrimaryChartsRow>

      {/* Secondary Charts Row */}
      <SecondaryChartsRow>
        {/* Leave Overview */}
        <LeaveOverviewItem>
          <DashboardCard
            title="Leave Overview"
            subtitle={`${arr(data.leave.statusBreakdown).reduce((sum, s) => sum + (s.count || 0), 0)} total requests`}
            loading={isLoading}
            isEmpty={chartData.leavePie.length === 0}
            emptyMessage="No leave data"
            // height={380}
          >
            <PieChart
              // width={300}
              // height={300}
              series={[
                {
                  data: chartData.leavePie,
                  innerRadius: 45,
                  paddingAngle: 1,
                  cornerRadius: 5,
                },
              ]}
              margin={{ left: 10, right: 10, top: 10, bottom: 10 }}
              slotProps={{
                legend: { position: 'bottom', direction: 'row', hidden: false },
              }}
            />
          </DashboardCard>
        </LeaveOverviewItem>

        {/* Department Overview */}
        <DepartmentOverviewItem>
          <DashboardCard
            title="Department Overview"
            subtitle={`${chartData.deptX.length} departments`}
            loading={isLoading}
            isEmpty={chartData.deptX.length === 0}
            emptyMessage="No department data"
            // height={380}
          >
            <BarChart
              // width={300}
              // height={300}
              xAxis={[{ scaleType: 'band', data: chartData.deptX }]}
              series={[
                {
                  data: chartData.deptY,
                  color: '#0a3672',
                  borderRadius: [4, 4, 0, 0],
                },
              ]}
              margin={{ left: 50, right: 15, top: 15, bottom: 60 }}
              slotProps={{
                legend: { hidden: true },
              }}
            />
          </DashboardCard>
        </DepartmentOverviewItem>

        {/* Payroll Overview */}
        <PayrollOverviewItem>
          <DashboardCard
            title="Payroll Summary"
            subtitle="Salary distribution analysis"
            loading={isLoading}
            isEmpty={chartData.payrollPie.every((p) => p.value === 0)}
            emptyMessage="No payroll data"
            // height={380}
          >
            <PieChart
              // width={300}
              // height={300}
              series={[
                {
                  data: chartData.payrollPie,
                  innerRadius: 45,
                  paddingAngle: 1,
                  cornerRadius: 5,
                },
              ]}
              margin={{ left: 10, right: 10, top: 10, bottom: 10 }}
              slotProps={{
                legend: { position: 'bottom', direction: 'row', hidden: false },
              }}
            />
          </DashboardCard>
        </PayrollOverviewItem>
      </SecondaryChartsRow>

      {/* Punch Confirmation Dialog */}
      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 25px 50px rgba(0, 0, 0, 0.15)',
            minWidth: { xs: '85vw', sm: 400 },
          },
        }}
      >
        <DialogTitle
          sx={{
            fontSize: 18,
            fontWeight: 700,
            color: '#0a3672',
            borderBottom: '1px solid #e2e8f0',
          }}
        >
          {actionType === 'in' ? '🕐 Clock In' : '🕐 Clock Out'}
        </DialogTitle>
        <DialogContent
          sx={{
            color: '#64748b',
            py: 3,
            fontSize: 15,
          }}
        >
          Are you sure you want to{' '}
          {actionType === 'in' ? 'clock in' : 'clock out'}?
          <br />
          <Typography
            sx={{
              mt: 1.5,
              fontWeight: 600,
              color: '#0a3672',
              fontSize: 15,
            }}
          >
            {new Date().toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              hour12: true,
            })}
          </Typography>
        </DialogContent>
        <DialogActions
          sx={{ p: 2.5, gap: 1.5, borderTop: '1px solid #e2e8f0' }}
        >
          <Button
            onClick={() => setConfirmOpen(false)}
            sx={{
              textTransform: 'none',
              color: '#64748b',
              fontWeight: 600,
              borderRadius: 2,
              px: 3,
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
              background: actionType === 'in' ? '#10b981' : '#dc2626',
              color: '#fff',
              borderRadius: 2,
              px: 3,
              fontWeight: 600,
              boxShadow:
                actionType === 'in'
                  ? '0 4px 12px rgba(16, 185, 129, 0.3)'
                  : '0 4px 12px rgba(220, 38, 38, 0.3)',
              '&:hover': {
                background: actionType === 'in' ? '#059669' : '#b91c1c',
                boxShadow:
                  actionType === 'in'
                    ? '0 8px 20px rgba(16, 185, 129, 0.4)'
                    : '0 8px 20px rgba(220, 38, 38, 0.4)',
              },
            }}
          >
            {actionType === 'in' ? 'Clock In' : 'Clock Out'}
          </Button>
        </DialogActions>
      </Dialog>
    </DashboardContainer>
  );
}
