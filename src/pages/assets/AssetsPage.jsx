import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Eye, Pencil, PackagePlus, Download, Package } from 'lucide-react';
import * as XLSX from 'xlsx';
import { assetService, orgService } from '@/services/domainServices';
import { getAssetFileUrl } from '@/services/api';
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
import { StatCard } from '@/components/common/StatCard';

const STATUS_BADGE = {
  Available: 'success',
  Allocated: 'info',
  Reserved: 'secondary',
  'Under Maintenance': 'warning',
  Lost: 'destructive',
  Retired: 'outline',
  Disposed: 'outline',
};

const initialForm = {
  name: '',
  category: '',
  description: '',
  trackingType: 'Individual',
  totalQuantity: 1,
  availableQuantity: 1,
  unitPrice: 0,
  location: '',
  condition: 'Good',
  purchaseDate: '',
  serialNumber: '',
  departmentId: '',
  isBookable: false,
  status: 'Available',
};

export default function AssetsPage() {
  const { user } = useAuth();
  const canManage = ['Admin', 'Asset Manager'].includes(user?.role);
  const toast = useToast();

  const [assets, setAssets] = useState([]);
  const [summary, setSummary] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [trackingFilter, setTrackingFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [formModal, setFormModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [imageFile, setImageFile] = useState(null);
  const [docFiles, setDocFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const [stockModal, setStockModal] = useState(null);
  const [stockQty, setStockQty] = useState(1);
  const [detailsModal, setDetailsModal] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [assetRes, sumRes, depts] = await Promise.all([
        assetService.list({
          search,
          category: categoryFilter,
          status: statusFilter,
          trackingType: trackingFilter,
          page,
          limit: 15,
        }),
        assetService.getSummary(),
        orgService.listDepartments(),
      ]);
      setAssets(assetRes.data.assets || []);
      setTotalPages(assetRes.meta?.totalPages || 1);
      setSummary(sumRes);
      setDepartments(depts);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load assets');
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, statusFilter, trackingFilter, page, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(initialForm);
    setImageFile(null);
    setDocFiles([]);
    setFormModal(true);
  };

  const openEdit = (asset) => {
    setEditing(asset);
    setForm({
      name: asset.name,
      category: asset.category,
      description: asset.description || '',
      trackingType: asset.trackingType,
      totalQuantity: asset.totalQuantity,
      availableQuantity: asset.availableQuantity,
      unitPrice: asset.unitPrice || 0,
      location: asset.location,
      condition: asset.condition,
      purchaseDate: asset.purchaseDate ? asset.purchaseDate.slice(0, 10) : '',
      serialNumber: asset.serialNumber || '',
      departmentId: asset.department?._id || '',
      isBookable: Boolean(asset.isBookable),
      status: asset.status,
    });
    setImageFile(null);
    setDocFiles([]);
    setFormModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) {
          fd.append(k, v);
        }
      });
      if (imageFile) fd.append('image', imageFile);
      docFiles.forEach((f) => fd.append('documents', f));

      if (editing) {
        await assetService.update(editing._id, fd);
        toast.success('Asset updated');
      } else {
        await assetService.create(fd);
        toast.success('Asset registered');
      }
      setFormModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save asset');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddStock = async (e) => {
    e.preventDefault();
    if (!stockModal) return;
    try {
      await assetService.addStock(stockModal._id, Number(stockQty));
      toast.success('Stock added successfully');
      setStockModal(null);
      setStockQty(1);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add stock');
    }
  };

  const openDetails = async (id) => {
    try {
      const data = await assetService.getDetails(id);
      setDetailsModal(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load asset details');
    }
  };

  const exportInventory = () => {
    const rows = assets.map((a) => ({
      Tag: a.assetTag,
      Name: a.name,
      Category: a.category,
      Tracking: a.trackingType,
      Status: a.status,
      Available: a.availableQuantity,
      Total: a.totalQuantity,
      Location: a.location,
      Condition: a.condition,
      UnitPrice: a.unitPrice,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Inventory');
    XLSX.writeFile(wb, 'assetflow-inventory.xlsx');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Assets & Inventory</h1>
          <p className="text-sm text-slate-500">Individual asset tracking and bulk inventory management</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={exportInventory} disabled={assets.length === 0}>
            <Download className="h-4 w-4" /> Export
          </Button>
          {canManage && (
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> Register Asset
            </Button>
          )}
        </div>
      </div>

      {summary && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard title="Asset Records" value={summary.summary.totalAssets} icon={Package} />
          <StatCard title="Total Quantity" value={summary.summary.totalQuantity} />
          <StatCard title="Available Qty" value={summary.summary.availableQuantity} />
          <StatCard title="Allocated Qty" value={summary.summary.allocatedQuantity} />
          <StatCard title="Low Stock Bulk" value={summary.lowStockItems?.length || 0} />
        </div>
      )}

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-5">
          <div className="relative sm:col-span-2">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search name, AF tag, serial..."
              className="pl-9"
            />
          </div>
          <Input
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
            placeholder="Filter category..."
          />
          <Select value={trackingFilter} onChange={(e) => { setTrackingFilter(e.target.value); setPage(1); }}>
            <option value="">All Tracking Types</option>
            <option value="Individual">Individual</option>
            <option value="Bulk">Bulk</option>
          </Select>
          <Select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="">All Statuses</option>
            {['Available', 'Allocated', 'Reserved', 'Under Maintenance', 'Lost', 'Retired', 'Disposed'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
        </div>
      </Card>

      {loading ? (
        <LoadingSpinner />
      ) : assets.length === 0 ? (
        <EmptyState title="No assets found" description="Register an asset or adjust your search filters." />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tag</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Tracking</TableHead>
                <TableHead>Stock (Avail / Total)</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assets.map((asset) => (
                <TableRow key={asset._id}>
                  <TableCell className="font-mono text-xs font-semibold text-slate-900">
                    {asset.assetTag}
                  </TableCell>
                  <TableCell className="font-medium text-slate-900">
                    {asset.name}
                    {asset.isBookable && (
                      <Badge variant="info" className="ml-2">Bookable</Badge>
                    )}
                  </TableCell>
                  <TableCell>{asset.category}</TableCell>
                  <TableCell>{asset.trackingType}</TableCell>
                  <TableCell>
                    {asset.availableQuantity} / {asset.totalQuantity}
                  </TableCell>
                  <TableCell>{asset.location}</TableCell>
                  <TableCell>
                    <Badge variant={STATUS_BADGE[asset.status] || 'secondary'}>
                      {asset.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button variant="ghost" size="icon" onClick={() => openDetails(asset._id)} title="View Details">
                      <Eye className="h-4 w-4" />
                    </Button>
                    {canManage && (
                      <>
                        <Button variant="ghost" size="icon" onClick={() => openEdit(asset)} title="Edit">
                          <Pencil className="h-4 w-4" />
                        </Button>
                        {asset.trackingType === 'Bulk' && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => { setStockModal(asset); setStockQty(1); }}
                            title="Add Stock"
                          >
                            <PackagePlus className="h-4 w-4 text-emerald-600" />
                          </Button>
                        )}
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </Card>
      )}

      {/* Register / Edit Asset Modal */}
      <Modal
        open={formModal}
        onClose={() => setFormModal(false)}
        title={editing ? `Edit Asset (${editing.assetTag})` : 'Register New Asset'}
        className="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Asset Name</Label>
              <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Category</Label>
              <Input
                required
                placeholder="IT Equipment, Furniture, Vehicle..."
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label>Tracking Type</Label>
              <Select
                disabled={Boolean(editing)}
                value={form.trackingType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    trackingType: e.target.value,
                    totalQuantity: e.target.value === 'Individual' ? 1 : form.totalQuantity,
                    availableQuantity: e.target.value === 'Individual' ? 1 : form.availableQuantity,
                  })
                }
              >
                <option value="Individual">Individual Asset</option>
                <option value="Bulk">Bulk Inventory</option>
              </Select>
            </div>

            {form.trackingType === 'Bulk' && !editing && (
              <>
                <div className="space-y-1">
                  <Label>Total Quantity</Label>
                  <Input
                    type="number"
                    min={1}
                    required
                    value={form.totalQuantity}
                    onChange={(e) =>
                      setForm({ ...form, totalQuantity: e.target.value, availableQuantity: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label>Available Quantity</Label>
                  <Input
                    type="number"
                    min={0}
                    max={form.totalQuantity}
                    required
                    value={form.availableQuantity}
                    onChange={(e) => setForm({ ...form, availableQuantity: e.target.value })}
                  />
                </div>
              </>
            )}

            {form.trackingType === 'Individual' && (
              <div className="space-y-1 sm:col-span-2">
                <Label>Serial Number</Label>
                <Input
                  value={form.serialNumber}
                  onChange={(e) => setForm({ ...form, serialNumber: e.target.value })}
                  placeholder="SN-123456"
                />
              </div>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label>Location</Label>
              <Input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Condition</Label>
              <Select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}>
                {['New', 'Good', 'Fair', 'Poor', 'Damaged'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Unit Price</Label>
              <Input
                type="number"
                min={0}
                step="0.01"
                value={form.unitPrice}
                onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label>Department</Label>
              <Select value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
                <option value="">Unassigned</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>{d.name}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Purchase Date</Label>
              <Input
                type="date"
                value={form.purchaseDate}
                onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })}
              />
            </div>
            {editing && (
              <div className="space-y-1">
                <Label>Status</Label>
                <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  {['Available', 'Allocated', 'Reserved', 'Under Maintenance', 'Lost', 'Retired', 'Disposed'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </Select>
              </div>
            )}
          </div>

          <div className="space-y-1">
            <Label>Description</Label>
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Asset Image</Label>
              <Input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
            </div>
            <div className="space-y-1">
              <Label>Supporting Documents</Label>
              <Input type="file" multiple onChange={(e) => setDocFiles(Array.from(e.target.files || []))} />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.isBookable}
              onChange={(e) => setForm({ ...form, isBookable: e.target.checked })}
            />
            Shared / Bookable Resource (can be booked on calendar)
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setFormModal(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : editing ? 'Update Asset' : 'Register Asset'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add Stock Modal */}
      <Modal
        open={Boolean(stockModal)}
        onClose={() => setStockModal(null)}
        title={`Add Stock — ${stockModal?.name || ''}`}
      >
        <form onSubmit={handleAddStock} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Quantity to Add</Label>
            <Input
              type="number"
              min={1}
              required
              value={stockQty}
              onChange={(e) => setStockQty(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setStockModal(null)}>Cancel</Button>
            <Button type="submit">Add Stock</Button>
          </div>
        </form>
      </Modal>

      {/* Asset Details Modal */}
      <Modal
        open={Boolean(detailsModal)}
        onClose={() => setDetailsModal(null)}
        title={`${detailsModal?.asset?.name || ''} (${detailsModal?.asset?.assetTag || ''})`}
        className="max-w-2xl"
      >
        {detailsModal && (
          <div className="space-y-4 text-sm">
            {detailsModal.asset.image && (
              <img
                src={getAssetFileUrl(detailsModal.asset.image)}
                alt={detailsModal.asset.name}
                className="h-44 w-full rounded-lg object-cover border border-slate-200"
              />
            )}
            <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-3 text-xs">
              <div><span className="font-semibold">Category:</span> {detailsModal.asset.category}</div>
              <div><span className="font-semibold">Tracking:</span> {detailsModal.asset.trackingType}</div>
              <div><span className="font-semibold">Location:</span> {detailsModal.asset.location}</div>
              <div><span className="font-semibold">Condition:</span> {detailsModal.asset.condition}</div>
              <div><span className="font-semibold">Status:</span> {detailsModal.asset.status}</div>
              <div>
                <span className="font-semibold">Stock:</span> {detailsModal.asset.availableQuantity} / {detailsModal.asset.totalQuantity}
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-slate-900 mb-1.5">Allocation History</h4>
              {detailsModal.allocations.length === 0 ? (
                <p className="text-xs text-slate-500">No allocations recorded.</p>
              ) : (
                <div className="space-y-1.5">
                  {detailsModal.allocations.map((al) => (
                    <div key={al._id} className="flex justify-between rounded border border-slate-200 px-3 py-1.5 text-xs">
                      <span>{al.allocatedToUser?.fullName || al.allocatedToDepartment?.name} (x{al.quantity})</span>
                      <Badge variant="secondary">{al.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h4 className="font-semibold text-slate-900 mb-1.5">Maintenance History</h4>
              {detailsModal.maintenanceHistory.length === 0 ? (
                <p className="text-xs text-slate-500">No maintenance history.</p>
              ) : (
                <div className="space-y-1.5">
                  {detailsModal.maintenanceHistory.map((m) => (
                    <div key={m._id} className="flex justify-between rounded border border-slate-200 px-3 py-1.5 text-xs">
                      <span>{m.issueTitle}</span>
                      <Badge variant="secondary">{m.status}</Badge>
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
