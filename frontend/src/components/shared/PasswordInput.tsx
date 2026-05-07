import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, EyeOff, CheckCircle2, Circle } from 'lucide-react';
import { validatePasswordStrength } from '@/utils/passwordValidation';
import type { PasswordInputProps } from '@/types/auth.types';

export function PasswordInput({
    id,
    label,
    value,
    onChange,
    error,
    placeholder = 'Enter your password',
    required = false,
    disabled = false,
    className = '',
    showStrength = true,
}: PasswordInputProps) {
    const [showPassword, setShowPassword] = useState(false);
    const [isFocused, setIsFocused] = useState(false);

    const passwordStrength = validatePasswordStrength(value);
    const hasError = !!error;

    const getStrengthColor = () => {
        if (!value) return 'bg-gray-200 dark:bg-gray-700';
        switch (passwordStrength.strength) {
            case 'weak':
                return 'bg-red-500';
            case 'medium':
                return 'bg-yellow-500';
            case 'strong':
                return 'bg-green-500';
            default:
                return 'bg-gray-200 dark:bg-gray-700';
        }
    };

    const getStrengthWidth = () => {
        const metCount = passwordStrength.requirements.filter((req) => req.met).length;
        return `${(metCount / passwordStrength.requirements.length) * 100}%`;
    };

    return (
        <div className="space-y-2">
            {label && (
                <Label htmlFor={id}>
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                </Label>
            )}

            <div className="relative">
                <Input
                    id={id}
                    type={showPassword ? 'text' : 'password'}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    placeholder={placeholder}
                    disabled={disabled}
                    className={`${hasError ? 'border-red-500' : ''} pr-10 ${className}`}
                />
                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                    tabIndex={-1}
                >
                    {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                    ) : (
                        <Eye className="h-4 w-4" />
                    )}
                </button>
            </div>

            {/* Strength bar */}
            {showStrength && value && (
                <div className="space-y-2">
                    <div className="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                            className={`h-full transition-all duration-300 ${getStrengthColor()}`}
                            style={{ width: getStrengthWidth() }}
                        />
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 capitalize">
                        Password strength: <span className="font-medium">{passwordStrength.strength}</span>
                    </p>
                </div>
            )}

            {/* Requirements checklist */}
            {showStrength && (isFocused || (value && !passwordStrength.isValid)) && (
                <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-md p-3 space-y-1.5">
                    <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Password requirements:
                    </p>
                    {passwordStrength.requirements.map((req, index) => (
                        <div key={index} className="flex items-center gap-2 text-xs">
                            {req.met ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-green-500 flex-shrink-0" />
                            ) : (
                                <Circle className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                            )}
                            <span
                                className={`${req.met
                                        ? 'text-green-600 dark:text-green-500'
                                        : 'text-gray-600 dark:text-gray-400'
                                    }`}
                            >
                                {req.label}
                            </span>
                        </div>
                    ))}
                </div>
            )}

            {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
    );
}
