import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff } from 'lucide-react';
import { AuthLayout } from '@/layouts/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { authService } from '@/services/authService';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

const schema = z
  .object({
    fullName: z.string().min(2, 'Full name is required'),
    email: z.string().email('Valid work email is required'),
    phone: z.string().min(7, 'Phone number is required'),
    organizationName: z.string().min(2, 'Organization name is required'),
    organizationCode: z.string().optional(),
    invitationCode: z.string().min(4, 'Admin invitation code is required'),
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

export default function AdminRegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const { loginSuccess } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { acceptTerms: false },
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const res = await authService.adminRegister(values);
      loginSuccess(res.data.user);
      toast.success('Organization and Admin account created!');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Admin registration failed');
    }
  };

  return (
    <AuthLayout
      portalType="admin"
      title="Admin Registration"
      subtitle="Create your organization and initial administrator account"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        {serverError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {serverError}
          </div>
        )}

        <div className="space-y-1">
          <Label htmlFor="fullName">Full Name</Label>
          <Input id="fullName" placeholder="Jane Doe" {...register('fullName')} />
          {errors.fullName && <p className="text-xs text-red-600">{errors.fullName.message}</p>}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="email">Work Email Address</Label>
            <Input id="email" type="email" placeholder="admin@org.com" {...register('email')} />
            {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
          </div>
          <div className="space-y-1">
            <Label htmlFor="phone">Phone Number</Label>
            <Input id="phone" placeholder="+1 555 0100" {...register('phone')} />
            {errors.phone && <p className="text-xs text-red-600">{errors.phone.message}</p>}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="organizationName">Organization Name</Label>
            <Input id="organizationName" placeholder="Acme Corp" {...register('organizationName')} />
            {errors.organizationName && (
              <p className="text-xs text-red-600">{errors.organizationName.message}</p>
            )}
          </div>
          <div className="space-y-1">
            <Label htmlFor="organizationCode">Organization Code (Optional)</Label>
            <Input id="organizationCode" placeholder="ACME-01" {...register('organizationCode')} />
          </div>
        </div>

        <div className="space-y-1">
          <Label htmlFor="invitationCode">Admin Invitation Code</Label>
          <Input
            id="invitationCode"
            placeholder="Enter invitation code"
            {...register('invitationCode')}
          />
          {errors.invitationCode && (
            <p className="text-xs text-red-600">{errors.invitationCode.message}</p>
          )}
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
            <span>I agree to the AssetFlow Enterprise Terms and Conditions and Privacy Policy.</span>
          </label>
          {errors.acceptTerms && <p className="text-xs text-red-600">{errors.acceptTerms.message}</p>}
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-slate-900 hover:bg-slate-800"
        >
          {isSubmitting ? 'Creating Admin Account...' : 'Create Admin Account'}
        </Button>

        <div className="border-t border-slate-200 pt-3 text-center text-sm text-slate-600">
          Already have an Admin account?{' '}
          <Link to="/admin/login" className="font-medium text-primary hover:underline">
            Admin Sign In
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
