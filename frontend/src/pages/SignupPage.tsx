import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { register } from '@/store/slices/authSlice';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Layers, CheckCircle, ArrowLeft } from 'lucide-react';
import DarkMode from '@/utils/darkmode';
import { useFormValidation } from '@/hooks/useFormValidation';
import { FormField } from '@/components/shared/FormField';
import { PasswordInput } from '@/components/shared/PasswordInput';
import { getPasswordError } from '@/utils/passwordValidation';
import { validateRwandaPhoneNumber } from '@/utils/phoneValidation';


export default function SignupPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);
  const [success, setSuccess] = useState(false);

  const { formData, errors, updateField, validate } = useFormValidation({
    initialData: {
      email: '',
      password: '',
      full_name: '',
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
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(value)) return 'Please enter a valid email address';
          return undefined;
        },
      },
      {
        field: 'phone_number',
        validate: (value) => validateRwandaPhoneNumber(value),
      },
      {
        field: 'password',
        validate: (value) => getPasswordError(value),
      },
    ],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      const result = await dispatch(register(formData));
      if (register.fulfilled.match(result)) {
        setSuccess(true);
        setTimeout(() => navigate('/login'), 1500);
      }
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white dark:from-background dark:to-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-foreground mb-2">Account Created!</h2>
            <p className="text-muted-foreground">Redirecting to login page...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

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
              <CardTitle>Sign Up</CardTitle>
              <CardDescription>Fill in your details to get started</CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-3 rounded-md mb-4 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <FormField
                  id="full_name"
                  label="Full Name"
                  value={formData.full_name}
                  onChange={(value) => updateField('full_name', value)}
                  error={errors.full_name}
                  placeholder="Enter your full name"
                  required
                  disabled={isLoading}
                />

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

                <FormField
                  id="phone_number"
                  label="Phone Number"
                  type="tel"
                  value={formData.phone_number}
                  onChange={(value) => updateField('phone_number', value)}
                  error={errors.phone_number}
                  placeholder="Enter phone number"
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
                  showStrength={true}
                />


                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? 'Creating Account...' : 'Create Account'}
                </Button>
              </form>

              <div className="mt-6 text-sm text-center">
                <span className="text-muted-foreground">Already have an account? </span>
                <button
                  onClick={() => navigate('/login')}
                  className="text-primary font-medium hover:underline"
                >
                  Sign in
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
