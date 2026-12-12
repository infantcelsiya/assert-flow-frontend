import React, { useEffect, useState, useCallback } from 'react';
import { Activity } from 'lucide-react';
import { notificationService } from '@/services/domainServices';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table';
import { Pagination } from '@/components/ui/Pagination';
import { LoadingSpinner, EmptyState } from '@/components/ui/Feedback';

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState([]);
  const [moduleFilter, setModuleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await notificationService.listActivityLogs({ module: moduleFilter, page, limit: 25 });
      setLogs(res.data.logs || []);
      setTotalPages(res.meta?.totalPages || 1);
    } finally {
      setLoading(false);
    }
  }, [moduleFilter, page]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Activity Logs</h1>
          <p className="text-sm text-slate-500">Organization audit trail of user actions across modules</p>
        </div>
        <Select
          className="w-48"
          value={moduleFilter}
          onChange={(e) => { setModuleFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Modules</option>
          <option value="organization">Organization</option>
          <option value="department">Department</option>
          <option value="employee">Employee</option>
          <option value="asset">Asset</option>
          <option value="allocation">Allocation</option>
          <option value="transfer">Transfer</option>
          <option value="booking">Booking</option>
          <option value="maintenance">Maintenance</option>
          <option value="audit">Audit</option>
        </Select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : logs.length === 0 ? (
        <EmptyState icon={Activity} title="No activity logs yet" />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Module</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Timestamp</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => (
                <TableRow key={log._id}>
                  <TableCell className="font-medium text-slate-900">{log.user?.fullName || '-'}</TableCell>
                  <TableCell>{log.user?.role || '-'}</TableCell>
                  <TableCell><Badge variant="secondary">{log.module}</Badge></TableCell>
                  <TableCell>{log.action}</TableCell>
                  <TableCell className="text-xs text-slate-500">
                    {new Date(log.createdAt).toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </Card>
      )}
    </div>
  );
}
