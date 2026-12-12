import React, { useEffect, useState, useCallback } from 'react';
import { Package, CalendarClock, Clock, Wrench } from 'lucide-react';
import { dashboardService } from '@/services/domainServices';
import { useSocket } from '@/context/SocketContext';
import { StatCard } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/ui/Feedback';

export default function EmployeeDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { dashboardTick } = useSocket();

  const load = useCallback(async () => {
    try {
      const res = await dashboardService.getData();
      setData(res);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, dashboardTick]);

  if (loading) return <LoadingSpinner label="Loading your dashboard..." />;
  if (!data) return null;

  const { stats, myAllocations, myActiveBookings, upcomingReturns, myMaintenanceRequests, recentNotifications } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Dashboard</h1>
        <p className="text-sm text-slate-500">Your allocated assets, bookings, requests, and return dates</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="My Allocated Assets" value={stats.allocatedAssetsCount} icon={Package} />
        <StatCard title="My Active Bookings" value={stats.activeBookingsCount} icon={CalendarClock} colorClass="bg-indigo-100 text-indigo-700" />
        <StatCard title="My Pending Requests" value={stats.pendingRequestsCount} icon={Clock} colorClass="bg-amber-100 text-amber-700" />
        <StatCard title="Maintenance Requests" value={stats.maintenanceRequestsCount} icon={Wrench} colorClass="bg-sky-100 text-sky-700" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">My Allocated Assets & Upcoming Returns</CardTitle>
          </CardHeader>
          <CardContent>
            {myAllocations.length === 0 ? (
              <p className="text-sm text-slate-500">No assets currently allocated to you.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {myAllocations.map((al) => (
                  <div key={al._id} className="flex items-center justify-between py-2.5 text-sm">
                    <div>
                      <p className="font-medium text-slate-900">{al.asset?.name} ({al.asset?.assetTag})</p>
                      <p className="text-xs text-slate-500">Qty: {al.quantity} • {al.asset?.location}</p>
                    </div>
                    <Badge variant={al.status === 'Overdue' ? 'destructive' : 'info'}>
                      {al.expectedReturnDate
                        ? `Return: ${new Date(al.expectedReturnDate).toLocaleDateString()}`
                        : 'Assigned'}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">My Active Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            {myActiveBookings.length === 0 ? (
              <p className="text-sm text-slate-500">No active resource bookings.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {myActiveBookings.map((b) => (
                  <div key={b._id} className="flex items-center justify-between py-2.5 text-sm">
                    <div>
                      <p className="font-medium text-slate-900">{b.asset?.name}</p>
                      <p className="text-xs text-slate-500">
                        {new Date(b.startTime).toLocaleString()} – {new Date(b.endTime).toLocaleTimeString()}
                      </p>
                    </div>
                    <Badge variant="success">{b.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">My Maintenance Requests</CardTitle>
          </CardHeader>
          <CardContent>
            {myMaintenanceRequests.length === 0 ? (
              <p className="text-sm text-slate-500">No maintenance requests submitted.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {myMaintenanceRequests.map((m) => (
                  <div key={m._id} className="flex items-center justify-between py-2.5 text-sm">
                    <div>
                      <p className="font-medium text-slate-900">{m.issueTitle}</p>
                      <p className="text-xs text-slate-500">{m.asset?.name}</p>
                    </div>
                    <Badge>{m.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            {recentNotifications.length === 0 ? (
              <p className="text-sm text-slate-500">No recent notifications.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentNotifications.map((n) => (
                  <div key={n._id} className="py-2 text-sm">
                    <p className="font-medium text-slate-900">{n.title}</p>
                    <p className="text-xs text-slate-500">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
