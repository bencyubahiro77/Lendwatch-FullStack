import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { register } from '@/store/slices/authSlice';
import { Button } from '@/components/ui/button';
import { Layers, CheckCircle, ArrowLeft, Users, BarChart3, Shield } from 'lucide-react';
import DarkMode from '@/utils/darkmode';
import { useFormValidation } from '@/hooks/useFormValidation';
import { FormField } from '@/components/shared/FormField';
import { PasswordInput } from '@/components/shared/PasswordInput';
import { getPasswordError } from '@/utils/passwordValidation';
import { Label } from '@/components/ui/label';
import { motion } from 'framer-motion';

const highlights = [
  { icon: Users, text: '500+ active lenders trust Credora' },
  { icon: BarChart3, text: 'AI-driven analytics built in' },
  { icon: Shield, text: 'Your data is always encrypted' },
];

export default function SignupPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);
  const [success, setSuccess] = useState(false);

  const { formData, errors, updateField, validate } = useFormValidation({
    initialData: {
      email: '',
      confirm_password: '',
      password: '',
      full_name: '',
      phone_prefix: '078',
      phone_number: '',
    },
    validationRules: [
      {
        field: 'full_name',
        validate: (value) => {
          if (!value?.trim()) return 'Full name is required';
          if (value.trim().length < 2) return 'Name must be at least 2 characters';
          return undefined;
        },
      },
      {
        field: 'email',
        validate: (value) => {
          if (!value?.trim()) return 'Email is required';
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address';
          return undefined;
        },
      },
      {
        field: 'phone_number',
        validate: (value) => {
          if (!value) return 'Phone number is required';
          if (!/^\d{7}$/.test(value)) return 'Phone number must be exactly 7 digits';
          return undefined;
        },
      },
      {
        field: 'password',
        validate: (value) => getPasswordError(value),
      },
      {
        field: 'confirm_password',
        validate: (value, allData) => {
          if (!value) return 'Please confirm your password';
          if (value !== allData?.password) return 'Passwords do not match';
          return undefined;
        },
      },
    ],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { phone_prefix, phone_number, confirm_password: _confirm, ...rest } = formData;
      const result = await dispatch(register({ ...rest, phone_number: `${phone_prefix}${phone_number}` }));
      if (register.fulfilled.match(result)) {
        setSuccess(true);
        setTimeout(() => navigate('/login'), 2000);
      }
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center space-y-4 max-w-sm mx-auto"
        >
          <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-950/50 flex items-center justify-center mx-auto">
            <CheckCircle className="h-10 w-10 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold">Account Created!</h2>
          <p className="text-muted-foreground">Welcome to Credora. Redirecting you to sign in…</p>
          <div className="w-full bg-muted rounded-full h-1 overflow-hidden">
            <motion.div
              className="h-1 bg-primary rounded-full"
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ duration: 2, ease: 'linear' }}
            />
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      {/* ── Left panel (branding) ── */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 bg-gradient-to-br from-primary via-primary/90 to-blue-600 overflow-hidden">
        {/* Decorative orbs */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-72 h-72 bg-white/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2 pointer-events-none" />

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="bg-white/20 p-2.5 rounded-xl backdrop-blur-sm">
            <Layers className="h-6 w-6 text-white" />
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">Credora</span>
        </div>

        {/* Centre copy */}
        <div className="relative space-y-8">
          <div>
            <h2 className="text-4xl font-extrabold text-white leading-tight mb-3">
              Start managing loans like a pro
            </h2>
            <p className="text-white/75 text-lg leading-relaxed">
              Join hundreds of lenders who use Credora to track their portfolios, reduce defaults, and get paid faster.
            </p>
          </div>
          <div className="space-y-4">
            {highlights.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/15 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <span className="text-white/90 font-medium">{text}</span>
              </div>
            ))}
          </div>

          {/* Social proof numbers */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/20">
            {[
              { value: '500+', label: 'Users' },
              { value: '$2M+', label: 'Tracked' },
              { value: '40%', label: 'Less Defaults' },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-2xl font-extrabold text-white">{s.value}</p>
                <p className="text-white/60 text-xs mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom note */}
        <p className="relative text-white/50 text-xs">
          By creating an account, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>

      {/* ── Right panel (form) ── */}
      <div className="flex-1 flex flex-col bg-background">
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/40">
          <Button variant="ghost" size="sm" onClick={() => navigate('/')} className="gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Button>
          <DarkMode />
        </div>

        {/* Scrollable form area */}
        <div className="flex-1 overflow-y-auto flex items-start justify-center px-6 py-10">
          <div className="w-full max-w-sm space-y-7">
            {/* Mobile logo */}
            <div className="lg:hidden flex items-center gap-2 justify-center">
              <div className="bg-primary p-2 rounded-xl">
                <Layers className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold">Credora</span>
            </div>

            {/* Header */}
            <div className="space-y-1">
              <h1 className="text-2xl font-bold tracking-tight">Create your account</h1>
              <p className="text-sm text-muted-foreground">Get started — it's free, no credit card needed</p>
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-xl text-sm flex items-start gap-2">
                <span className="mt-0.5">⚠</span>
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <FormField
                id="full_name"
                label="Full Name"
                value={formData.full_name}
                onChange={(v) => updateField('full_name', v)}
                error={errors.full_name}
                placeholder="Jane Doe"
                required
                disabled={isLoading}
              />

              <FormField
                id="email"
                label="Email address"
                type="email"
                value={formData.email}
                onChange={(v) => updateField('email', v)}
                error={errors.email}
                placeholder="you@example.com"
                required
                disabled={isLoading}
              />

              {/* Phone */}
              <div className="space-y-1.5">
                <Label htmlFor="phone_number">
                  Phone Number <span className="text-red-500">*</span>
                </Label>
                <div className="grid grid-cols-4 gap-2">
                  <FormField
                    id="phone_prefix"
                    label="Prefix"
                    hideLabel
                    type="select"
                    value={formData.phone_prefix}
                    onChange={(v) => updateField('phone_prefix', v)}
                    selectOptions={[
                      { value: '078', label: '078' },
                      { value: '079', label: '079' },
                      { value: '072', label: '072' },
                      { value: '073', label: '073' },
                    ]}
                    required
                    disabled={isLoading}
                  />
                  <div className="col-span-3">
                    <FormField
                      id="phone_number"
                      label="Phone Number"
                      hideLabel
                      type="number"
                      value={formData.phone_number}
                      onChange={(v) => { if (v.length <= 7) updateField('phone_number', v); }}
                      error={errors.phone_number}
                      placeholder="1234567"
                      required
                      disabled={isLoading}
                    />
                  </div>
                </div>
              </div>

              <PasswordInput
                id="password"
                label="Password"
                value={formData.password}
                onChange={(v) => updateField('password', v)}
                error={errors.password}
                placeholder="Create a strong password"
                required
                disabled={isLoading}
                showStrength={true}
              />

              <PasswordInput
                id="confirm_password"
                label="Confirm Password"
                value={formData.confirm_password}
                onChange={(v) => updateField('confirm_password', v)}
                error={errors.confirm_password}
                placeholder="Re-enter your password"
                required
                disabled={isLoading}
                showStrength={false}
              />

              <Button type="submit" className="w-full rounded-full h-11 text-sm font-semibold" disabled={isLoading}>
                {isLoading ? 'Creating account…' : 'Create Account'}
              </Button>
            </form>

            {/* Footer link */}
            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{' '}
              <button onClick={() => navigate('/login')} className="text-primary font-semibold hover:underline">
                Sign in
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
