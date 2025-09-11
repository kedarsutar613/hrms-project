import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "../Pages/auth/Login";
import Dashboard from "../Pages/dashboard/dashboard";
import ProtectedRoute from "./ProtectedRoute";
import SidebarLayout from "../Components/SidebarLayout";
import PlanSubcription from "../Pages/PlanSubcription";
import CompanyRegistration from "../Pages/CompanyRegistration";
import FirmMasterPage from "../Pages/Firm";
import QuotationMasterPage from "../Pages/quatation";
import InvoiceMasterPage from "../Pages/Invoice";
import Expenses from "../Pages/Expenses";
export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<SidebarLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/plan-subscription" element={<PlanSubcription />} />
           <Route path="/company" element={<CompanyRegistration/>}/>
             <Route path="/firm" element={<FirmMasterPage/>}/>
              <Route path="/quatation" element={<QuotationMasterPage/>}/>
            <Route path="/invoicemasterpage" element={<InvoiceMasterPage />} />
            <Route path="/expenses" element={<Expenses />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
