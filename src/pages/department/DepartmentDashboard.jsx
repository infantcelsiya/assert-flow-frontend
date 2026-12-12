import React, { useEffect, useState, useCallback } from 'react';
import { Users, Package, ArrowLeftRight, Gauge } from 'lucide-react';
import { dashboardService } from '@/services/domainServices';
import { useSocket } from '@/context/SocketContext';
import { StatCard } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/ui/Feedback';

export default function DepartmentDashboard() {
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

  if (loading) return <LoadingSpinner label="Loading department dashboard..." />;
  if (!data) return null;

  const { stats, recentDeptBookings } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Department Head Dashboard</h1>
        <p className="text-sm text-slate-500">Department employees, asset utilization, and booking activity</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Department Employees" value={stats.departmentEmployees} icon={Users} />
        <StatCard title="Department Assets" value={stats.departmentAssets} icon={Package} colorClass="bg-sky-100 text-sky-700" />
        <StatCard title="Pending Requests" value={stats.pendingDeptRequests} icon={ArrowLeftRight} colorClass="bg-amber-100 text-amber-700" />
        <StatCard title="Asset Utilization" value={`${stats.utilizationRate}%`} icon={Gauge} colorClass="bg-emerald-100 text-emerald-700" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Department Booking Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {recentDeptBookings.length === 0 ? (
            <p className="text-sm text-slate-500">No recent bookings in your department.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentDeptBookings.map((b) => (
                <div key={b._id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <p className="font-medium text-slate-900">{b.asset?.name} ({b.asset?.assetTag})</p>
                    <p className="text-xs text-slate-500">
                      {b.bookedBy?.fullName} • {new Date(b.startTime).toLocaleString()}
                    </p>
                  </div>
                  <Badge>{b.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
