import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useTimer } from '@/hooks/useTimer';

interface ResendOTPProps {
    onResend: () => Promise<void>;
    expiryMinutes?: number;
    className?: string;
    autoStart?: boolean;
}


const ResendOTP: React.FC<ResendOTPProps> = ({
    onResend,
    expiryMinutes = 2,
    className = "",
    autoStart = false
}) => {
    const { isActive, start, formatTime } = useTimer(expiryMinutes * 60);
    const [isResending, setIsResending] = useState(false);

    useEffect(() => {
        if (autoStart) {
            start();
        }
    }, [autoStart, start]);

    const handleResend = async () => {
        if (isActive || isResending) return;

        setIsResending(true);
        try {
            await onResend();
            start();
        } catch (error) {
            console.error("Failed to resend OTP", error);
        } finally {
            setIsResending(false);
        }
    };

    return (
        <div className={`flex flex-col items-center gap-2 ${className}`}>
            <div className="flex items-center text-sm">
                {isActive ? (
                    <span className="text-muted-foreground">
                        Resend code in <span className="font-medium text-primary">{formatTime()}</span>
                    </span>
                ) : (
                    <span className="text-muted-foreground">
                        Didn't receive the code?
                    </span>
                )}
            </div>
            <Button
                type="button"
                variant="link"
                size="sm"
                onClick={handleResend}
                disabled={isActive || isResending}
                className="text-primary font-medium p-0 h-auto hover:underline"
            >
                {isResending ? 'Resending...' : 'Resend'}
            </Button>
        </div>
    );
};

export default ResendOTP;
