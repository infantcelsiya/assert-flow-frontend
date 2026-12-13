import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff } from 'lucide-react';
import { AuthLayout } from '@/layouts/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';
import { authService } from '@/services/authService';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

const schema = z
  .object({
    fullName: z.string().min(2, 'Full name is required'),
    email: z.string().email('Valid email address is required'),
    phone: z.string().min(7, 'Phone number is required'),
    organizationIdentifier: z.string().min(2, 'Select or enter an organization'),
    departmentName: z.string().min(2, 'Department is required'),
    employeeId: z.string().optional(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
    acceptTerms: z.literal(true, {
      errorMap: () => ({ message: 'You must accept the Terms and Conditions' }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export default function UserRegisterPage() {
  const [organizations, setOrganizations] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [pendingNotice, setPendingNotice] = useState('');
  const { loginSuccess } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { acceptTerms: false, organizationIdentifier: '', departmentName: '' },
  });

  const selectedOrgIdentifier = watch('organizationIdentifier');
  const matchedOrg = organizations.find(
    (o) =>
      o.code.toLowerCase() === selectedOrgIdentifier?.toLowerCase() ||
      o.name.toLowerCase() === selectedOrgIdentifier?.toLowerCase()
  );
  const departments = matchedOrg?.departments || [];

  useEffect(() => {
    authService
      .getPublicOrganizations()
      .then((orgs) => {
        setOrganizations(orgs);
        if (orgs.length === 1) {
          setValue('organizationIdentifier', orgs[0].code);
        }
      })
      .catch(() => {});
  }, [setValue]);

  const onSubmit = async (values) => {
    setServerError('');
    setPendingNotice('');
    try {
      const res = await authService.userRegister(values);
      if (res.data.pendingApproval) {
        setPendingNotice(res.message);
        toast.info('Registration submitted for Admin approval');
      } else {
        loginSuccess(res.data.user);
        toast.success('Welcome to AssetFlow!');
        navigate('/employee/dashboard', { replace: true });
      }
    } catch (err) {
      setServerError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <AuthLayout
      portalType="user"
      title="Employee Registration"
      subtitle="Create your employee account under your organization"
    >
      {pendingNotice ? (
        <div className="space-y-4 text-center">
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            {pendingNotice}
          </div>
          <Link to="/login">
            <Button className="w-full">Return to Sign In</Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
          {serverError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {serverError}
            </div>
          )}

          <div className="space-y-1">
            <Label htmlFor="fullName">Full Name</Label>
            <Input id="fullName" placeholder="John Smith" {...register('fullName')} />
            {errors.fullName && <p className="text-xs text-red-600">{errors.fullName.message}</p>}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" placeholder="john@company.com" {...register('email')} />
              {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="phone">Phone Number</Label>
              <Input id="phone" placeholder="+1 555 0199" {...register('phone')} />
              {errors.phone && <p className="text-xs text-red-600">{errors.phone.message}</p>}
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="organizationIdentifier">Organization (Name or Code)</Label>
            {organizations.length > 0 ? (
              <Select
                id="organizationIdentifier"
                {...register('organizationIdentifier')}
                onChange={(e) => {
                  setValue('organizationIdentifier', e.target.value);
                  setValue('departmentName', '');
                }}
              >
                <option value="">Select organization...</option>
                {organizations.map((org) => (
                  <option key={org.id} value={org.code}>
                    {org.name} ({org.code})
                  </option>
                ))}
              </Select>
            ) : (
              <Input
                id="organizationIdentifier"
                placeholder="Enter Organization Name or Code"
                {...register('organizationIdentifier')}
              />
            )}
            {errors.organizationIdentifier && (
              <p className="text-xs text-red-600">{errors.organizationIdentifier.message}</p>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="departmentName">Department</Label>
              <Input
                id="departmentName"
                list="dept-suggestions"
                placeholder="e.g. Engineering, HR, Operations"
                {...register('departmentName')}
              />
              {departments.length > 0 && (
                <datalist id="dept-suggestions">
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.name} />
                  ))}
                </datalist>
              )}
              {errors.departmentName && (
                <p className="text-xs text-red-600">{errors.departmentName.message}</p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor="employeeId">Employee ID (Optional)</Label>
              <Input id="employeeId" placeholder="EMP-1024" {...register('employeeId')} />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Min 8 characters"
                  className="pr-9"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-600">{errors.password.message}</p>}
            </div>

            <div className="space-y-1">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                placeholder="Confirm password"
                {...register('confirmPassword')}
              />
              {errors.confirmPassword && (
                <p className="text-xs text-red-600">{errors.confirmPassword.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <label className="flex items-start gap-2 text-xs text-slate-600">
              <input type="checkbox" className="mt-0.5 rounded border-slate-300" {...register('acceptTerms')} />
              <span>I agree to the AssetFlow Terms and Conditions and acceptable use policy.</span>
            </label>
            {errors.acceptTerms && <p className="text-xs text-red-600">{errors.acceptTerms.message}</p>}
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Creating Account...' : 'Register Employee Account'}
          </Button>

          <div className="border-t border-slate-200 pt-3 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-primary hover:underline">
              Sign In
            </Link>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}
