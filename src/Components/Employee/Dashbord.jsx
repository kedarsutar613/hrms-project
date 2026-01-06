import React, { useMemo } from 'react';
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
} from '@mui/material';
import { PieChart, BarChart } from '@mui/x-charts';
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
import AccessTimeFilledIcon from '@mui/icons-material/AccessTimeFilled';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import useEmployeeDashboard from '../../hooks/Employee/useEmployeeDashboard';
import EmployeeDashboardCard from '../Common/Employee/EmployeeDashboardCard';
import EmployeeStatsCard from '../Common/Employee/EmployeeStatsCard';
import {
  DashboardContainer,
  DashboardHeader,
  DashboardStatsRow,
  AttendanceChartsRow,
  TimesheetChartsRow,
  AttendanceOverviewItem,
  LeaveBalanceItem,
  TimesheetSummaryItem,
  TodayStatusItem,
  StatsCardItem,
  ClockInOutCardItem,
  ClockInOutCard,
  HeaderTitleBox,
} from '../Common/Employee/EmployeeDashboardLayout';

const num = (v) => v ?? 0;
const arr = (a) => (Array.isArray(a) ? a : []);

export default function EmployeeDashboard() {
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
  } = useEmployeeDashboard();

  // ==================== CHART DATA ====================
  const chartData = useMemo(() => {
    const { attendance, leave, timesheet } = data;

    return {
      attendancePie: attendance?.monthSummary
        ? [
            {
              id: 0,
              value: num(attendance.monthSummary.present),
              label: 'Present',
              color: '#16a34a',
            },
            {
              id: 1,
              value: num(attendance.monthSummary.absent),
              label: 'Absent',
              color: '#dc2626',
            },
            {
              id: 2,
              value: num(attendance.monthSummary.leave),
              label: 'Leave',
              color: '#f59e0b',
            },
          ]
        : [],
      leavePie: arr(leave?.balances).map((b, i) => ({
        id: i,
        value: b.remaining,
        label: b.leaveType,
      })),
      timesheetBarX: ['Submitted', 'Draft'],
      timesheetBarY: [
        num(timesheet?.month?.submittedEntries),
        num(timesheet?.month?.draftEntries),
      ],
    };
  }, [data]);

  // ==================== STATS CONFIG ====================
  const statsConfig = [
    {
      title: 'Present Days',
      value: num(data.attendance?.monthSummary?.present),
      icon: HistoryRoundedIcon,
      color: '#16a34a',
    },
    {
      title: 'Leave Balance',
      value: num(data.leave?.totalRemaining),
      icon: EventAvailableIcon,
      color: '#0a3672',
    },
    {
      title: 'Hours This Month',
      value: num(data.timesheet?.month?.totalHours),
      icon: AccessTimeFilledIcon,
      color: '#f59e0b',
    },
  ];

  return (
    <DashboardContainer>
      {/* Header with Title */}
      <DashboardHeader>
        <HeaderTitleBox>
          <Typography
            sx={{
              fontSize: { xs: 22, md: 28 },
              fontWeight: 800,
              color: '#0a3672',
            }}
          >
            Dashboard
          </Typography>
          <Typography sx={{ fontSize: 13, color: 'rgba(0,0,0,0.6)', mt: 0.5 }}>
            Welcome back! Here's your attendance overview.
          </Typography>
        </HeaderTitleBox>
      </DashboardHeader>

      {/* Stats Row */}
      <DashboardStatsRow>
        {statsConfig.map((stat, idx) => (
          <StatsCardItem key={idx}>
            <EmployeeStatsCard
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
              color={stat.color}
              isLoading={isLoading}
            />
          </StatsCardItem>
        ))}

        {/* Clock In/Out Card */}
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

      {/* Attendance Charts Row */}
      <AttendanceChartsRow>
        <AttendanceOverviewItem>
          <EmployeeDashboardCard
            title="Attendance Overview"
            isLoading={isLoading}
          >
            <PieChart
              series={[
                {
                  data: chartData.attendancePie,
                  innerRadius: 50,
                  cornerRadius: 5,
                  paddingAngle: 2,
                },
              ]}
              slotProps={{
                legend: {
                  hidden: true,
                },
              }}
              // height={180}
            />
          </EmployeeDashboardCard>
        </AttendanceOverviewItem>

        <LeaveBalanceItem>
          <EmployeeDashboardCard title="Leave Balance" isLoading={isLoading}>
            <PieChart
              series={[
                {
                  data: chartData.leavePie,
                  innerRadius: 50,
                  cornerRadius: 5,
                  paddingAngle: 2,
                },
              ]}
              slotProps={{
                legend: {
                  hidden: true,
                },
              }}
              // height={180}
            />
          </EmployeeDashboardCard>
        </LeaveBalanceItem>
      </AttendanceChartsRow>

      {/* Timesheet Row */}
      <TimesheetChartsRow>
        <TimesheetSummaryItem>
          <EmployeeDashboardCard
            title="Timesheet Summary"
            isLoading={isLoading}
          >
            <BarChart
              xAxis={[{ scaleType: 'band', data: chartData.timesheetBarX }]}
              series={[
                {
                  data: chartData.timesheetBarY,
                  color: '#0a3672',
                },
              ]}
              slotProps={{
                legend: {
                  hidden: true,
                },
              }}
              margin={{ left: 40, right: 10, top: 10, bottom: 30 }}
              height={180}
            />
          </EmployeeDashboardCard>
        </TimesheetSummaryItem>

        <TodayStatusItem>
          <EmployeeDashboardCard title="Today Status" isLoading={isLoading}>
            <Typography sx={{ fontSize: 13, mb: 1 }}>
              <strong>Status:</strong> {data.attendance?.today?.status || '-'}
            </Typography>
            <Typography sx={{ fontSize: 13, mb: 1 }}>
              <strong>Punch In:</strong>{' '}
              {data.attendance?.today?.punchIn
                ? new Date(data.attendance.today.punchIn).toLocaleTimeString()
                : '-'}
            </Typography>
            <Typography sx={{ fontSize: 13 }}>
              <strong>Working Hours:</strong>{' '}
              {data.attendance?.today?.workingHours?.toFixed(2) || 0} hrs
            </Typography>
          </EmployeeDashboardCard>
        </TodayStatusItem>
      </TimesheetChartsRow>

      {/* Confirmation Dialog */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle sx={{ fontWeight: 700, color: '#0a3672' }}>
          Confirm Punch {actionType?.toUpperCase()}
        </DialogTitle>
        <DialogContent>
          Are you sure you want to punch <strong>{actionType}</strong>?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)} color="inherit">
            Cancel
          </Button>
          <Button
            variant="contained"
            sx={{
              background: 'linear-gradient(135deg, #0a3672 0%, #1a5490 100%)',
              textTransform: 'none',
              fontWeight: 700,
            }}
            onClick={() => {
              actionType === 'in' ? handlePunchIn() : handlePunchOut();
            }}
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </DashboardContainer>
  );
}
