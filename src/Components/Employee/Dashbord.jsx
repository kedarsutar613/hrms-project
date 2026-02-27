import React, { useMemo } from 'react';
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Box,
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

// Custom chart container component for consistent sizing
const ChartContainer = ({ children }) => (
  <Box sx={{ 
    display: 'flex', 
    justifyContent: 'center', 
    alignItems: 'center',
    height: 140,
    width: '100%',
    mt: -1,
    mb: -1
  }}>
    <Box sx={{ 
      width: 140,
      height: 140,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center'
    }}>
      {children}
    </Box>
  </Box>
);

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

    // Define colors for attendance pie
    const attendanceColors = ['#16a34a', '#dc2626', '#f59e0b'];
    
    // Generate colors for leave pie based on leave types
    const leaveColors = ['#0a3672', '#1a5490', '#2874be', '#3688d9', '#4a9fe0'];

    return {
      attendancePie: attendance?.monthSummary
        ? [
            {
              id: 0,
              value: num(attendance.monthSummary.present),
              label: 'Present',
            },
            {
              id: 1,
              value: num(attendance.monthSummary.absent),
              label: 'Absent',
            },
            {
              id: 2,
              value: num(attendance.monthSummary.leave),
              label: 'Leave',
            },
          ]
        : [],
      attendanceColors,
      leavePie: arr(leave?.balances).map((b, i) => ({
        id: i,
        value: b.remaining,
        label: b.leaveType,
      })),
      leaveColors,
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
    <DashboardContainer sx={{ 
      p: { xs: 2, md: 2 },
      '& > *:not(:last-child)': { mb: 2 }
    }}>
      {/* Header with Title */}
      <DashboardHeader sx={{ mb: 2 }}>
        <HeaderTitleBox>
          <Typography
            sx={{
              fontSize: { xs: 22, md: 28 },
              fontWeight: 800,
              color: '#0a3672',
              lineHeight: 1.2,
              marginTop: -3,
            }}
          >
            Dashboard
          </Typography>

          <Typography sx={{ 
            fontSize: 13, 
            color: 'rgba(0,0,0,0.6)', 
            mt: 0.3 
          }}>
            Welcome back! Here's your attendance overview.
          </Typography>
        </HeaderTitleBox>
      </DashboardHeader>

      {/* Stats Row - Tighter spacing */}
      <DashboardStatsRow sx={{ 
        gap: 1.5,
        mb: 2
      }}>
        {statsConfig.map((stat, idx) => (
          <StatsCardItem key={idx} sx={{ flex: 1 }}>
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
        <ClockInOutCardItem sx={{ flex: 1 }}>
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
      <AttendanceChartsRow sx={{ 
        gap: 1.5,
        mb: 2
      }}>
        <AttendanceOverviewItem sx={{ flex: 1 }}>
          <EmployeeDashboardCard
            title="Attendance Overview"
            isLoading={isLoading}
          >
            <ChartContainer>
              <PieChart
                series={[
                  {
                    data: chartData.attendancePie,
                    innerRadius: 45,
                    outerRadius: 65,
                    cornerRadius: 4,
                    paddingAngle: 2,
                    colors: chartData.attendanceColors,
                    cx: 70,
                    cy: 70,
                  },
                ]}
                width={140}
                height={140}
                slotProps={{
                  legend: {
                    hidden: true,
                  },
                }}
                margin={{ top: 0, bottom: 0, left: 0, right: 0 }}
              />
            </ChartContainer>
          </EmployeeDashboardCard>
        </AttendanceOverviewItem>

        <LeaveBalanceItem sx={{ flex: 1 }}>
          <EmployeeDashboardCard title="Leave Balance" isLoading={isLoading}>
            <ChartContainer>
              <PieChart
                series={[
                  {
                    data: chartData.leavePie,
                    innerRadius: 45,
                    outerRadius: 65,
                    cornerRadius: 4,
                    paddingAngle: 2,
                    colors: chartData.leaveColors,
                    cx: 70,
                    cy: 70,
                  },
                ]}
                width={140}
                height={140}
                slotProps={{
                  legend: {
                    hidden: true,
                  },
                }}
                margin={{ top: 0, bottom: 0, left: 0, right: 0 }}
              />
            </ChartContainer>
          </EmployeeDashboardCard>
        </LeaveBalanceItem>
      </AttendanceChartsRow>

      {/* Timesheet Row */}
      <TimesheetChartsRow sx={{ 
        gap: 1.5
      }}>
        <TimesheetSummaryItem sx={{ flex: 1 }}>
          <EmployeeDashboardCard
            title="Timesheet Summary"
            isLoading={isLoading}
          >
            <Box sx={{ 
              height: 140, 
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              mt: -1,
              mb: -1
            }}>
              <BarChart
                xAxis={[{ 
                  scaleType: 'band', 
                  data: chartData.timesheetBarX,
                  tickLabelStyle: {
                    fontSize: 10,
                  }
                }]}
                yAxis={[{
                  tickLabelStyle: {
                    fontSize: 10
                  }
                }]}
                series={[
                  {
                    data: chartData.timesheetBarY,
                    color: '#0a3672',
                  },
                ]}
                width={200}
                height={140}
                slotProps={{
                  legend: {
                    hidden: true,
                  },
                }}
                margin={{ left: 35, right: 10, top: 5, bottom: 20 }}
              />
            </Box>
          </EmployeeDashboardCard>
        </TimesheetSummaryItem>

        <TodayStatusItem sx={{ flex: 1 }}>
          <EmployeeDashboardCard title="Today Status" isLoading={isLoading}>
            <Box sx={{ p: 1 }}>
              <Typography sx={{ fontSize: 13, mb: 1, display: 'flex', justifyContent: 'space-between' }}>
                <strong>Status:</strong> 
                <span style={{ 
                  color: data.attendance?.today?.status === 'Present' ? '#16a34a' : 
                         data.attendance?.today?.status === 'Leave' ? '#f59e0b' : '#666'
                }}>
                  {data.attendance?.today?.status || '-'}
                </span>
              </Typography>
              <Typography sx={{ fontSize: 13, mb: 1, display: 'flex', justifyContent: 'space-between' }}>
                <strong>Punch In:</strong> 
                {data.attendance?.today?.punchIn
                  ? new Date(data.attendance.today.punchIn).toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })
                  : '-'}
              </Typography>
              <Typography sx={{ fontSize: 13, display: 'flex', justifyContent: 'space-between' }}>
                <strong>Working Hrs:</strong> 
                {data.attendance?.today?.workingHours?.toFixed(1) || 0} hrs
              </Typography>
            </Box>
          </EmployeeDashboardCard>
        </TodayStatusItem>
      </TimesheetChartsRow>

      {/* Confirmation Dialog */}
      <Dialog 
        open={confirmOpen} 
        onClose={() => setConfirmOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ 
          fontWeight: 700, 
          color: '#0a3672',
          pb: 1,
          fontSize: '1.1rem'
        }}>
          Confirm Punch {actionType?.toUpperCase()}
        </DialogTitle>
        <DialogContent sx={{ py: 1 }}>
          <Typography>
            Are you sure you want to punch <strong>{actionType}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 1 }}>
          <Button 
            onClick={() => setConfirmOpen(false)} 
            color="inherit"
            size="small"
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            size="small"
            sx={{
              background: 'linear-gradient(135deg, #0a3672 0%, #1a5490 100%)',
              textTransform: 'none',
              fontWeight: 600,
              px: 2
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