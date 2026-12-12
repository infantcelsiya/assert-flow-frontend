import React, { useEffect, useState, useCallback } from 'react';
import { Package, CheckCircle2, Send, AlertTriangle, Wrench, ArrowLeftRight, Clock } from 'lucide-react';
import { dashboardService } from '@/services/domainServices';
import { useSocket } from '@/context/SocketContext';
import { StatCard } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/ui/Feedback';

export default function ManagerDashboard() {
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

  if (loading) return <LoadingSpinner label="Loading asset manager dashboard..." />;
  if (!data) return null;

  const { stats, lowStockAssets, upcomingReturns, recentActivities } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Asset Manager Dashboard</h1>
        <p className="text-sm text-slate-500">Inventory, allocations, maintenance, and upcoming returns</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Assets" value={stats.totalAssets} icon={Package} />
        <StatCard title="Available" value={stats.availableAssets} icon={CheckCircle2} colorClass="bg-emerald-100 text-emerald-700" />
        <StatCard title="Allocated" value={stats.allocatedAssets} icon={Send} colorClass="bg-sky-100 text-sky-700" />
        <StatCard title="Low Stock Items" value={stats.lowStockCount} icon={AlertTriangle} colorClass="bg-red-100 text-red-700" />
        <StatCard title="Maintenance Queue" value={stats.pendingMaintenance} icon={Wrench} colorClass="bg-amber-100 text-amber-700" />
        <StatCard title="Pending Transfers" value={stats.pendingTransfers} icon={ArrowLeftRight} colorClass="bg-indigo-100 text-indigo-700" />
        <StatCard title="Upcoming Returns" value={stats.upcomingReturnsCount} icon={Clock} colorClass="bg-slate-100 text-slate-700" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Low Stock Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            {lowStockAssets.length === 0 ? (
              <p className="text-sm text-slate-500">All bulk inventory items are adequately stocked.</p>
            ) : (
              <div className="space-y-2">
                {lowStockAssets.map((a) => (
                  <div key={a._id} className="flex items-center justify-between rounded-lg border border-red-100 bg-red-50/50 px-3 py-2 text-sm">
                    <div>
                      <span className="font-semibold text-slate-900">{a.name}</span>{' '}
                      <span className="text-xs text-slate-500">({a.assetTag})</span>
                    </div>
                    <Badge variant="destructive">
                      {a.availableQuantity} / {a.totalQuantity} left
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Upcoming Returns (Next 7 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingReturns.length === 0 ? (
              <p className="text-sm text-slate-500">No upcoming returns due soon.</p>
            ) : (
              <div className="space-y-2">
                {upcomingReturns.map((al) => (
                  <div key={al._id} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm">
                    <div>
                      <p className="font-medium text-slate-900">{al.asset?.name}</p>
                      <p className="text-xs text-slate-500">Assigned to {al.allocatedToUser?.fullName || 'Department'}</p>
                    </div>
                    <Badge variant={al.status === 'Overdue' ? 'destructive' : 'warning'}>
                      {new Date(al.expectedReturnDate).toLocaleDateString()}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Inventory Activities</CardTitle>
        </CardHeader>
        <CardContent>
          {recentActivities.length === 0 ? (
            <p className="text-sm text-slate-500">No recent inventory activity.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentActivities.map((act) => (
                <div key={act._id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <span className="font-medium text-slate-900">{act.user?.fullName}</span> — {act.action}
                  </div>
                  <span className="text-xs text-slate-400">{new Date(act.createdAt).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
