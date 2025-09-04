import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "../App";                  
import Login from "../Pages/auth/Login";  


export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public route */}
        <Route path="/login" element={<Login />} />

       
        <Route path="/" element={<App />}>
        
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
