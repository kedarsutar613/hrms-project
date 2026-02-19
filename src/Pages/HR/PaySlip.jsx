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

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" fontWeight="bold" mb={2}>
        Payroll Summary
      </Typography>

      <Paper elevation={4} sx={{ borderRadius: 3 }}>
        <TableContainer>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                {[
                  "Employee","Month","Year","Gross","PF Salary",
                  "Emp PF","Er PF","ESIC Salary","Emp ESIC",
                  "Er ESIC","PT","MLWF Emp","MLWF Er","Net Salary"
                ].map((head) => (
                  <TableCell
                    key={head}
                    sx={{
                      fontWeight: "bold",
                      background: "#1976d2",
                      color: "#fff",
                      whiteSpace: "nowrap"
                    }}
                  >
                    {head}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {paySlips.map((slip, index) => {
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

                return (
                  <TableRow
                    key={index}
                    hover
                    sx={{
                      "&:nth-of-type(odd)": { backgroundColor: "#fafafa" },
                    }}
                  >
                    <TableCell>{employeeName}</TableCell>
                    <TableCell>{monthNames[slip.month - 1]}</TableCell>
                    <TableCell>{slip.year}</TableCell>
                    <TableCell>{formatCurrency(grossSalary)}</TableCell>
                    <TableCell>{formatCurrency(pf.pfSalary)}</TableCell>
                    <TableCell>{formatCurrency(pf.employeePF)}</TableCell>
                    <TableCell>{formatCurrency(pf.employerPF)}</TableCell>
                    <TableCell>{formatCurrency(esic.esicSalary)}</TableCell>
                    <TableCell>{formatCurrency(esic.employeeESIC)}</TableCell>
                    <TableCell>{formatCurrency(esic.employerESIC)}</TableCell>
                    <TableCell>{formatCurrency(pt)}</TableCell>
                    <TableCell>{formatCurrency(mlwf.employeeMLWF)}</TableCell>
                    <TableCell>{formatCurrency(mlwf.employerMLWF)}</TableCell>
                    <TableCell sx={{ fontWeight: "bold", color: "#2e7d32" }}>
                      {formatCurrency(finalNet)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}

export default PaySlip;
