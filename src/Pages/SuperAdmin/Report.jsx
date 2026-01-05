import React, { useEffect, useState } from 'react';
import { DataGrid } from '@mui/x-data-grid';
import { InvoiceService } from '../../API/SuperAdmin/Invoice.Service';

const invoiceService = new InvoiceService();

function Report() {
  const [invoices, setInvoices] = useState([]);

  const fetchInvoices = async () => {
    try {
      const response = await invoiceService.getInvoice();
      const data = response?.data || response;
      setInvoices(Array.isArray(data) ? data : [data]);
      console.log('invoice data:', data);
    } catch (err) {
      console.error('Error fetching invoices:', err);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const columns = [
    { field: 'invoiceNumber', headerName: 'Invoice No', flex: 1 },
    { field: 'client', headerName: 'Client', flex: 1 },

    {
      field: 'invoiceDate',
      headerName: 'Invoice Date',
      flex: 1,
    },
    {
      field: 'dueDate',
      headerName: 'Due Date',
      flex: 1,
    },
    { field: 'subTotal', headerName: 'Subtotal', flex: 1 },
    { field: 'taxTotal', headerName: 'Tax', flex: 1 },
    { field: 'total', headerName: 'Total Amount', flex: 1 },
    { field: 'balanceDue', headerName: 'Balance Due', flex: 1 },
    {
      field: 'pdfLink',
      headerName: 'Invoice PDF',
      flex: 1.2,
      renderCell: (params) =>
        params.value ? (
          <a href={params.value} target="_blank" rel="noopener noreferrer">
            Download
          </a>
        ) : (
          '-'
        ),
    },
  ];

  return (
    <div
      style={{
        height: 600,
        width: '100%',
        padding: '20px',
        marginTop: '-40px',
      }}
    >
      <h1>Invoice Report</h1>
      <DataGrid
        rows={invoices}
        columns={columns}
        getRowId={(row) => row._id}
        pageSize={10}
        disableRowSelectionOnClick
      />
    </div>
  );
}

export default Report;
