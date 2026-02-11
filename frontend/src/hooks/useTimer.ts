import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * A reusable hook for countdown timers.
 * 
 * @param initialSeconds - The number of seconds to count down from.
 * @param onFinish - Optional callback when the timer reaches zero.
 */
export const useTimer = (initialSeconds: number, onFinish?: () => void) => {
    const [seconds, setSeconds] = useState(initialSeconds);
    const [isActive, setIsActive] = useState(false);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const start = useCallback(() => {
        setSeconds(initialSeconds);
        setIsActive(true);
    }, [initialSeconds]);

    const reset = useCallback(() => {
        setIsActive(false);
        setSeconds(initialSeconds);
        if (timerRef.current) {
            clearInterval(timerRef.current);
        }
    }, [initialSeconds]);

    const stop = useCallback(() => {
        setIsActive(false);
        if (timerRef.current) {
            clearInterval(timerRef.current);
        }
    }, []);

    useEffect(() => {
        if (isActive && seconds > 0) {
            timerRef.current = setInterval(() => {
                setSeconds((prev) => prev - 1);
            }, 1000);
        } else if (seconds === 0) {
            setIsActive(false);
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
            if (onFinish) {
                onFinish();
            }
        }

        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        };
    }, [isActive, seconds, onFinish]);

    const formatTime = (totalSeconds: number) => {
        const minutes = Math.floor(totalSeconds / 60);
        const remainingSeconds = totalSeconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    return {
        seconds,
        isActive,
        start,
        reset,
        stop,
        formatTime: () => formatTime(seconds),
    };
};
