import React, { useEffect, useState, useCallback } from 'react';
import { Plus, CalendarClock, XCircle } from 'lucide-react';
import { bookingService, assetService } from '@/services/domainServices';
import { useToast } from '@/context/ToastContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select, Textarea } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table';
import { LoadingSpinner, EmptyState } from '@/components/ui/Feedback';

export default function BookingsPage() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [rescheduleModal, setRescheduleModal] = useState(null);

  const [form, setForm] = useState({
    assetId: '',
    bookingDate: new Date().toISOString().slice(0, 10),
    startTimeStr: '09:00',
    endTimeStr: '10:00',
    purpose: '',
    notes: '',
  });
  const [rescheduleForm, setRescheduleForm] = useState({
    bookingDate: new Date().toISOString().slice(0, 10),
    startTimeStr: '09:00',
    endTimeStr: '10:00',
  });
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [bookRes, resAssets] = await Promise.all([
        bookingService.list({ limit: 100 }),
        assetService.list({ isBookable: 'true', limit: 100 }),
      ]);
      setBookings(bookRes.data.bookings || []);
      setResources(resAssets.data.assets || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleBook = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const startTime = new Date(`${form.bookingDate}T${form.startTimeStr}`).toISOString();
      const endTime = new Date(`${form.bookingDate}T${form.endTimeStr}`).toISOString();

      await bookingService.create({
        assetId: form.assetId,
        startTime,
        endTime,
        purpose: form.purpose,
        notes: form.notes,
      });
      toast.success('Shared resource booked!');
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReschedule = async (e) => {
    e.preventDefault();
    if (!rescheduleModal) return;
    setSubmitting(true);
    try {
      const startTime = new Date(`${rescheduleForm.bookingDate}T${rescheduleForm.startTimeStr}`).toISOString();
      const endTime = new Date(`${rescheduleForm.bookingDate}T${rescheduleForm.endTimeStr}`).toISOString();
      await bookingService.reschedule(rescheduleModal._id, { startTime, endTime });
      toast.success('Booking rescheduled');
      setRescheduleModal(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reschedule failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id) => {
    try {
      await bookingService.cancel(id, 'Cancelled by user');
      toast.info('Booking cancelled');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancel failed');
    }
  };

  const upcomingBookings = bookings.filter((b) => ['Upcoming', 'Ongoing'].includes(b.status));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Shared Resource Booking</h1>
          <p className="text-sm text-slate-500">Reserve meeting rooms, vehicles, projectors, and shared equipment</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" /> Book Resource
        </Button>
      </div>

      {/* Upcoming Calendar Strip */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-primary" /> Upcoming & Ongoing Schedule ({upcomingBookings.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {upcomingBookings.length === 0 ? (
            <p className="text-sm text-slate-500">No upcoming bookings scheduled.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {upcomingBookings.map((b) => (
                <div key={b._id} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-slate-900">{b.asset?.name}</p>
                    <Badge variant={b.status === 'Ongoing' ? 'success' : 'info'}>{b.status}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{b.purpose}</p>
                  <p className="mt-2 text-xs font-medium text-slate-700">
                    {new Date(b.startTime).toLocaleDateString()} •{' '}
                    {new Date(b.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} –{' '}
                    {new Date(b.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">By {b.bookedBy?.fullName}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {loading ? (
        <LoadingSpinner />
      ) : bookings.length === 0 ? (
        <EmptyState title="No bookings yet" description="Book a shared resource to see it here." />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Resource</TableHead>
                <TableHead>Booked By</TableHead>
                <TableHead>Start</TableHead>
                <TableHead>End</TableHead>
                <TableHead>Purpose</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookings.map((b) => (
                <TableRow key={b._id}>
                  <TableCell className="font-medium text-slate-900">
                    {b.asset?.name} <span className="font-mono text-xs text-slate-400">({b.asset?.assetTag})</span>
                  </TableCell>
                  <TableCell>{b.bookedBy?.fullName}</TableCell>
                  <TableCell>{new Date(b.startTime).toLocaleString()}</TableCell>
                  <TableCell>{new Date(b.endTime).toLocaleString()}</TableCell>
                  <TableCell>{b.purpose}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        b.status === 'Cancelled'
                          ? 'destructive'
                          : b.status === 'Completed'
                          ? 'secondary'
                          : 'info'
                      }
                    >
                      {b.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right space-x-1">
                    {['Upcoming', 'Ongoing'].includes(b.status) && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setRescheduleModal(b);
                            setRescheduleForm({
                              bookingDate: new Date(b.startTime).toISOString().slice(0, 10),
                              startTimeStr: '10:00',
                              endTimeStr: '11:00',
                            });
                          }}
                        >
                          Reschedule
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => handleCancel(b._id)}>
                          <XCircle className="h-3.5 w-3.5 text-red-600" /> Cancel
                        </Button>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Book Shared Resource">
        <form onSubmit={handleBook} className="space-y-3.5">
          <div className="space-y-1">
            <Label>Shared Resource</Label>
            <Select required value={form.assetId} onChange={(e) => setForm({ ...form, assetId: e.target.value })}>
              <option value="">Select bookable resource...</option>
              {resources.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.name} ({r.assetTag}) — {r.location}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label>Date</Label>
              <Input
                type="date"
                required
                value={form.bookingDate}
                onChange={(e) => setForm({ ...form, bookingDate: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label>Start Time</Label>
              <Input
                type="time"
                required
                value={form.startTimeStr}
                onChange={(e) => setForm({ ...form, startTimeStr: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label>End Time</Label>
              <Input
                type="time"
                required
                value={form.endTimeStr}
                onChange={(e) => setForm({ ...form, endTimeStr: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label>Purpose</Label>
            <Input
              required
              value={form.purpose}
              onChange={(e) => setForm({ ...form, purpose: e.target.value })}
              placeholder="Client presentation, offsite travel..."
            />
          </div>
          <div className="space-y-1">
            <Label>Additional Notes</Label>
            <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(rescheduleModal)} onClose={() => setRescheduleModal(null)} title="Reschedule Booking">
        <form onSubmit={handleReschedule} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label>New Date</Label>
              <Input
                type="date"
                required
                value={rescheduleForm.bookingDate}
                onChange={(e) => setRescheduleForm({ ...rescheduleForm, bookingDate: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label>Start Time</Label>
              <Input
                type="time"
                required
                value={rescheduleForm.startTimeStr}
                onChange={(e) => setRescheduleForm({ ...rescheduleForm, startTimeStr: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label>End Time</Label>
              <Input
                type="time"
                required
                value={rescheduleForm.endTimeStr}
                onChange={(e) => setRescheduleForm({ ...rescheduleForm, endTimeStr: e.target.value })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRescheduleModal(null)}>Cancel</Button>
            <Button type="submit" disabled={submitting}>Save New Slot</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
