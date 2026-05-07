import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { requestResetOTP, verifyResetOTP, resetPassword, clearError } from '@/store/slices/authSlice';
import { Button } from '@/components/ui/button';
import { Layers, ArrowLeft, ShieldCheck, KeyRound, Lock, Mail, CheckCircle2 } from 'lucide-react';
import DarkMode from '@/utils/darkmode';
import OTPInput from '@/components/shared/OTPInput';
import { useFormValidation } from '@/hooks/useFormValidation';
import { FormField } from '@/components/shared/FormField';
import { PasswordInput } from '@/components/shared/PasswordInput';
import ResendOTP from '@/components/shared/ResendOTP';
import { getPasswordError } from '@/utils/passwordValidation';
import { useToast } from '@/hooks/use-toast';

type Step = 'email' | 'otp' | 'password' | 'success';

const securityPerks = [
  { icon: ShieldCheck, text: 'Identity verified via OTP' },
  { icon: KeyRound, text: 'New password encrypted at rest' },
  { icon: Lock, text: 'Session protected end-to-end' },
];

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);
  const { toast } = useToast();

  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [isResending, setIsResending] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [confirmError, setConfirmError] = useState<string | undefined>();

  const { formData, errors, updateField, validate } = useFormValidation({
    initialData: { email: '' },
    validationRules: [
      {
        field: 'email',
        validate: (value) => {
          if (!value?.trim()) return 'Email is required';
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address';
          return undefined;
        },
      },
    ],
  });

  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const result = await dispatch(requestResetOTP(formData.email));
    if (requestResetOTP.fulfilled.match(result)) {
      setEmail(formData.email);
      setStep('otp');
      toast({ title: 'Code sent', description: 'Check your inbox for the 6-digit reset code.', variant: 'success' });
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length < 6) return;
    const result = await dispatch(verifyResetOTP({ email, otp: parseInt(otp, 10) }));
    if (verifyResetOTP.fulfilled.match(result)) {
      setResetToken((result.payload as { reset_token: string }).reset_token);
      setStep('password');
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const pwdError = getPasswordError(newPassword);
    const confError = !confirmPassword
      ? 'Please confirm your password'
      : confirmPassword !== newPassword
        ? 'Passwords do not match'
        : undefined;

    setPasswordError(pwdError);
    setConfirmError(confError);
    if (pwdError || confError) return;

    const result = await dispatch(resetPassword({ reset_token: resetToken, new_password: newPassword }));
    if (resetPassword.fulfilled.match(result)) {
      toast({ title: 'Password updated', description: 'Your new password is active. You can now sign in.', variant: 'success' });
      setStep('success');
    }
  };

  const handleResendOTP = async () => {
    setIsResending(true);
    try {
      const result = await dispatch(requestResetOTP(email));
      if (requestResetOTP.fulfilled.match(result)) {
        toast({ title: 'New code sent', description: 'A fresh reset code has been sent to your inbox.', variant: 'success' });
      }
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 bg-gradient-to-br from-primary via-primary/90 to-blue-600 overflow-hidden">
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-72 h-72 bg-white/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2 pointer-events-none" />
        <div className="absolute top-1/2 right-0 w-40 h-40 bg-white/5 rounded-full blur-2xl pointer-events-none" />

        <div className="relative flex items-center gap-3">
          <div className="bg-white/20 p-2.5 rounded-xl backdrop-blur-sm">
            <Layers className="h-6 w-6 text-white" />
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">Credora</span>
        </div>

        <div className="relative space-y-8">
          <div>
            <h2 className="text-4xl font-extrabold text-white leading-tight mb-3">
              Secure account recovery
            </h2>
            <p className="text-white/75 text-lg leading-relaxed">
              We'll verify your identity with a one-time code then let you set a new password — the whole flow takes under two minutes.
            </p>
          </div>
          <div className="space-y-4">
            {securityPerks.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/15 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <span className="text-white/90 font-medium">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/15 space-y-3">
          <p className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-1">How it works</p>
          {[
            'Enter your email to receive a reset code',
            'Verify the 6-digit OTP sent to your inbox',
            'Set a new strong password and sign back in',
          ].map((item) => (
            <div key={item} className="flex items-center gap-2.5">
              <div className="w-1.5 h-1.5 rounded-full bg-white/60 flex-shrink-0" />
              <p className="text-white/85 text-sm">{item}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col bg-background">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/40">
          <Button variant="ghost" size="sm" onClick={() => navigate('/login')} className="gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Back to sign in
          </Button>
          <DarkMode />
        </div>

        <div className="flex-1 flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-sm space-y-8">
            <div className="lg:hidden flex items-center gap-2 justify-center">
              <div className="bg-primary p-2 rounded-xl">
                <Layers className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold">Credora</span>
            </div>

            {/* Step header */}
            <div className="space-y-1">
              {step === 'email' && (
                <>
                  <h1 className="text-2xl font-bold tracking-tight">Forgot your password?</h1>
                  <p className="text-sm text-muted-foreground">Enter your email and we'll send you a reset code</p>
                </>
              )}
              {step === 'otp' && (
                <>
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-3">
                    <Mail className="h-6 w-6 text-primary" />
                  </div>
                  <h1 className="text-2xl font-bold tracking-tight">Check your email</h1>
                  <p className="text-sm text-muted-foreground">
                    We sent a 6-digit code to{' '}
                    <span className="font-medium text-foreground">{email}</span>
                  </p>
                </>
              )}
              {step === 'password' && (
                <>
                  <h1 className="text-2xl font-bold tracking-tight">Set a new password</h1>
                  <p className="text-sm text-muted-foreground">Choose a strong password for your account</p>
                </>
              )}
              {step === 'success' && (
                <>
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-100 dark:bg-green-950/40 mb-3">
                    <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                  <h1 className="text-2xl font-bold tracking-tight">Password updated!</h1>
                  <p className="text-sm text-muted-foreground">
                    Your password has been changed. Check your email for confirmation.
                  </p>
                </>
              )}
            </div>

            {/* Error banner */}
            {error && step !== 'success' && (
              <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-xl text-sm flex items-start gap-2">
                <span className="mt-0.5">⚠</span>
                <span>{error}</span>
              </div>
            )}

            {/* Step 1 — email */}
            {step === 'email' && (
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
                <Button type="submit" className="w-full rounded-full h-11 text-sm font-semibold" disabled={isLoading}>
                  {isLoading ? 'Sending code…' : 'Send reset code'}
                </Button>
              </form>
            )}

            {/* Step 2 — OTP */}
            {step === 'otp' && (
              <form onSubmit={handleVerifyOTP} className="space-y-5">
                <OTPInput value={otp} onChange={setOtp} />
                <Button type="submit" className="w-full rounded-full h-11 text-sm font-semibold" disabled={isLoading || otp.length < 6}>
                  {isLoading && !isResending ? 'Verifying…' : 'Verify code'}
                </Button>
                <ResendOTP onResend={handleResendOTP} expiryMinutes={2} autoStart={true} className="mt-2" />
                <button
                  type="button"
                  onClick={() => { setStep('email'); setOtp(''); dispatch(clearError()); }}
                  className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  ← Use a different email
                </button>
              </form>
            )}

            {/* Step 3 — new password */}
            {step === 'password' && (
              <form onSubmit={handleResetPassword} className="space-y-5">
                <PasswordInput
                  id="newPassword"
                  label="New password"
                  value={newPassword}
                  onChange={(v) => { setNewPassword(v); setPasswordError(undefined); }}
                  error={passwordError}
                  placeholder="Create a strong password"
                  required
                  disabled={isLoading}
                  showStrength={true}
                />
                <PasswordInput
                  id="confirmPassword"
                  label="Confirm password"
                  value={confirmPassword}
                  onChange={(v) => { setConfirmPassword(v); setConfirmError(undefined); }}
                  error={confirmError}
                  placeholder="Repeat your password"
                  required
                  disabled={isLoading}
                  showStrength={false}
                />
                <Button type="submit" className="w-full rounded-full h-11 text-sm font-semibold" disabled={isLoading}>
                  {isLoading ? 'Updating password…' : 'Update password'}
                </Button>
              </form>
            )}

            {/* Step 4 — success */}
            {step === 'success' && (
              <Button className="w-full rounded-full h-11 text-sm font-semibold" onClick={() => navigate('/login')}>
                Back to sign in
              </Button>
            )}

            {step !== 'success' && (
              <p className="text-center text-sm text-muted-foreground">
                Remember your password?{' '}
                <button onClick={() => navigate('/login')} className="text-primary font-semibold hover:underline">
                  Sign in
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
