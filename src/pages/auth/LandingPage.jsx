import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Users, Layers, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
              <Layers className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">AssetFlow</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">User Sign In</Button>
            </Link>
            <Link to="/admin/login">
              <Button size="sm">Admin Portal</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            Enterprise Asset & Resource Management
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Control every asset, allocation, and shared resource in one place
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            Track individual and bulk inventory, prevent overlapping bookings, streamline maintenance
            and transfers, and audit with real-time visibility.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          <Card className="border-slate-300 shadow-md transition-shadow hover:shadow-lg">
            <CardHeader>
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <CardTitle className="text-xl">Admin Portal</CardTitle>
              <CardDescription>
                For organization administrators managing departments, employees, roles, and system settings.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-slate-900" /> Organization & department setup
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-slate-900" /> Employee onboarding & role assignment
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-slate-900" /> Organization-wide analytics & audit logs
                </li>
              </ul>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link to="/admin/login" className="flex-1">
                  <Button className="w-full bg-slate-900 hover:bg-slate-800">
                    Admin Sign In <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/admin/register" className="flex-1">
                  <Button variant="outline" className="w-full">
                    Register Organization
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/30 shadow-md transition-shadow hover:shadow-lg">
            <CardHeader>
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white">
                <Users className="h-6 w-6" />
              </div>
              <CardTitle className="text-xl">User Portal</CardTitle>
              <CardDescription>
                For Asset Managers, Department Heads, and Employees handling daily operations and requests.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" /> View allocated assets & request transfers
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" /> Book shared meeting rooms & equipment
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" /> Submit maintenance & track approvals
                </li>
              </ul>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link to="/login" className="flex-1">
                  <Button className="w-full">
                    User Sign In <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/register" className="flex-1">
                  <Button variant="outline" className="w-full">
                    Employee Sign Up
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
