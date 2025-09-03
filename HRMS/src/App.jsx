import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Components/Navbar";  

function App() {
  return (
    <div>
     
      <Navbar />
      <div style={{ padding: "20px" }}>
        <Outlet />
      </div>
    </div>
  );
}

export default App;
