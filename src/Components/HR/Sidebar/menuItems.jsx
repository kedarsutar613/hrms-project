import SpaceDashboardIcon from '@mui/icons-material/SpaceDashboard';
import SettingsSuggestIcon from '@mui/icons-material/SettingsSuggest';
import GroupIcon from '@mui/icons-material/Group';
import DevicesIcon from '@mui/icons-material/Devices';
import WorkIcon from '@mui/icons-material/Work';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import TuneIcon from '@mui/icons-material/Tune';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import PaymentsIcon from '@mui/icons-material/Payments';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import DescriptionIcon from '@mui/icons-material/Description';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import BadgeIcon from '@mui/icons-material/Badge';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import BeachAccessIcon from '@mui/icons-material/BeachAccess';
import FolderIcon from '@mui/icons-material/Folder';
import RequestQuoteIcon from '@mui/icons-material/RequestQuote';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import AssessmentIcon from '@mui/icons-material/Assessment';
import DashboardCustomizeIcon from '@mui/icons-material/DashboardCustomize';
import BuildIcon from '@mui/icons-material/Build';
import InsightsIcon from '@mui/icons-material/Insights';
import PersonSearchIcon from '@mui/icons-material/PersonSearch';
import RecordVoiceOverIcon from '@mui/icons-material/RecordVoiceOver';
import AddBoxIcon from '@mui/icons-material/AddBox';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import ChecklistRtlIcon from '@mui/icons-material/ChecklistRtl';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import FingerprintIcon from '@mui/icons-material/Fingerprint';
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
import GroupsIcon from '@mui/icons-material/Groups';
import PostAddIcon from '@mui/icons-material/PostAdd';
import AccessTimeFilledIcon from '@mui/icons-material/AccessTimeFilled';
import EventIcon from '@mui/icons-material/Event';
import FactCheckIcon from '@mui/icons-material/FactCheck';
import PolicyIcon from '@mui/icons-material/Policy';
import RequestPageIcon from '@mui/icons-material/RequestPage';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import NoteAddIcon from '@mui/icons-material/NoteAdd';
import EventNoteIcon from '@mui/icons-material/EventNote';
export const menuItems = {
  dashboard: {
    name: 'Dashboard',
    path: '/hr-dashboard',
    icon: <SpaceDashboardIcon />,
  },
  masters: {
    name: 'Masters',
    key: 'org',
    icon: <SettingsSuggestIcon />,
    items: [
      { name: 'Department', path: '/department', icon: <AccountTreeIcon /> },
      { name: 'Designations', path: '/designations', icon: <WorkIcon /> },
      { name: 'Salary Component', path: '/salary', icon: <MonetizationOnIcon /> },
      { name: 'Salary Template', path: '/salary-template', icon: <DescriptionIcon /> },
     { name: 'Compliance & Documents', path: '/complience', icon: <FactCheckIcon /> },
      { name: 'Employee', path: '/employe', icon: <GroupIcon /> },
      {
        name: 'Timesheet',
        path: '/hrtimesheet',
        icon: <AccessTimeIcon />,
      },
      {
        name: 'Assets Allocation',
        path: '/assets',
        icon: <DevicesIcon />,
      },
      { name: 'Repair Assets', path: '/repair-asset', icon: <BuildIcon /> },
      { name: 'Configurations', path: '/configuration', icon: <TuneIcon /> },
      { name: 'Bulk upload', path: '/bulkupload', icon: <CloudUploadIcon /> },
    ],
  },
  payroll: {
    name: 'Payroll',
    key: 'payroll',
    icon: <PaymentsIcon />,
    items: [
      // {
      //   name: 'Master',
      //   key: 'master',
      //   submenu: [
      //     {
      //       name: 'Salary Component',
      //       path: '/salary',
      //       icon: <MonetizationOnIcon />,
      //     },
      //     {
      //       name: 'ce',
      //       path: '/salary-template',
      //       icon: <DescriptionIcon />,
      //     },
      //   ],
      // },
      {
        name: 'Generate Payroll',
        path: '/genrate-payroll',
        icon: <ReceiptLongIcon />,
      },
      {
        name: 'Report Payroll',
        path: '/payrollreport',
        icon: <AssessmentIcon />,
      },
           {
        name: 'Employee Payroll',
        path: '/payslip',
 icon: <RequestPageIcon />
      },
      
    ],
  },
  hr: {
    name: 'HR',
    key: 'hr',
    icon: <BadgeIcon />,
    items: [
      {
        name: 'Document Master',
        path: '/document-master',
        icon: <FolderIcon />,
      },
      { name: 'Leave Master', path: '/leave', icon: <BeachAccessIcon /> },
      {
        name: 'Asset Master',
        path: '/asset-categories',
        icon: <Inventory2Icon />,
      },
       {
        name: 'Holidays Master',
        path: '/holidays',
         icon: <EventIcon />,
      },
      {
        name: 'Document',
        path: '/document-verification',
        icon: <AssignmentTurnedInIcon />,
      },
    ],
  },
  finance: {
    name: 'Finance',
    key: 'finance',
    icon: <AccountBalanceWalletIcon />,
    items: [
      {
        name: 'Advance Requests',
        path: '/hr-advancerequest',
        icon: <RequestQuoteIcon />,
      },
    ],
  },
  reports: {
    name: 'Reports',
    key: 'report',
    icon: <DashboardCustomizeIcon />,
    items: [
      { name: 'Employee', path: '/employee-report', icon: <GroupsIcon /> },
      { name: 'Leave', path: '/leave-report', icon: <EventAvailableIcon /> },
      {
        name: 'Salary',
        path: '/salary-report',
        icon: <CurrencyRupeeIcon />,
      },
      {
        name: 'Attendance',
        path: '/attendance-report',
        icon: <FingerprintIcon />,
      },
      {
        name: 'Expense',
        path: '/expensereport-report',
        icon: <PostAddIcon />,
      },
      {
        name: 'Timesheet',
        path: '/timesheet-report',
        icon: <AccessTimeFilledIcon />,
      },
      { name: 'Asset', path: '/asset-report', icon: <InsightsIcon /> },
      { name: 'Compliance', path: '/compliancereport', icon: <PolicyIcon /> }
    ],
  },
  recruitment: {
    name: 'Recruitment',
    key: 'recruitment',
    icon: <PersonSearchIcon />,
    items: [
      {
        name: 'Interview',
        path: '/recruitment',
        icon: <RecordVoiceOverIcon />,
      },
      { name: 'Application', path: '/application', icon: <AddBoxIcon /> },
      {
        name: 'Candidate List',
        path: '/candidatelist',
        icon: <HowToRegIcon />,
      },
      {
        name: 'Candidate Selection',
        path: '/selectedcandidate',
        icon: <ChecklistRtlIcon />,
      },
    ],
  },

   selfservice: {
    name: 'Self Service',
    key: 'selfservice',
    icon: <ManageAccountsIcon />,
    items: [
      {
        name: 'My Attendance',
        path: '/attendanceall',
        icon:   <HowToRegIcon />
      },
        {
        name: 'Claim',
        path: '/claim',
        icon:   <ReceiptLongIcon fontSize="small" />
      },
        {
        name: 'Claim Request',
        path: '/claimrequest',
         icon: <NoteAddIcon fontSize="small" />
      },
     {
        name: 'Leave Request',
        path: '/hrleave-request',
         icon: <EventNoteIcon fontSize="small" />
      },
    ],
  },
};