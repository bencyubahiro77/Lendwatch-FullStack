export interface PasswordRequirement {
    label: string;
    pattern: RegExp;
    met: boolean;
}

export interface PasswordStrength {
    isValid: boolean;
    requirements: PasswordRequirement[];
    strength: 'weak' | 'medium' | 'strong';
}

export const validatePasswordStrength = (password: string): PasswordStrength => {
    const requirements: PasswordRequirement[] = [
        {
            label: 'At least 10 characters',
            pattern: /.{10,}/,
            met: /.{10,}/.test(password),
        },
        {
            label: 'One uppercase letter',
            pattern: /[A-Z]/,
            met: /[A-Z]/.test(password),
        },
        {
            label: 'One lowercase letter',
            pattern: /[a-z]/,
            met: /[a-z]/.test(password),
        },
        {
            label: 'One number',
            pattern: /[0-9]/,
            met: /[0-9]/.test(password),
        },
        {
            label: 'One special character (!@#$%^&*...)',
            pattern: /[!@#$%^&*(),.?":{}|<>]/,
            met: /[!@#$%^&*(),.?":{}|<>]/.test(password),
        },
    ];

    const metCount = requirements.filter((req) => req.met).length;
    const isValid = metCount === requirements.length;

    let strength: 'weak' | 'medium' | 'strong';
    if (metCount <= 2) {
        strength = 'weak';
    } else if (metCount <= 4) {
        strength = 'medium';
    } else {
        strength = 'strong';
    }

    return {
        isValid,
        requirements,
        strength,
    };
};


export const getPasswordError = (password: string): string | undefined => {
    if (!password) return 'Password is required';

    const { requirements } = validatePasswordStrength(password);
    const unmetRequirement = requirements.find((req) => !req.met);

    return unmetRequirement ? `Password must have: ${unmetRequirement.label.toLowerCase()}` : undefined;
};
