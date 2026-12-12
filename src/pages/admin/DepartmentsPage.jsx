import React, { useEffect, useState } from 'react';
import { Plus, Building2, Users, Package, Eye, Pencil } from 'lucide-react';
import { orgService } from '@/services/domainServices';
import { useToast } from '@/context/ToastContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select, Textarea } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { LoadingSpinner, EmptyState } from '@/components/ui/Feedback';

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [detailsModal, setDetailsModal] = useState(null);
  const [form, setForm] = useState({ name: '', code: '', description: '', headId: '' });
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  const loadData = async () => {
    try {
      const [depts, empRes] = await Promise.all([
        orgService.listDepartments(),
        orgService.listEmployees({ limit: 100 }),
      ]);
      setDepartments(depts);
      setEmployees(empRes.data.employees || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load departments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditingDept(null);
    setForm({ name: '', code: '', description: '', headId: '' });
    setModalOpen(true);
  };

  const openEdit = (dept) => {
    setEditingDept(dept);
    setForm({
      name: dept.name,
      code: dept.code || '',
      description: dept.description || '',
      headId: dept.head?._id || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = { ...form, headId: form.headId || null };
      if (editingDept) {
        await orgService.updateDepartment(editingDept._id, payload);
        toast.success('Department updated');
      } else {
        await orgService.createDepartment(payload);
        toast.success('Department created');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const openDetails = async (deptId) => {
    try {
      const details = await orgService.getDepartmentDetails(deptId);
      setDetailsModal(details);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load department details');
    }
  };

  if (loading) return <LoadingSpinner label="Loading departments..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Departments</h1>
          <p className="text-sm text-slate-500">Manage organization departments and Department Heads</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> New Department
        </Button>
      </div>

      {departments.length === 0 ? (
        <EmptyState icon={Building2} title="No departments yet" description="Create your first department to organize employees and assets." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {departments.map((dept) => (
            <Card key={dept._id}>
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
                <div>
                  <CardTitle className="text-base">{dept.name}</CardTitle>
                  <Badge variant="secondary" className="mt-1">{dept.code}</Badge>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={() => openDetails(dept._id)} title="View Details">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => openEdit(dept)} title="Edit">
                    <Pencil className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p className="line-clamp-2 text-xs text-slate-500">
                  {dept.description || 'No description provided'}
                </p>
                <div className="text-xs text-slate-600">
                  <span className="font-medium">Head:</span> {dept.head?.fullName || 'Unassigned'}
                </div>
                <div className="flex items-center gap-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" /> {dept.employeeCount} Employees
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Package className="h-3.5 w-3.5" /> {dept.assetCount} Assets
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingDept ? 'Edit Department' : 'Create Department'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Department Name</Label>
            <Input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Engineering"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Department Code</Label>
            <Input
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              placeholder="ENG"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Department Head (Optional)</Label>
            <Select
              value={form.headId}
              onChange={(e) => setForm({ ...form, headId: e.target.value })}
            >
              <option value="">Unassigned</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.fullName} ({emp.email})
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Department responsibilities..."
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : editingDept ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(detailsModal)}
        onClose={() => setDetailsModal(null)}
        title={detailsModal?.department?.name || 'Department Details'}
        className="max-w-2xl"
      >
        {detailsModal && (
          <div className="space-y-5 text-sm">
            <div>
              <h4 className="font-semibold text-slate-900 mb-2">
                Employees ({detailsModal.employees.length})
              </h4>
              {detailsModal.employees.length === 0 ? (
                <p className="text-xs text-slate-500">No employees in this department.</p>
              ) : (
                <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                  {detailsModal.employees.map((e) => (
                    <div key={e._id} className="flex items-center justify-between px-3 py-2">
                      <div>
                        <p className="font-medium text-slate-900">{e.fullName}</p>
                        <p className="text-xs text-slate-500">{e.email}</p>
                      </div>
                      <Badge variant="secondary">{e.role}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 mb-2">
                Department Assets ({detailsModal.assets.length})
              </h4>
              {detailsModal.assets.length === 0 ? (
                <p className="text-xs text-slate-500">No assets assigned to this department.</p>
              ) : (
                <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                  {detailsModal.assets.map((a) => (
                    <div key={a._id} className="flex items-center justify-between px-3 py-2">
                      <div>
                        <p className="font-medium text-slate-900">{a.name} ({a.assetTag})</p>
                        <p className="text-xs text-slate-500">{a.category} • {a.location}</p>
                      </div>
                      <Badge>{a.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
