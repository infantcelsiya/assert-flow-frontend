import React, { useEffect, useState, useCallback } from 'react';
import {
  Package,
  CheckCircle2,
  Send,
  Wrench,
  Archive,
  Users,
  Building2,
  CalendarClock,
  ArrowLeftRight,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';
import { dashboardService } from '@/services/domainServices';
import { useSocket } from '@/context/SocketContext';
import { StatCard } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/Feedback';

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#6366f1', '#64748b'];

export default function AdminDashboard() {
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

  if (loading) return <LoadingSpinner label="Loading organization dashboard..." />;
  if (!data) return null;

  const { stats, charts, recentActivities } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-sm text-slate-500">Organization-wide live asset and resource overview</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard title="Total Assets" value={stats.totalAssets} icon={Package} />
        <StatCard
          title="Available"
          value={stats.availableAssets}
          icon={CheckCircle2}
          colorClass="bg-emerald-100 text-emerald-700"
        />
        <StatCard
          title="Allocated"
          value={stats.allocatedAssets}
          icon={Send}
          colorClass="bg-sky-100 text-sky-700"
        />
        <StatCard
          title="Under Maintenance"
          value={stats.maintenanceAssets}
          icon={Wrench}
          colorClass="bg-amber-100 text-amber-700"
        />
        <StatCard
          title="Retired / Disposed"
          value={stats.retiredAssets}
          icon={Archive}
          colorClass="bg-slate-100 text-slate-700"
        />
        <StatCard title="Total Employees" value={stats.totalEmployees} icon={Users} />
        <StatCard title="Departments" value={stats.totalDepartments} icon={Building2} />
        <StatCard
          title="Active Bookings"
          value={stats.activeBookings}
          icon={CalendarClock}
          colorClass="bg-indigo-100 text-indigo-700"
        />
        <StatCard
          title="Pending Transfers"
          value={stats.pendingTransfers}
          icon={ArrowLeftRight}
          colorClass="bg-amber-100 text-amber-700"
        />
        <StatCard
          title="Pending Maintenance"
          value={stats.pendingMaintenance}
          icon={AlertTriangle}
          colorClass="bg-red-100 text-red-700"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Asset Distribution by Status</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {charts.statusDistribution.length === 0 ? (
              <p className="text-sm text-slate-500">No asset data yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.statusDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {charts.statusDistribution.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Department-wise Asset Allocation</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {charts.departmentAllocation.length === 0 ? (
              <p className="text-sm text-slate-500">No department allocations yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.departmentAllocation}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Monthly Asset Allocations</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {charts.monthlyAllocations.length === 0 ? (
              <p className="text-sm text-slate-500">No monthly allocation history yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={charts.monthlyAllocations}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Maintenance & Booking Analytics</CardTitle>
          </CardHeader>
          <CardContent className="h-64 grid grid-cols-2 gap-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.maintenanceStats}>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" name="Maintenance" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.bookingAnalytics}>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" name="Bookings" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Organization Activities</CardTitle>
        </CardHeader>
        <CardContent>
          {recentActivities.length === 0 ? (
            <p className="text-sm text-slate-500">No recent activities recorded.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentActivities.map((act) => (
                <div key={act._id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <span className="font-medium text-slate-900">{act.user?.fullName}</span>{' '}
                    <span className="text-slate-600">— {act.action}</span>
                  </div>
                  <span className="text-xs text-slate-400">
                    {new Date(act.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
