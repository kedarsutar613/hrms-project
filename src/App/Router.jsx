import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from '../Pages/auth/Login';
import Dashboard from '../Pages/dashboard/dashboard';
import HRDashboard from '../Components/HR/Dashboard';
import ProtectedRoute from './ProtectedRoute';
import SidebarLayout from '../Components/SidebarLayout';
import HRSidebarLayout from '../Components/HR/Sidebar/HRSidebarLayout';
import PlanSubscription from '../Pages/SuperAdmin/PlanSubcription';
import CompanyRegistration from '../Pages/SuperAdmin/CompanyRegistration';
import FirmMasterPage from '../Pages/SuperAdmin/Firm';
import QuotationMasterPage from '../Pages/SuperAdmin/quatation';
import InvoiceMasterPage from '../Pages/SuperAdmin/Invoice';
import Expenses from '../Pages/SuperAdmin/Expenses';
import Role from '../Pages/SuperAdmin/Role';
import Employe from '../Pages/HR/Employe';
import Assets from '../Pages/HR/Asset';
import Designations from '../Pages/HR/Designation';
import Payroll from '../Pages/HR/Payroll';
import Salary from '../Pages/HR/Salary';
import SalaryTemplate from '../Pages/HR/SalaryTemplate';
import Departments from '../Pages/HR/Departments';
import GeneratePayroll from '../Pages/HR/GeneratePayroll';
import PaySlip from '../Pages/HR/PaySlip';
import Finance from '../Pages/HR/Finance';
import DocumentVerifiction from '../Pages/HR/DocumentVerifiction';
import NotificationsPage from '../Pages/HR/NotificationsPage';
import ClaimRequest from '../Pages/HR/ClaimRequest';
import Configuration from '../Pages/HR/Configuration';
import Timesheet from '../Pages/HR/HRTimesheet';
import EmployeeSidebar from '../Components/Employee/EmployeeSidebar';
import EmployeeDashboard from '../Components/Employee/Dashbord';
import TimesheetEmp from '../Pages/Employee/Timesheet';
import FinanceEmp from '../Pages/Employee/FinanceEmp';
import HrClaimRequestEmp from '..//Pages/HR/HrClaimrequest';
import ClaimRequestEmp from '../Pages/Employee/ClaimRequestEmp';
import NotificationsPageEmp from '../Pages/Employee/NotificationsEmp';
import Leave from '../Pages/HR/leave';
import Leaverequests from '../Pages/Employee/Leaverequests';
import Manageleave from '../Pages/Employee/Manageleave';
import Attendance from '../Pages/Employee/Attendance';
import Payrolladvance from '../Pages/Employee/Payroll';
import Advancerequest from '../Pages/Employee/Advancerequest';
import Bulkupload from '../Pages/HR/Bulkupload';
import HRLeaverequests from '../Pages/HR/HRLeave-request';
import Payment from '../Pages/SuperAdmin/Payment';
import HrAdvancerequest from '../Pages/HR/HrAdvancerequest';
import Report from '../Pages/SuperAdmin/Report';
import DocumentMaster from '../Pages/HR/DocumentMaster';
import AssetCategories from '../Pages/HR/Asset-Categories';
import EmployeeReport from '../Pages/HR/Employee Report';
import Leavereport from '../Pages/HR/Leavereport';
import Saralyreport from '../Pages/HR/Saralyreport';
import Attendanceall from '../Pages/HR/Attendanceall';
import Expenseallreport from '../Pages/HR/Expenseallreport';
import TimesheetReport from '../Pages/HR/TimesheetReport';
import Repairasset from '../Pages/HR/Repairasset';
import Assetreport from '../Pages/HR/Assetreport';
// New Recruitment module pages
import JobList from '../Pages/HR/Recruitment/JobList';
import CreateJob from '../Pages/HR/Recruitment/CreateJob';
import JobDetail from '../Pages/HR/Recruitment/JobDetail';
import CandidateDetail from '../Pages/HR/Recruitment/CandidateDetail';
import SelectedCandidates from '../Pages/HR/Recruitment/SelectedCandidates';
import ApplyForm from '../Pages/Careers/ApplyForm';
import MyInterviews from '../Pages/Employee/MyInterviews';
import Help from '../Pages/HR/Help';
import HelpList from '../Pages/HR/HelpList';
import HelpDetails from '../Pages/HR/HelpDetails';
import EmpHelpList from '../Pages/Employee/EmpHelpList';
import EmpHelpDetails from '../Pages/Employee/EmpHelpDetails';
import AdminHelpList from '../Pages/SuperAdmin/AdminHelpList';
import AdminHelpDetails from '../Pages/SuperAdmin/AdminHelpDetails';
import HRTimesheet from '../Pages/HR/HRTimesheet';
import MyAttendance from '../Pages/Employee/MyAttendance';
import Payrollreport from '../Pages/HR/Payrollreport';
import Holidaysmaster from '../Pages/HR/Holidaysmaster';
import Companliance from '../Pages/HR/Compliance';
import ComplianceReport from '../Pages/HR/ComplianceReport';
import HrAttendanceall from '../Pages/HR/Hrattendance';
import HrFinanceEmp from '../Pages/HR/hrClaim';
import TimeTrackerCategory from '../Pages/HR/TimeTracker/TimeTrackerCategory';
import TimeTrackerMaster from '../Pages/HR/TimeTracker/TimeTrackerMaster';
import TimeTrackerAddTask from '../Pages/HR/TimeTracker/TimeTrackerAddTask';
function Unauthorized() {
  return <h2>403 - Unauthorized</h2>;
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        <Route element={<ProtectedRoute allowedRoles={['SUPER-ADMIN']} />}>
          <Route element={<SidebarLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/plan-subscription" element={<PlanSubscription />} />
            <Route path="/company" element={<CompanyRegistration />} />
            <Route path="/firm" element={<FirmMasterPage />} />
            <Route path="/quotation" element={<QuotationMasterPage />} />
            <Route path="/invoicemasterpage" element={<InvoiceMasterPage />} />
            <Route path="/expenses" element={<Expenses />} />
            <Route path="/role" element={<Role />} />
            <Route path="/payment" element={<Payment />} />
            <Route path="/report" element={<Report />} />
            <Route path="/adminhelplist" element={<AdminHelpList />} />

            <Route path="/adminhelp/:id" element={<AdminHelpDetails />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['HR']} />}>
          <Route element={<HRSidebarLayout />}>
            <Route path="/hr-dashboard" element={<HRDashboard />} />
            <Route path="/employe" element={<Employe />} />
            <Route path="/assets" element={<Assets />} />
            <Route path="/designations" element={<Designations />} />
            <Route path="/payroll" element={<Payroll />} />
            <Route path="/salary" element={<Salary />} />
            <Route path="/salary-template" element={<SalaryTemplate />} />
            <Route path="/department" element={<Departments />} />
            <Route path="/genrate-payroll" element={<GeneratePayroll />} />
            <Route path="/payslip" element={<PaySlip />} />
            <Route path="/complience" element={<Companliance />} />
            <Route
              path="/document-verification"
              element={<DocumentVerifiction />}
            />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/leave" element={<Leave />} />
            <Route path="/configuration" element={<Configuration />} />
            <Route path="/bulkupload" element={<Bulkupload />} />
            <Route path="/hrleave-request" element={<HRLeaverequests />} />
            <Route path="/hr-advancerequest" element={<HrAdvancerequest />} />
            <Route path="/document-master" element={<DocumentMaster />} />
            <Route path="/asset-categories" element={<AssetCategories />} />
            <Route path="/employee-report" element={<EmployeeReport />} />
            <Route path="/leave-report" element={<Leavereport />} />
            <Route path="/salary-report" element={<Saralyreport />} />
            <Route path="/attendance-report" element={<Attendanceall />} />
            <Route
              path="/expensereport-report"
              element={<Expenseallreport />}
            />
            <Route path="/timesheet-report" element={<TimesheetReport />} />
            <Route path="/repair-asset" element={<Repairasset />} />
            <Route path="/asset-report" element={<Assetreport />} />
            <Route path="/recruitment/jobs" element={<JobList />} />
            <Route path="/recruitment/create" element={<CreateJob />} />
            <Route path="/recruitment/jobs/:jobId" element={<JobDetail />} />
            <Route path="/recruitment/jobs/:jobId/edit" element={<CreateJob />} />
            <Route path="/recruitment/candidates/:candidateId" element={<CandidateDetail />} />
            <Route path="/recruitment/selected-candidates" element={<SelectedCandidates />} />
            <Route path="/help" element={<Help />} />
            <Route path="/helplist" element={<HelpList />} />
       
            <Route path="/help/:id" element={<HelpDetails />} />
            <Route path="/hrtimesheet" element={<HRTimesheet />} />
            <Route path="/payrollreport" element={<Payrollreport />} />
            <Route path='/holidays' element={<Holidaysmaster />} />
           <Route path='/compliancereport' element={<ComplianceReport />} />
            <Route path='/attendanceall' element={<HrAttendanceall />} />
              <Route path='/claim' element={<HrFinanceEmp/>}/>
                  <Route path='/claimrequest' element={<HrClaimRequestEmp/>}/>
                  <Route path='/time-tracker/category' element={<TimeTrackerCategory />} />
                  <Route path='/time-tracker/master' element={<TimeTrackerMaster />} />
                  <Route path='/time-tracker/add-task' element={<TimeTrackerAddTask />} />
                 
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['EMPLOYEE']} />}>
          <Route element={<EmployeeSidebar />}>
            <Route path="/employee-dashboard" element={<EmployeeDashboard />} />
            {/* <Route path="/timesheetemp" element={<TimesheetEmp/>}/> */}
            <Route path="/timesheet" element={<Timesheet />} />

            {/* <Route path="/financeemp" element={<FinanceEmp/>}/> */}
            <Route path="/finance" element={<Finance />} />
            <Route path="/claim-request" element={<ClaimRequest />} />
            {/* <Route path="/claim-requestemp" element={<ClaimRequestEmp/>}/> */}
            <Route
              path="/notificationsemp"
              element={<NotificationsPageEmp />}
            />
            <Route path="/leave-request" element={<Leaverequests />} />
            <Route path="/manageleave" element={<Manageleave />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/payrolladvance" element={<Payrolladvance />} />
            <Route path="/advancerequest" element={<Advancerequest />} />
            <Route path="/my-interviews" element={<MyInterviews />} />
            <Route path="/emphelplist" element={<EmpHelpList />} />
            <Route path="/attendence-my" element={<MyAttendance />} />
            <Route path="/emphelp/:id" element={<EmpHelpDetails />} />
          </Route>
        </Route>

        {/* Public career / apply page — no auth required */}
        <Route path="/careers/:jobId/apply" element={<ApplyForm />} />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
