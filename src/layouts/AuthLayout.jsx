import React from 'react';
import { Link } from 'react-router-dom';
import { Layers, ShieldCheck } from 'lucide-react';

export function AuthLayout({ title, subtitle, portalType = 'user', children }) {
  const isAdmin = portalType === 'admin';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-slate-100 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2 text-2xl font-bold text-slate-900">
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${isAdmin ? 'bg-slate-900 text-white' : 'bg-primary text-white'}`}>
            {isAdmin ? <ShieldCheck className="h-5 w-5" /> : <Layers className="h-5 w-5" />}
          </div>
          <span>AssetFlow</span>
        </Link>
        <div className="mt-3">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
              isAdmin ? 'bg-slate-900 text-white' : 'bg-primary/10 text-primary'
            }`}
          >
            {isAdmin ? 'Admin Portal' : 'Employee & Staff Portal'}
          </span>
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>}
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-7 shadow-sm sm:px-8">
          {children}
        </div>
      </div>
    </div>
  );
}
