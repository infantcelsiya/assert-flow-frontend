import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Check, X, UserCog, Wrench } from 'lucide-react';
import { maintenanceService, assetService } from '@/services/domainServices';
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

export default function MaintenancePage() {
  const { user } = useAuth();
  const canManage = ['Admin', 'Asset Manager'].includes(user?.role);
  const toast = useToast();

  const [requests, setRequests] = useState([]);
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createModal, setCreateModal] = useState(false);
  const [techModal, setTechModal] = useState(null);
  const [progressModal, setProgressModal] = useState(null);

  const [form, setForm] = useState({
    assetId: '',
    issueTitle: '',
    issueDescription: '',
    priority: 'Medium',
    quantity: 1,
  });
  const [evidenceFile, setEvidenceFile] = useState(null);
  const [techForm, setTechForm] = useState({ technicianName: '', technicianContact: '' });
  const [progressForm, setProgressForm] = useState({
    status: 'Resolved',
    repairDetails: '',
    cost: 0,
    fitForUse: true,
  });
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [maintRes, astRes] = await Promise.all([
        maintenanceService.list({ limit: 50 }),
        assetService.list({ limit: 100 }),
      ]);
      setRequests(maintRes.data.requests || []);
      setAssets(astRes.data.assets || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load maintenance requests');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (evidenceFile) fd.append('evidence', evidenceFile);
      await maintenanceService.submit(fd);
      toast.success('Maintenance request submitted');
      setCreateModal(false);
      setForm({ assetId: '', issueTitle: '', issueDescription: '', priority: 'Medium', quantity: 1 });
      setEvidenceFile(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReview = async (id, decision) => {
    try {
      await maintenanceService.review(id, { decision });
      toast.success(`Maintenance request ${decision === 'approve' ? 'approved' : 'rejected'}`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Review failed');
    }
  };

  const handleAssignTech = async (e) => {
    e.preventDefault();
    if (!techModal) return;
    try {
      await maintenanceService.assignTechnician(techModal._id, techForm);
      toast.success('Technician assigned');
      setTechModal(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Assignment failed');
    }
  };

  const handleProgress = async (e) => {
    e.preventDefault();
    if (!progressModal) return;
    try {
      await maintenanceService.updateProgress(progressModal._id, {
        ...progressForm,
        cost: Number(progressForm.cost),
      });
      toast.success('Maintenance progress updated');
      setProgressModal(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Maintenance Management</h1>
          <p className="text-sm text-slate-500">Report issues, approve repairs, assign technicians, and track resolution</p>
        </div>
        <Button onClick={() => setCreateModal(true)}>
          <Plus className="h-4 w-4" /> Report Issue
        </Button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : requests.length === 0 ? (
        <EmptyState title="No maintenance requests" description="Reported asset issues will appear here." />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Asset</TableHead>
                <TableHead>Issue</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Technician</TableHead>
                <TableHead>Cost</TableHead>
                <TableHead>Status</TableHead>
                {canManage && <TableHead className="text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((m) => (
                <TableRow key={m._id}>
                  <TableCell>
                    <p className="font-medium text-slate-900">{m.asset?.name}</p>
                    <p className="font-mono text-xs text-slate-400">{m.asset?.assetTag}</p>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-slate-900">{m.issueTitle}</p>
                    <p className="text-xs text-slate-500">By {m.reportedBy?.fullName}</p>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        m.priority === 'Critical' || m.priority === 'High'
                          ? 'destructive'
                          : m.priority === 'Medium'
                          ? 'warning'
                          : 'secondary'
                      }
                    >
                      {m.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>{m.technicianName || '—'}</TableCell>
                  <TableCell>${m.cost || 0}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        m.status === 'Resolved'
                          ? 'success'
                          : m.status === 'Rejected'
                          ? 'destructive'
                          : 'info'
                      }
                    >
                      {m.status}
                    </Badge>
                  </TableCell>
                  {canManage && (
                    <TableCell className="text-right space-x-1">
                      {m.status === 'Pending' && (
                        <>
                          <Button size="sm" variant="outline" onClick={() => handleReview(m._id, 'approve')}>
                            <Check className="h-3.5 w-3.5 text-emerald-600" /> Approve
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => handleReview(m._id, 'reject')}>
                            <X className="h-3.5 w-3.5 text-red-600" /> Reject
                          </Button>
                        </>
                      )}
                      {m.status === 'Approved' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setTechModal(m);
                            setTechForm({ technicianName: '', technicianContact: '' });
                          }}
                        >
                          <UserCog className="h-3.5 w-3.5" /> Assign Tech
                        </Button>
                      )}
                      {['Approved', 'Technician Assigned', 'In Progress'].includes(m.status) && (
                        <Button
                          size="sm"
                          onClick={() => {
                            setProgressModal(m);
                            setProgressForm({
                              status: 'Resolved',
                              repairDetails: m.repairDetails || '',
                              cost: m.cost || 0,
                              fitForUse: true,
                            });
                          }}
                        >
                          <Wrench className="h-3.5 w-3.5" /> Update
                        </Button>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Report Issue Modal */}
      <Modal open={createModal} onClose={() => setCreateModal(false)} title="Submit Maintenance Request">
        <form onSubmit={handleSubmit} className="space-y-3.5">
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
          <div className="space-y-1">
            <Label>Issue Title</Label>
            <Input required value={form.issueTitle} onChange={(e) => setForm({ ...form, issueTitle: e.target.value })} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Priority</Label>
              <Select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Evidence Image (Optional)</Label>
              <Input type="file" accept="image/*" onChange={(e) => setEvidenceFile(e.target.files?.[0] || null)} />
            </div>
          </div>
          <div className="space-y-1">
            <Label>Issue Description</Label>
            <Textarea
              required
              value={form.issueDescription}
              onChange={(e) => setForm({ ...form, issueDescription: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateModal(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting}>Submit Request</Button>
          </div>
        </form>
      </Modal>

      {/* Assign Technician Modal */}
      <Modal open={Boolean(techModal)} onClose={() => setTechModal(null)} title="Assign Technician">
        <form onSubmit={handleAssignTech} className="space-y-3.5">
          <div className="space-y-1">
            <Label>Technician Name</Label>
            <Input
              required
              value={techForm.technicianName}
              onChange={(e) => setTechForm({ ...techForm, technicianName: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Technician Contact</Label>
            <Input
              value={techForm.technicianContact}
              onChange={(e) => setTechForm({ ...techForm, technicianContact: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setTechModal(null)}>Cancel</Button>
            <Button type="submit">Assign</Button>
          </div>
        </form>
      </Modal>

      {/* Update Progress Modal */}
      <Modal open={Boolean(progressModal)} onClose={() => setProgressModal(null)} title="Update Repair Progress">
        <form onSubmit={handleProgress} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Status</Label>
              <Select
                value={progressForm.status}
                onChange={(e) => setProgressForm({ ...progressForm, status: e.target.value })}
              >
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Repair Cost ($)</Label>
              <Input
                type="number"
                min={0}
                step="0.01"
                value={progressForm.cost}
                onChange={(e) => setProgressForm({ ...progressForm, cost: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label>Repair Details</Label>
            <Textarea
              value={progressForm.repairDetails}
              onChange={(e) => setProgressForm({ ...progressForm, repairDetails: e.target.value })}
            />
          </div>
          {progressForm.status === 'Resolved' && (
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={progressForm.fitForUse}
                onChange={(e) => setProgressForm({ ...progressForm, fitForUse: e.target.checked })}
              />
              Asset is confirmed fit for use (restore to Available)
            </label>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setProgressModal(null)}>Cancel</Button>
            <Button type="submit">Save Progress</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
