import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { requestLoginOTP, login } from '@/store/slices/authSlice';
import { Button } from '@/components/ui/button';
import { Layers, ArrowLeft, ShieldCheck, TrendingUp, Zap, Mail } from 'lucide-react';
import DarkMode from '@/utils/darkmode';
import OTPInput from '@/components/shared/OTPInput';
import { useFormValidation } from '@/hooks/useFormValidation';
import { FormField } from '@/components/shared/FormField';
import { PasswordInput } from '@/components/shared/PasswordInput';
import ResendOTP from '@/components/shared/ResendOTP';

const perks = [
  { icon: ShieldCheck, text: 'Bank-grade encryption' },
  { icon: TrendingUp, text: 'AI-powered risk insights' },
  { icon: Zap, text: 'Instant MoMo payments' },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);

  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [otp, setOtp] = useState('');
  const [isResending, setIsResending] = useState(false);

  const { formData, errors, updateField, validate } = useFormValidation({
    initialData: { email: '', password: '' },
    validationRules: [
      {
        field: 'email',
        validate: (value) => {
          if (!value?.trim()) return 'Email is required';
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address';
          return undefined;
        },
      },
      {
        field: 'password',
        validate: (value) => (!value ? 'Password is required' : undefined),
      },
    ],
  });

  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      const result = await dispatch(requestLoginOTP({ email: formData.email, password: formData.password }));
      if (requestLoginOTP.fulfilled.match(result)) setStep('otp');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length < 6) return;
    const result = await dispatch(login({ email: formData.email, otp }));
    if (login.fulfilled.match(result)) navigate('/dashboard');
  };

  const handleResendOTP = async () => {
    setIsResending(true);
    try {
      await dispatch(requestLoginOTP({ email: formData.email, password: formData.password }));
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* ── Left panel (branding) ── */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 bg-gradient-to-br from-primary via-primary/90 to-blue-600 overflow-hidden">
        {/* Decorative orbs */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-72 h-72 bg-white/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2 pointer-events-none" />
        <div className="absolute top-1/2 right-0 w-40 h-40 bg-white/5 rounded-full blur-2xl pointer-events-none" />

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
              Welcome back to smarter lending
            </h2>
            <p className="text-white/75 text-lg leading-relaxed">
              Sign in to manage your loan portfolio, track borrowers, and collect payments via MoMo — all in one place.
            </p>
          </div>

          <div className="space-y-4">
            {perks.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/15 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
                  <Icon className="h-4.5 w-4.5 text-white h-5 w-5" />
                </div>
                <span className="text-white/90 font-medium">{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* What's inside */}
        <div className="relative bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/15 space-y-3">
          <p className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-1">What's waiting for you</p>
          {[
            'Full loan portfolio dashboard',
            'Borrower tracking & repayment history',
            'MTN MoMo payment integration',
          ].map((item) => (
            <div key={item} className="flex items-center gap-2.5">
              <div className="w-1.5 h-1.5 rounded-full bg-white/60 flex-shrink-0" />
              <p className="text-white/85 text-sm">{item}</p>
            </div>
          ))}
        </div>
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

        {/* Form area */}
        <div className="flex-1 flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-sm space-y-8">
            {/* Mobile logo */}
            <div className="lg:hidden flex items-center gap-2 justify-center">
              <div className="bg-primary p-2 rounded-xl">
                <Layers className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold">Credora</span>
            </div>

            {/* Header */}
            <div className="space-y-1">
              {step === 'email' ? (
                <>
                  <h1 className="text-2xl font-bold tracking-tight">Sign in to your account</h1>
                  <p className="text-sm text-muted-foreground">Enter your credentials to continue</p>
                </>
              ) : (
                <>
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-3">
                    <Mail className="h-6 w-6 text-primary" />
                  </div>
                  <h1 className="text-2xl font-bold tracking-tight">Check your email</h1>
                  <p className="text-sm text-muted-foreground">
                    We sent a 6-digit code to <span className="font-medium text-foreground">{formData.email}</span>
                  </p>
                </>
              )}
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-xl text-sm flex items-start gap-2">
                <span className="mt-0.5">⚠</span>
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            {step === 'email' ? (
              <form onSubmit={handleRequestOTP} className="space-y-5">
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
                <PasswordInput
                  id="password"
                  label="Password"
                  value={formData.password}
                  onChange={(v) => updateField('password', v)}
                  error={errors.password}
                  placeholder="Enter your password"
                  required
                  disabled={isLoading}
                  showStrength={false}
                />
                <Button type="submit" className="w-full rounded-full h-11 text-sm font-semibold" disabled={isLoading}>
                  {isLoading ? 'Sending code…' : 'Continue'}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-5">
                <OTPInput value={otp} onChange={setOtp} />
                <Button type="submit" className="w-full rounded-full h-11 text-sm font-semibold" disabled={isLoading || otp.length < 6}>
                  {isLoading && !isResending ? 'Verifying…' : 'Sign In'}
                </Button>
                <ResendOTP onResend={handleResendOTP} expiryMinutes={2} autoStart={true} className="mt-2" />
                <button
                  type="button"
                  onClick={() => { setStep('email'); setOtp(''); }}
                  className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  ← Use a different email
                </button>
              </form>
            )}

            {/* Footer links */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm">
              <button
                type="button"
                onClick={() => navigate('/forgot-password')}
                className="text-muted-foreground hover:text-foreground transition-colors text-left sm:text-left"
              >
                Forgot password?
              </button>
              <button
                type="button"
                onClick={() => navigate('/signup')}
                className="text-primary font-semibold hover:underline text-left sm:text-right"
              >
                Don't have an account?
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
