import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
} from "@mui/material";

import { PaySlipService } from "../../API/HR Services/Payslip.Service";
import { ComplianceService } from "../../API/HR Services/Compliance.Service";
import { DataGrid } from "@mui/x-data-grid";
import CommonPageLayout from "../HR/CommonPageLayout";
const paySlipService = new PaySlipService();
const complianceService = new ComplianceService();

// ✅ currency formatter (2 decimal only)
const formatCurrency = (num = 0) =>
  `₹ ${Number(num).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

function PaySlip() {
  const [paySlips, setPaySlips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [compliance, setCompliance] = useState(null);

  const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  useEffect(() => {
    fetchPaySlips();
    fetchCompliance();
  }, []);

  const fetchPaySlips = async () => {
    try {
      const res = await paySlipService.getAllPayrolls();
      const data = Array.isArray(res) ? res : res?.data || [];
      setPaySlips(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompliance = async () => {
    try {
      const res = await complianceService.getCompliance();
      setCompliance(res?.data?.[0] || null);
    } catch (err) {
      console.error(err);
    }
  };

  // ================= PF =================
  const calculatePF = (components = []) => {
    if (!compliance) return {};

    const pfSalary = components
      .filter(c => c.isPFApplicable)
      .reduce((sum, c) => sum + Number(c.value || 0), 0);

    const limit = Number(compliance.pensionSalaryLimit || 15000);
    const salaryForLimit = limit === 0 ? pfSalary : Math.min(pfSalary, limit);

    const employeePF = salaryForLimit * 0.12;
    const pension = salaryForLimit * 0.0833;
    const employerPF = employeePF - pension;

    return { pfSalary, employeePF, employerPF };
  };

  // ================= ESIC =================
  const calculateESIC = (components = []) => {
    const esicSalary = components
      .filter(c => c.isESIApplicable)
      .reduce((sum, c) => sum + Number(c.value || 0), 0);

    if (esicSalary > 21000)
      return { esicSalary, employeeESIC: 0, employerESIC: 0 };

    return {
      esicSalary,
      employeeESIC: esicSalary * 0.0075,
      employerESIC: esicSalary * 0.0325,
    };
  };

  // ================= PT =================
  const calculatePT = (grossSalary, gender, month) => {
    if (!compliance?.ptSlabs) return 0;

    const slab = compliance.ptSlabs.find(s => {
      const from = Number(s.from) || 0;
      const to = Number(s.to) || 0;

      const genderMatch =
        s.gender?.toLowerCase() === gender?.toLowerCase();

      const salaryMatch =
        to === 0
          ? grossSalary >= from
          : grossSalary >= from && grossSalary <= to;

      return genderMatch && salaryMatch;
    });

    if (!slab) return 0;

    return month === 2
      ? Number(slab.febAmount) || 0
      : Number(slab.marchToJanAmount) || 0;
  };

  // ================= MLWF =================
  const calculateMLWF = (month) => {
    if (month === 6 || month === 12) {
      return {
        employeeMLWF: Number(compliance?.mlwfEmployeeContribution || 25),
        employerMLWF: Number(compliance?.mlwfEmployerContribution || 75),
      };
    }
    return { employeeMLWF: 0, employerMLWF: 0 };
  };

  if (loading)
    return (
      <Box textAlign="center" mt={5}>
        <CircularProgress />
      </Box>
    );

  if (!paySlips.length)
    return <Typography>No PaySlips Found</Typography>;


  const columns = [
  { field: "employeeName", headerName: "Employee", width: 180 },
  { field: "month", headerName: "Month", width: 120 },
  { field: "year", headerName: "Year", width: 100 },

  { field: "gross", headerName: "Gross", width: 130 },
  { field: "pfSalary", headerName: "PF Salary", width: 130 },
  { field: "empPF", headerName: "Emp PF", width: 120 },
  { field: "erPF", headerName: "Er PF", width: 120 },

  { field: "esicSalary", headerName: "ESIC Salary", width: 140 },
  { field: "empESIC", headerName: "Emp ESIC", width: 130 },
  { field: "erESIC", headerName: "Er ESIC", width: 130 },

  { field: "pt", headerName: "PT", width: 100 },
  { field: "mlwfEmp", headerName: "MLWF Emp", width: 130 },
  { field: "mlwfEr", headerName: "MLWF Er", width: 130 },

  {
    field: "net",
    headerName: "Net Salary",
    width: 150,
    renderCell: (params) => (
      <span style={{ fontWeight: "bold", color: "#2e7d32" }}>
        {params.value}
      </span>
    ),
  },
];


const rows = paySlips.map((slip, index) => {
  const pf = calculatePF(slip.components);
  const esic = calculateESIC(slip.components);

  const grossSalary = slip.monthlySalary || 0;
  const gender = slip.employee?.gender || "Male";

  const pt = calculatePT(grossSalary, gender, slip.month);
  const mlwf = calculateMLWF(slip.month);

  const finalNet =
    (slip.netSalary || 0) -
    pt -
    mlwf.employeeMLWF;

  const employeeName =
    slip.employee?.name ||
    `${slip.employee?.firstName || ""} ${slip.employee?.lastName || ""}`;

  return {
    id: index,

    employeeName,
    month: monthNames[slip.month - 1],
    year: slip.year,

    gross: formatCurrency(grossSalary),
    pfSalary: formatCurrency(pf.pfSalary),
    empPF: formatCurrency(pf.employeePF),
    erPF: formatCurrency(pf.employerPF),

    esicSalary: formatCurrency(esic.esicSalary),
    empESIC: formatCurrency(esic.employeeESIC),
    erESIC: formatCurrency(esic.employerESIC),

    pt: formatCurrency(pt),
    mlwfEmp: formatCurrency(mlwf.employeeMLWF),
    mlwfEr: formatCurrency(mlwf.employerMLWF),

    net: formatCurrency(finalNet),
  };
});
  return (
   <CommonPageLayout title={ " Payroll Summary"}>
  {/* <Typography variant="h4" mb={2} fontWeight="bold" mt={-2} ml={-4}>
    Payroll Summary
  </Typography> */}
{/* 
  <Paper elevation={4} sx={{ borderRadius: 3,ml:-4 }}> */}
    <Box sx={{ height: 500, width: "100%" }}>
      <DataGrid
        rows={rows}
        columns={columns}
        pageSize={10}
        rowsPerPageOptions={[10, 20, 50]}
        disableRowSelectionOnClick
      />
    </Box>
  {/* </Paper> */}
</CommonPageLayout>
  );
}

export default PaySlip;
