import React, { useEffect, useState, useCallback } from 'react';
import { Plus, ClipboardCheck, Lock, Eye } from 'lucide-react';
import { auditService, orgService } from '@/services/domainServices';
import { useToast } from '@/context/ToastContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table';
import { LoadingSpinner, EmptyState } from '@/components/ui/Feedback';

export default function AuditsPage() {
  const toast = useToast();
  const [audits, setAudits] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  const [createModal, setCreateModal] = useState(false);
  const [selectedAudit, setSelectedAudit] = useState(null);
  const [form, setForm] = useState({ title: '', location: '', departmentIds: [], auditorIds: [] });
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [audList, depts, empRes] = await Promise.all([
        auditService.list(),
        orgService.listDepartments(),
        orgService.listEmployees({ limit: 100, status: 'Active' }),
      ]);
      setAudits(audList);
      setDepartments(depts);
      setEmployees(empRes.data.employees || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load audits');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await auditService.create(form);
      toast.success('Audit cycle created');
      setCreateModal(false);
      setForm({ title: '', location: '', departmentIds: [], auditorIds: [] });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create audit');
    } finally {
      setSubmitting(false);
    }
  };

  const openAudit = async (id) => {
    try {
      const details = await auditService.getDetails(id);
      setSelectedAudit(details);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load audit');
    }
  };

  const handleVerifyItem = async (itemId, status) => {
    if (!selectedAudit) return;
    try {
      const fd = new FormData();
      fd.append('status', status);
      await auditService.verifyItem(selectedAudit._id, itemId, fd);
      toast.success(`Marked as ${status}`);
      openAudit(selectedAudit._id);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
    }
  };

  const handleMarkLost = async (itemId) => {
    if (!selectedAudit) return;
    try {
      await auditService.markLost(selectedAudit._id, itemId);
      toast.warning('Asset marked as Lost');
      openAudit(selectedAudit._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to mark lost');
    }
  };

  const handleCloseAudit = async (id) => {
    try {
      await auditService.close(id);
      toast.success('Audit closed and locked');
      if (selectedAudit?._id === id) openAudit(id);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to lock audit');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Asset Auditing</h1>
          <p className="text-sm text-slate-500">Create audit cycles, verify physical assets, and track discrepancies</p>
        </div>
        <Button onClick={() => setCreateModal(true)}>
          <Plus className="h-4 w-4" /> New Audit Cycle
        </Button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : audits.length === 0 ? (
        <EmptyState icon={ClipboardCheck} title="No audit cycles" description="Start an audit cycle to verify organization assets." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {audits.map((a) => (
            <Card key={a._id}>
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                <CardTitle className="text-base">{a.title}</CardTitle>
                <Badge
                  variant={
                    a.status === 'Locked' ? 'secondary' : a.status === 'Completed' ? 'success' : 'info'
                  }
                >
                  {a.status}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-slate-600">
                <p>Location: {a.location || 'All Locations'}</p>
                <p>Assets in Scope: {a.items?.length || 0}</p>
                <p>Auditors: {a.auditors?.map((u) => u.fullName).join(', ') || '-'}</p>
                <div className="flex gap-2 pt-2">
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => openAudit(a._id)}>
                    <Eye className="h-3.5 w-3.5" /> Inspect
                  </Button>
                  {a.status !== 'Locked' && (
                    <Button size="sm" variant="secondary" onClick={() => handleCloseAudit(a._id)}>
                      <Lock className="h-3.5 w-3.5" /> Lock
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal open={createModal} onClose={() => setCreateModal(false)} title="Create Audit Cycle">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <div className="space-y-1">
            <Label>Audit Title</Label>
            <Input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Q4 Physical Asset Audit"
            />
          </div>
          <div className="space-y-1">
            <Label>Location Filter (Optional)</Label>
            <Input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="HQ Building A"
            />
          </div>
          <div className="space-y-1">
            <Label>Department (Optional)</Label>
            <Select
              value={form.departmentIds[0] || ''}
              onChange={(e) =>
                setForm({ ...form, departmentIds: e.target.value ? [e.target.value] : [] })
              }
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>{d.name}</option>
              ))}
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Assign Auditor</Label>
            <Select
              required
              value={form.auditorIds[0] || ''}
              onChange={(e) =>
                setForm({ ...form, auditorIds: e.target.value ? [e.target.value] : [] })
              }
            >
              <option value="">Select auditor...</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.fullName} ({emp.role})
                </option>
              ))}
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setCreateModal(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting}>Create Audit</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(selectedAudit)}
        onClose={() => setSelectedAudit(null)}
        title={`Audit Verification — ${selectedAudit?.title || ''}`}
        className="max-w-4xl"
      >
        {selectedAudit && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>Status: <strong>{selectedAudit.status}</strong></span>
              {selectedAudit.status !== 'Locked' && (
                <Button size="sm" variant="secondary" onClick={() => handleCloseAudit(selectedAudit._id)}>
                  <Lock className="h-3.5 w-3.5" /> Close & Lock Audit
                </Button>
              )}
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Asset</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Expected Qty</TableHead>
                  <TableHead>Audit Status</TableHead>
                  <TableHead className="text-right">Verify</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {selectedAudit.items.map((item) => (
                  <TableRow key={item._id}>
                    <TableCell>
                      <p className="font-medium">{item.asset?.name}</p>
                      <p className="font-mono text-xs text-slate-400">{item.asset?.assetTag}</p>
                    </TableCell>
                    <TableCell>{item.asset?.location}</TableCell>
                    <TableCell>{item.expectedQuantity}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          item.status === 'Verified'
                            ? 'success'
                            : item.status === 'Pending'
                            ? 'secondary'
                            : 'destructive'
                        }
                      >
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      {selectedAudit.status !== 'Locked' && (
                        <>
                          <Button size="sm" variant="outline" onClick={() => handleVerifyItem(item._id, 'Verified')}>
                            Verify
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => handleVerifyItem(item._id, 'Damaged')}>
                            Damaged
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => handleVerifyItem(item._id, 'Missing')}>
                            Missing
                          </Button>
                        </>
                      )}
                      {['Missing', 'Not Found'].includes(item.status) && item.asset?.status !== 'Lost' && (
                        <Button size="sm" variant="destructive" onClick={() => handleMarkLost(item._id)}>
                          Mark Lost
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Modal>
    </div>
  );
}
