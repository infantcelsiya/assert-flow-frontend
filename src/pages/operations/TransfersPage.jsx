import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Check, X } from 'lucide-react';
import { transferService, assetService, orgService } from '@/services/domainServices';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select, Textarea } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table';
import { LoadingSpinner, EmptyState } from '@/components/ui/Feedback';

export default function TransfersPage() {
  const { user } = useAuth();
  const canReview = ['Admin', 'Asset Manager', 'Department Head'].includes(user?.role);
  const toast = useToast();

  const [transfers, setTransfers] = useState([]);
  const [assets, setAssets] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    assetId: '',
    toUserId: '',
    toDepartmentId: '',
    quantity: 1,
    reason: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [trRes, astRes, empRes, depts] = await Promise.all([
        transferService.list({ limit: 50 }),
        assetService.list({ limit: 100 }),
        orgService.listEmployees({ limit: 100, status: 'Active' }),
        orgService.listDepartments(),
      ]);
      setTransfers(trRes.data.transfers || []);
      setAssets(astRes.data.assets || []);
      setEmployees(empRes.data.employees || []);
      setDepartments(depts);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load transfers');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleRequest = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await transferService.request({
        ...form,
        quantity: Number(form.quantity),
        toUserId: form.toUserId || null,
        toDepartmentId: form.toDepartmentId || null,
      });
      toast.success('Transfer request submitted');
      setModalOpen(false);
      setForm({ assetId: '', toUserId: '', toDepartmentId: '', quantity: 1, reason: '', notes: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit transfer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReview = async (id, decision) => {
    try {
      await transferService.review(id, { decision });
      toast.success(`Transfer ${decision === 'approve' ? 'approved' : 'rejected'}`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Review failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Asset Transfers</h1>
          <p className="text-sm text-slate-500">Request and approve asset transfers between employees and departments</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" /> Request Transfer
        </Button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : transfers.length === 0 ? (
        <EmptyState title="No transfer requests" description="Transfer requests will appear here." />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Asset</TableHead>
                <TableHead>From</TableHead>
                <TableHead>Destination</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
                {canReview && <TableHead className="text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {transfers.map((tr) => (
                <TableRow key={tr._id}>
                  <TableCell>
                    <p className="font-medium text-slate-900">{tr.asset?.name}</p>
                    <p className="font-mono text-xs text-slate-400">{tr.asset?.assetTag}</p>
                  </TableCell>
                  <TableCell>{tr.fromUser?.fullName || tr.fromDepartment?.name || '-'}</TableCell>
                  <TableCell>{tr.toUser?.fullName || tr.toDepartment?.name || '-'}</TableCell>
                  <TableCell className="max-w-xs truncate">{tr.reason}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        tr.status === 'Transferred'
                          ? 'success'
                          : tr.status === 'Rejected'
                          ? 'destructive'
                          : 'warning'
                      }
                    >
                      {tr.status}
                    </Badge>
                  </TableCell>
                  {canReview && (
                    <TableCell className="text-right space-x-1">
                      {['Pending', 'Department Approved'].includes(tr.status) && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleReview(tr._id, 'approve')}
                          >
                            <Check className="h-3.5 w-3.5 text-emerald-600" /> Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleReview(tr._id, 'reject')}
                          >
                            <X className="h-3.5 w-3.5 text-red-600" /> Reject
                          </Button>
                        </>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Request Asset Transfer">
        <form onSubmit={handleRequest} className="space-y-3.5">
          <div className="space-y-1">
            <Label>Asset</Label>
            <Select required value={form.assetId} onChange={(e) => setForm({ ...form, assetId: e.target.value })}>
              <option value="">Select asset...</option>
              {assets.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.assetTag} — {a.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Destination Employee</Label>
              <Select value={form.toUserId} onChange={(e) => setForm({ ...form, toUserId: e.target.value })}>
                <option value="">Select employee...</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>{e.fullName}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Destination Department</Label>
              <Select
                value={form.toDepartmentId}
                onChange={(e) => setForm({ ...form, toDepartmentId: e.target.value })}
              >
                <option value="">Select department...</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>{d.name}</option>
                ))}
              </Select>
            </div>
          </div>
          <div className="space-y-1">
            <Label>Transfer Reason</Label>
            <Input
              required
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="e.g. Project reassignment"
            />
          </div>
          <div className="space-y-1">
            <Label>Additional Notes</Label>
            <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Request'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
