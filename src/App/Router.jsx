import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "../Pages/auth/Login";
import Dashboard from "../Pages/dashboard/dashboard";
import HRDashboard from "../Components/HR/Dashboard";
import ProtectedRoute from "./ProtectedRoute";
import SidebarLayout from "../Components/SidebarLayout";
import HRSidebarLayout from "../Components/HR/HRSidebarLayout";
import PlanSubscription from "../Pages/SuperAdmin/PlanSubcription";
import CompanyRegistration from "../Pages/SuperAdmin/CompanyRegistration";
import FirmMasterPage from "../Pages/SuperAdmin/Firm";
import QuotationMasterPage from "../Pages/SuperAdmin/quatation";
import InvoiceMasterPage from "../Pages/SuperAdmin/Invoice";
import Expenses from "../Pages/SuperAdmin/Expenses";
import Role from "../Pages/SuperAdmin/Role";
import Employe from "../Pages/HR/Employe";
import Assets from "../Pages/HR/Asset";
import Designations from "../Pages/HR/Designation";
import Payroll from "../Pages/HR/Payroll";
import Salary from "../Pages/HR/Salary";
import SalaryTemplate from "../Pages/HR/SalaryTemplate";
import Departments from "../Pages/HR/Departments";
import GeneratePayroll from "../Pages/HR/GeneratePayroll";
import PaySlip from "../Pages/HR/PaySlip";
import Finance from "../Pages/HR/Finance";
import DocumentVerifiction from "../Pages/HR/DocumentVerifiction";
import NotificationsPage from "../Pages/HR/NotificationsPage";
import ClaimRequest from "../Pages/HR/ClaimRequest";
import Configuration from "../Pages/HR/Configuration";

function Unauthorized() {
  return <h2>403 - Unauthorized</h2>;
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
      
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        
        <Route element={<ProtectedRoute allowedRoles={["SUPER-ADMIN"]} />}>
          <Route element={<SidebarLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/plan-subscription" element={<PlanSubscription />} />
            <Route path="/company" element={<CompanyRegistration />} />
            <Route path="/firm" element={<FirmMasterPage />} />
            <Route path="/quotation" element={<QuotationMasterPage />} />
            <Route path="/invoicemasterpage" element={<InvoiceMasterPage />} />
            <Route path="/expenses" element={<Expenses />} />
            <Route path="/role" element={<Role />} />
          </Route>
        </Route>

      
      <Route element={<ProtectedRoute allowedRoles={["HR"]} />}>
  <Route element={<HRSidebarLayout />}>
    <Route path="/hr-dashboard" element={<HRDashboard />} />
    <Route path="/employe" element={<Employe />} />
    <Route path="/assets" element={<Assets />} />
    <Route path="/designations" element={<Designations />} />
   < Route path="/payroll" element={<Payroll />} />
   <Route path="/salary" element={<Salary />} />
   <Route path="/salary-template" element={<SalaryTemplate />} />
   <Route path="/department" element={<Departments/>}/>
   <Route path="/genrate-payroll" element={<GeneratePayroll/>}/>
    <Route path="/payslip" element={<PaySlip/>}/>
    <Route path="/finance" element={<Finance/>}/>
     <Route path="/document-verification" element={<DocumentVerifiction/>}/>
   <Route path="/notifications" element={<NotificationsPage/>}/>
   <Route path="/claim-request" element={<ClaimRequest/>}/>
   <Route path="/configuration" element={<Configuration/>}/>
  </Route>
</Route>

        
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
