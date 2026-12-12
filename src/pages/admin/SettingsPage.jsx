import React, { useEffect, useState } from 'react';
import { KeyRound, Copy } from 'lucide-react';
import { orgService } from '@/services/domainServices';
import { authService } from '@/services/authService';
import { useToast } from '@/context/ToastContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { LoadingSpinner } from '@/components/ui/Feedback';

export default function SettingsPage() {
  const [org, setOrg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [generatedInvite, setGeneratedInvite] = useState(null);
  const toast = useToast();

  useEffect(() => {
    orgService
      .getSettings()
      .then((data) => setOrg(data))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await orgService.updateSettings({
        name: org.name,
        requireEmployeeApproval: org.settings.requireEmployeeApproval,
        requireDepartmentHeadApprovalForTransfers:
          org.settings.requireDepartmentHeadApprovalForTransfers,
        lowStockThreshold: Number(org.settings.lowStockThreshold),
      });
      setOrg(updated);
      toast.success('Organization settings saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateInvite = async (e) => {
    e.preventDefault();
    try {
      const inv = await authService.createAdminInvitation({
        invitedEmail: inviteEmail,
        expiresInDays: 7,
      });
      setGeneratedInvite(inv);
      setInviteEmail('');
      toast.success('Admin invitation code generated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate invitation');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!org) return null;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Organization Settings</h1>
        <p className="text-sm text-slate-500">
          Organization Code: <span className="font-mono font-semibold text-slate-800">{org.code}</span>
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">General & Workflow Configuration</CardTitle>
          <CardDescription>Control approvals, thresholds, and organization metadata</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Organization Name</Label>
              <Input
                value={org.name}
                onChange={(e) => setOrg({ ...org, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label>Low Stock Alert Threshold (Bulk Inventory)</Label>
              <Input
                type="number"
                min={1}
                value={org.settings?.lowStockThreshold ?? 5}
                onChange={(e) =>
                  setOrg({
                    ...org,
                    settings: { ...org.settings, lowStockThreshold: e.target.value },
                  })
                }
              />
            </div>

            <label className="flex items-center gap-2.5 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(org.settings?.requireEmployeeApproval)}
                onChange={(e) =>
                  setOrg({
                    ...org,
                    settings: { ...org.settings, requireEmployeeApproval: e.target.checked },
                  })
                }
              />
              Require Admin approval before newly registered Employees become Active
            </label>

            <label className="flex items-center gap-2.5 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(org.settings?.requireDepartmentHeadApprovalForTransfers)}
                onChange={(e) =>
                  setOrg({
                    ...org,
                    settings: {
                      ...org.settings,
                      requireDepartmentHeadApprovalForTransfers: e.target.checked,
                    },
                  })
                }
              />
              Enable Department Head review step for asset transfer requests
            </label>

            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Admin Invitation Generator</CardTitle>
          <CardDescription>
            Generate a secure one-time invitation code to onboard another Administrator
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleGenerateInvite} className="flex flex-wrap gap-3">
            <Input
              type="email"
              placeholder="Optional: restrict to email (e.g. co-admin@org.com)"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              className="flex-1 min-w-[240px]"
            />
            <Button type="submit" variant="outline">
              <KeyRound className="h-4 w-4" /> Generate Invitation
            </Button>
          </form>

          {generatedInvite && (
            <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm">
              <div>
                <p className="font-semibold text-emerald-900">
                  Code: <span className="font-mono">{generatedInvite.code}</span>
                </p>
                <p className="text-xs text-emerald-700">
                  Expires: {new Date(generatedInvite.expiresAt).toLocaleDateString()}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  navigator.clipboard.writeText(generatedInvite.code);
                  toast.success('Copied invitation code');
                }}
              >
                <Copy className="h-3.5 w-3.5" /> Copy
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
