import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { requestLoginOTP, login } from '@/store/slices/authSlice';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Layers, ArrowLeft } from 'lucide-react';
import DarkMode from '@/utils/darkmode';
import OTPInput from '@/components/shared/OTPInput';
import { useFormValidation } from '@/hooks/useFormValidation';
import { FormField } from '@/components/shared/FormField';
import { PasswordInput } from '@/components/shared/PasswordInput';
import ResendOTP from '@/components/shared/ResendOTP';

export default function LoginPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);

  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [otp, setOtp] = useState('');
  const [isResending, setIsResending] = useState(false);

  const { formData, errors, updateField, validate } = useFormValidation({
    initialData: {
      email: '',
      password: '',
    },
    validationRules: [
      {
        field: 'email',
        validate: (value) => {
          if (!value?.trim()) return 'Email is required';
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(value)) return 'Please enter a valid email address';
          return undefined;
        },
      },
      {
        field: 'password',
        validate: (value) => {
          if (!value) return 'Password is required';
          return undefined;
        },
      },
    ],
  });

  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      const result = await dispatch(requestLoginOTP({
        email: formData.email,
        password: formData.password
      }));
      if (requestLoginOTP.fulfilled.match(result)) {
        setStep('otp');
      }
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length < 6) {
      return;
    }
    const result = await dispatch(login({ email: formData.email, otp }));
    if (login.fulfilled.match(result)) {
      navigate('/dashboard');
    }
  };

  const handleResendOTP = async () => {
    setIsResending(true);
    try {
      await dispatch(requestLoginOTP({
        email: formData.email,
        password: formData.password
      }));
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className='min-h-screen from-blue-50 to-white p-6 flex flex-col'>
      <div className='flex justify-between mb-4'>
        <Button variant="outline" onClick={() => navigate('/')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Home
        </Button>
        <DarkMode />
      </div>
      <div className="flex items-center justify-center flex-1">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Layers className="h-10 w-10 text-primary" />
              <span className="text-3xl font-bold text-primary">Credora</span>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{step === 'email' ? 'Log in' : 'Enter OTP'}</CardTitle>
              <CardDescription>
                {step === 'email'
                  ? ''
                  : `We sent a code to ${formData.email}`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-3 rounded-md mb-4 text-sm">
                  {error}
                </div>
              )}

              {step === 'email' ? (
                <form onSubmit={handleRequestOTP} className="space-y-4">
                  <FormField
                    id="email"
                    label="Email"
                    type="email"
                    value={formData.email}
                    onChange={(value) => updateField('email', value)}
                    error={errors.email}
                    placeholder="Enter your email"
                    required
                    disabled={isLoading}
                  />

                  <PasswordInput
                    id="password"
                    label="Password"
                    value={formData.password}
                    onChange={(value) => updateField('password', value)}
                    error={errors.password}
                    placeholder="Enter your password"
                    required
                    disabled={isLoading}
                    showStrength={false}
                  />

                  {/* <CardDescription className='font-medium cursor-pointer text-primary hover:underline'>
                    Forgot Password?
                  </CardDescription> */}
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? 'Sending...' : 'Log In'}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <OTPInput value={otp} onChange={setOtp} />
                  </div>
                  <Button type="submit" className="w-full" disabled={isLoading || otp.length < 6}>
                    {isLoading && !isResending ? 'Verifying...' : 'Sign In'}
                  </Button>

                  <ResendOTP
                    onResend={handleResendOTP}
                    expiryMinutes={2}
                    autoStart={true}
                    className="mt-2"
                  />
                  {/* <Button
                    type="button"
                    variant="ghost"
                    className="w-full"
                    onClick={() => {
                      setStep('email');
                      setOtp('');
                      dispatch(clearError());
                    }}
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Email
                  </Button> */}
                </form>
              )}

              <div className="mt-6 text-sm">
                <span className="text-muted-foreground">Don't have an account? </span>
                <button
                  onClick={() => navigate('/signup')}
                  className="text-primary font-medium hover:underline"
                >
                  Sign up
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
