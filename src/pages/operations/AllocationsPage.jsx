import React, { useEffect, useState, useCallback } from 'react';
import { Plus, RotateCcw } from 'lucide-react';
import { allocationService, assetService, orgService } from '@/services/domainServices';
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
import { Pagination } from '@/components/ui/Pagination';
import { LoadingSpinner, EmptyState } from '@/components/ui/Feedback';

export default function AllocationsPage() {
  const { user } = useAuth();
  const canManage = ['Admin', 'Asset Manager'].includes(user?.role);
  const toast = useToast();

  const [allocations, setAllocations] = useState([]);
  const [assets, setAssets] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [returnModal, setReturnModal] = useState(null);
  const [returnForm, setReturnForm] = useState({ returnCondition: 'Good', notes: '' });
  const [form, setForm] = useState({
    assetId: '',
    allocatedToUserId: '',
    allocatedToDepartmentId: '',
    quantity: 1,
    allocationDate: new Date().toISOString().slice(0, 10),
    expectedReturnDate: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await allocationService.list({ status: statusFilter, page, limit: 15 });
      setAllocations(res.data.allocations || []);
      setTotalPages(res.meta?.totalPages || 1);

      if (canManage) {
        const [astRes, empRes, depts] = await Promise.all([
          assetService.list({ limit: 100 }),
          orgService.listEmployees({ limit: 100, status: 'Active' }),
          orgService.listDepartments(),
        ]);
        setAssets((astRes.data.assets || []).filter((a) => a.availableQuantity > 0));
        setEmployees(empRes.data.employees || []);
        setDepartments(depts);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load allocations');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page, canManage, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAllocate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await allocationService.allocate({
        ...form,
        quantity: Number(form.quantity),
        allocatedToUserId: form.allocatedToUserId || null,
        allocatedToDepartmentId: form.allocatedToDepartmentId || null,
        expectedReturnDate: form.expectedReturnDate || null,
      });
      toast.success('Asset allocated successfully');
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Allocation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReturn = async (e) => {
    e.preventDefault();
    if (!returnModal) return;
    setSubmitting(true);
    try {
      await allocationService.returnAsset(returnModal._id, returnForm);
      toast.success('Asset returned');
      setReturnModal(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Return failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {user?.role === 'Employee' ? 'My Allocated Assets' : 'Asset Allocations & Returns'}
          </h1>
          <p className="text-sm text-slate-500">Track active assignments, due dates, and returns</p>
        </div>
        <div className="flex items-center gap-3">
          <Select
            className="w-40"
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Overdue">Overdue</option>
            <option value="Returned">Returned</option>
          </Select>
          {canManage && (
            <Button onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4" /> Allocate Asset
            </Button>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : allocations.length === 0 ? (
        <EmptyState title="No allocations found" description="Allocated assets will appear here." />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Asset</TableHead>
                <TableHead>Assigned To</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>Allocated Date</TableHead>
                <TableHead>Expected Return</TableHead>
                <TableHead>Status</TableHead>
                {canManage && <TableHead className="text-right">Action</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {allocations.map((al) => (
                <TableRow key={al._id}>
                  <TableCell>
                    <p className="font-medium text-slate-900">{al.asset?.name}</p>
                    <p className="font-mono text-xs text-slate-400">{al.asset?.assetTag}</p>
                  </TableCell>
                  <TableCell>
                    {al.allocatedToUser?.fullName || al.allocatedToDepartment?.name || '-'}
                  </TableCell>
                  <TableCell>{al.quantity}</TableCell>
                  <TableCell>{new Date(al.allocationDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    {al.expectedReturnDate ? new Date(al.expectedReturnDate).toLocaleDateString() : '—'}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        al.status === 'Returned'
                          ? 'success'
                          : al.status === 'Overdue'
                          ? 'destructive'
                          : 'info'
                      }
                    >
                      {al.status}
                    </Badge>
                  </TableCell>
                  {canManage && (
                    <TableCell className="text-right">
                      {al.status !== 'Returned' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setReturnModal(al);
                            setReturnForm({ returnCondition: 'Good', notes: '' });
                          }}
                        >
                          <RotateCcw className="h-3.5 w-3.5" /> Return
                        </Button>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </Card>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Allocate Asset">
        <form onSubmit={handleAllocate} className="space-y-3.5">
          <div className="space-y-1">
            <Label>Asset</Label>
            <Select required value={form.assetId} onChange={(e) => setForm({ ...form, assetId: e.target.value })}>
              <option value="">Select available asset...</option>
              {assets.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.assetTag} — {a.name} (Avail: {a.availableQuantity})
                </option>
              ))}
            </Select>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Employee (Optional)</Label>
              <Select
                value={form.allocatedToUserId}
                onChange={(e) => setForm({ ...form, allocatedToUserId: e.target.value })}
              >
                <option value="">Select employee...</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>{emp.fullName}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Department (Optional)</Label>
              <Select
                value={form.allocatedToDepartmentId}
                onChange={(e) => setForm({ ...form, allocatedToDepartmentId: e.target.value })}
              >
                <option value="">Select department...</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>{d.name}</option>
                ))}
              </Select>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label>Quantity</Label>
              <Input
                type="number"
                min={1}
                required
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label>Allocation Date</Label>
              <Input
                type="date"
                required
                value={form.allocationDate}
                onChange={(e) => setForm({ ...form, allocationDate: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label>Expected Return</Label>
              <Input
                type="date"
                value={form.expectedReturnDate}
                onChange={(e) => setForm({ ...form, expectedReturnDate: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label>Notes</Label>
            <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Allocating...' : 'Allocate'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(returnModal)} onClose={() => setReturnModal(null)} title="Return Asset">
        <form onSubmit={handleReturn} className="space-y-3.5">
          <div className="space-y-1">
            <Label>Return Condition</Label>
            <Select
              value={returnForm.returnCondition}
              onChange={(e) => setReturnForm({ ...returnForm, returnCondition: e.target.value })}
            >
              {['New', 'Good', 'Fair', 'Poor', 'Damaged'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Return Notes</Label>
            <Textarea
              value={returnForm.notes}
              onChange={(e) => setReturnForm({ ...returnForm, notes: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setReturnModal(null)}>Cancel</Button>
            <Button type="submit" disabled={submitting}>Confirm Return</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
