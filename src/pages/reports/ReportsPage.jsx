import React, { useEffect, useState, useCallback } from 'react';
import { FileDown, FileSpreadsheet, FileText } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { reportService, orgService } from '@/services/domainServices';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table';
import { LoadingSpinner, EmptyState } from '@/components/ui/Feedback';

const REPORT_TYPES = [
  { value: 'inventory', label: 'Asset Inventory Report' },
  { value: 'availability', label: 'Available & Allocated Assets' },
  { value: 'department-allocation', label: 'Department-wise Allocation' },
  { value: 'utilization', label: 'Asset Utilization' },
  { value: 'idle-assets', label: 'Idle Assets' },
  { value: 'maintenance', label: 'Maintenance Report' },
  { value: 'retirement', label: 'Asset Retirement Report' },
  { value: 'bookings', label: 'Booking Analytics' },
  { value: 'transfers', label: 'Transfer History' },
  { value: 'audit-discrepancy', label: 'Audit Discrepancy Report' },
];

export default function ReportsPage() {
  const { user } = useAuth();
  const isDeptHead = user?.role === 'Department Head';
  const toast = useToast();

  const [reportType, setReportType] = useState('inventory');
  const [departments, setDepartments] = useState([]);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    departmentId: '',
    category: '',
    search: '',
  });
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orgService.listDepartments().then(setDepartments).catch(() => {});
  }, []);

  const loadReport = useCallback(async () => {
    setLoading(true);
    try {
      const res = await reportService.getReport(reportType, filters);
      setRows(res.rows || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate report');
    } finally {
      setLoading(false);
    }
  }, [reportType, filters, toast]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const columns = rows.length > 0 ? Object.keys(rows[0]) : [];

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Report');
    XLSX.writeFile(wb, `assetflow-${reportType}-report.xlsx`);
  };

  const exportCSV = () => {
    const ws = XLSX.utils.json_to_sheet(rows);
    const csv = XLSX.utils.sheet_to_csv(ws);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `assetflow-${reportType}-report.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportPDF = () => {
    const doc = new jsPDF({ orientation: 'landscape' });
    const label = REPORT_TYPES.find((r) => r.value === reportType)?.label || reportType;
    doc.setFontSize(14);
    doc.text(`AssetFlow — ${label}`, 14, 16);
    autoTable(doc, {
      startY: 22,
      head: [columns],
      body: rows.map((r) => columns.map((c) => String(r[c] ?? ''))),
      styles: { fontSize: 8 },
    });
    doc.save(`assetflow-${reportType}-report.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reports & Analytics</h1>
          <p className="text-sm text-slate-500">Live database reports with PDF, Excel, and CSV export</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={exportPDF} disabled={rows.length === 0}>
            <FileText className="h-4 w-4" /> PDF
          </Button>
          <Button variant="outline" size="sm" onClick={exportExcel} disabled={rows.length === 0}>
            <FileSpreadsheet className="h-4 w-4" /> Excel
          </Button>
          <Button variant="outline" size="sm" onClick={exportCSV} disabled={rows.length === 0}>
            <FileDown className="h-4 w-4" /> CSV
          </Button>
        </div>
      </div>

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-5">
          <Select value={reportType} onChange={(e) => setReportType(e.target.value)}>
            {REPORT_TYPES.map((rt) => (
              <option key={rt.value} value={rt.value}>{rt.label}</option>
            ))}
          </Select>
          {!isDeptHead && (
            <Select
              value={filters.departmentId}
              onChange={(e) => setFilters({ ...filters, departmentId: e.target.value })}
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>{d.name}</option>
              ))}
            </Select>
          )}
          <Input
            type="date"
            value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
          />
          <Input
            type="date"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
          />
          <Input
            placeholder="Search or category..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
        </div>
      </Card>

      {loading ? (
        <LoadingSpinner />
      ) : rows.length === 0 ? (
        <EmptyState title="No records match this report" description="Try changing the report type or filters." />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((col) => (
                  <TableHead key={col}>{col}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row, idx) => (
                <TableRow key={idx}>
                  {columns.map((col) => (
                    <TableCell key={col}>{String(row[col] ?? '-')}</TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
