'use client';

import { useEffect, useRef, useState } from 'react';
import type {
    ChangeEvent,
    ClipboardEvent,
    CSSProperties,
    FormEvent,
    KeyboardEvent,
} from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    ArrowLeft,
    CheckCircle2,
    Eye,
    EyeOff,
    Loader2,
    LockKeyhole,
    Mail,
    ShieldCheck,
} from 'lucide-react';
import { useToast } from '@/providers/ToastProvider';
import {
    resetPasswordWithOtp,
    sendPasswordResetOtp,
    verifyPasswordResetOtp,
} from '@/lib/api/password-reset';

type ForgotPasswordStep = 'email' | 'otp' | 'reset' | 'success';

const STEP_COPY: Record<
    Exclude<ForgotPasswordStep, 'success'>,
    { eyebrow: string; title: string; description: string }
> = {
    email: {
        eyebrow: 'Password Recovery',
        title: 'Forgot your password?',
        description: 'Enter your account email and we will send you a one-time verification code.',
    },
    otp: {
        eyebrow: 'Verify OTP',
        title: 'Check your inbox',
        description: 'Enter the 6-digit code sent to your email address to continue securely.',
    },
    reset: {
        eyebrow: 'Set New Password',
        title: 'Create a new password',
        description: 'Choose a strong password for your account. You will return to login after this step.',
    },
};

const inputBaseStyle: CSSProperties = {
    display: 'block',
    width: '100%',
    boxSizing: 'border-box',
    borderRadius: '8px',
    border: '1px solid #d0d5dd',
    backgroundColor: '#fff',
    padding: '10px 14px',
    fontSize: '15px',
    color: '#101828',
    boxShadow: '0 1px 2px rgba(16,24,40,0.05)',
    outline: 'none',
    transition: 'border-color 0.15s, box-shadow 0.15s',
};

const primaryButtonStyle: CSSProperties = {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    borderRadius: '8px',
    backgroundColor: '#4db6b6',
    border: '1px solid #4db6b6',
    padding: '11px 18px',
    fontSize: '15px',
    fontWeight: 600,
    color: '#fff',
    cursor: 'pointer',
    boxShadow: '0 1px 2px rgba(16,24,40,0.05)',
    transition: 'background-color 0.15s',
    outline: 'none',
};

const secondaryButtonStyle: CSSProperties = {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    borderRadius: '8px',
    backgroundColor: '#fff',
    border: '1px solid #d0d5dd',
    padding: '11px 18px',
    fontSize: '14px',
    fontWeight: 600,
    color: '#344054',
    cursor: 'pointer',
    boxShadow: '0 1px 2px rgba(16,24,40,0.05)',
    transition: 'border-color 0.15s, background-color 0.15s',
    outline: 'none',
};

export default function ForgotPasswordPage() {
    const router = useRouter();
    const { showToast } = useToast();

    const [step, setStep] = useState<ForgotPasswordStep>('email');
    const [email, setEmail] = useState('');
    const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [resetToken, setResetToken] = useState<string | null>(null);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

    const otpValue = otpDigits.join('');
    const copy = step === 'success' ? null : STEP_COPY[step];
    const stepIndex = step === 'email' ? 0 : step === 'otp' ? 1 : step === 'reset' ? 2 : 3;

    useEffect(() => {
        if (step !== 'success') return;

        const timer = window.setTimeout(() => {
            router.push('/login');
        }, 1400);

        return () => window.clearTimeout(timer);
    }, [router, step]);

    const focusInput = (target: HTMLInputElement) => {
        target.style.borderColor = '#4db6b6';
        target.style.boxShadow =
            '0 0 0 4px rgba(77,182,182,0.12), 0 1px 2px rgba(16,24,40,0.05)';
    };

    const blurInput = (target: HTMLInputElement) => {
        target.style.borderColor = '#d0d5dd';
        target.style.boxShadow = '0 1px 2px rgba(16,24,40,0.05)';
    };

    const clearStepError = () => {
        if (error) setError('');
    };

    const validateEmail = () => {
        if (!email.trim()) {
            setError('Email address is required.');
            return false;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(email.trim())) {
            setError('Enter a valid email address.');
            return false;
        }

        return true;
    };

    const handleSendOtp = async (event?: FormEvent) => {
        event?.preventDefault();
        clearStepError();

        if (!validateEmail()) return;

        setIsSubmitting(true);
        try {
            const response = await sendPasswordResetOtp(email.trim());
            showToast(response.message || 'OTP sent to your email.', 'success');
            setStep('otp');
        } catch (submissionError) {
            const message =
                submissionError instanceof Error
                    ? submissionError.message
                    : 'Unable to send reset code.';
            setError(message);
            showToast(message, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleOtpChange = (index: number, event: ChangeEvent<HTMLInputElement>) => {
        clearStepError();
        const nextValue = event.target.value.replace(/\D/g, '').slice(-1);
        const nextDigits = [...otpDigits];
        nextDigits[index] = nextValue;
        setOtpDigits(nextDigits);

        if (nextValue && index < otpRefs.current.length - 1) {
            otpRefs.current[index + 1]?.focus();
        }
    };

    const handleOtpKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Backspace' && !otpDigits[index] && index > 0) {
            otpRefs.current[index - 1]?.focus();
        }
    };

    const handleOtpPaste = (event: ClipboardEvent<HTMLInputElement>) => {
        event.preventDefault();
        clearStepError();

        const pastedDigits = event.clipboardData
            .getData('text')
            .replace(/\D/g, '')
            .slice(0, otpDigits.length)
            .split('');

        if (!pastedDigits.length) return;

        const nextDigits = otpDigits.map((_, index) => pastedDigits[index] || '');
        setOtpDigits(nextDigits);

        const focusIndex = Math.min(pastedDigits.length, otpDigits.length) - 1;
        otpRefs.current[Math.max(focusIndex, 0)]?.focus();
    };

    const handleVerifyOtp = async (event: FormEvent) => {
        event.preventDefault();
        clearStepError();

        if (otpValue.length !== 6) {
            setError('Enter the complete 6-digit OTP.');
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await verifyPasswordResetOtp(email.trim(), otpValue);
            setResetToken(response.resetToken);
            setStep('reset');
            showToast(response.message, 'success');
        } catch (submissionError) {
            const message =
                submissionError instanceof Error
                    ? submissionError.message
                    : 'OTP verification failed.';
            setError(message);
            showToast(message, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResetPassword = async (event: FormEvent) => {
        event.preventDefault();
        clearStepError();

        if (!password) {
            setError('New password is required.');
            return;
        }

        if (password.length < 8) {
            setError('Password must be at least 8 characters.');
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await resetPasswordWithOtp({
                email: email.trim(),
                otp: otpValue,
                password,
                confirmPassword,
                resetToken,
            });

            showToast(response.message || 'Password updated successfully.', 'success');
            setStep('success');
        } catch (submissionError) {
            const message =
                submissionError instanceof Error
                    ? submissionError.message
                    : 'Unable to reset password.';
            setError(message);
            showToast(message, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="w-full" style={{ maxWidth: '380px' }}>
            <div style={{ marginBottom: '28px' }}>
                <button
                    type="button"
                    onClick={() => {
                        if (step === 'otp') {
                            setStep('email');
                            setOtpDigits(['', '', '', '', '', '']);
                            setError('');
                            return;
                        }

                        if (step === 'reset') {
                            setStep('otp');
                            setPassword('');
                            setConfirmPassword('');
                            setShowPassword(false);
                            setShowConfirmPassword(false);
                            setError('');
                            return;
                        }

                        router.push('/login');
                    }}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '13px',
                        color: '#6B7280',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                        marginBottom: '20px',
                        fontWeight: 500,
                    }}
                >
                    <ArrowLeft size={14} />
                    {step === 'email' || step === 'success' ? 'Back to login' : 'Back'}
                </button>

                {step !== 'success' && (
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                            gap: '8px',
                            marginBottom: '20px',
                        }}
                    >
                        {['Email', 'Verify OTP', 'New Password'].map((label, index) => {
                            const isActive = index === stepIndex;
                            const isComplete = index < stepIndex;

                            return (
                                <div
                                    key={label}
                                    style={{
                                        borderRadius: '999px',
                                        border: `1px solid ${isActive || isComplete ? '#4db6b6' : '#e5e7eb'}`,
                                        backgroundColor: isActive
                                            ? '#ecfeff'
                                            : isComplete
                                              ? '#f0fdfa'
                                              : '#fff',
                                        color: isActive || isComplete ? '#0f766e' : '#98a2b3',
                                        fontSize: '12px',
                                        fontWeight: 600,
                                        textAlign: 'center',
                                        padding: '8px 10px',
                                    }}
                                >
                                    {label}
                                </div>
                            );
                        })}
                    </div>
                )}

                {step === 'success' ? (
                    <>
                        <div
                            style={{
                                width: '52px',
                                height: '52px',
                                borderRadius: '16px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                backgroundColor: '#ECFDF3',
                                color: '#039855',
                                marginBottom: '20px',
                            }}
                        >
                            <CheckCircle2 size={26} />
                        </div>
                        <h1
                            style={{
                                fontSize: '30px',
                                fontWeight: 700,
                                lineHeight: '1.2',
                                letterSpacing: '-0.3px',
                                color: '#101828',
                                margin: 0,
                            }}
                        >
                            Password updated
                        </h1>
                        <p
                            style={{
                                fontSize: '15px',
                                color: '#667085',
                                marginTop: '8px',
                                marginBottom: 0,
                                lineHeight: '1.5',
                            }}
                        >
                            Your password has been reset successfully. Redirecting you to login now.
                        </p>
                    </>
                ) : (
                    <>
                        <div
                            style={{
                                width: '44px',
                                height: '44px',
                                borderRadius: '14px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                backgroundColor:
                                    step === 'email'
                                        ? '#ecfeff'
                                        : step === 'otp'
                                          ? '#eef4ff'
                                          : '#f0fdf4',
                                color:
                                    step === 'email'
                                        ? '#0f766e'
                                        : step === 'otp'
                                          ? '#1d4ed8'
                                          : '#15803d',
                                marginBottom: '18px',
                            }}
                        >
                            {step === 'email' ? (
                                <Mail size={20} />
                            ) : step === 'otp' ? (
                                <ShieldCheck size={20} />
                            ) : (
                                <LockKeyhole size={20} />
                            )}
                        </div>
                        <div
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                borderRadius: '999px',
                                backgroundColor: '#f8fafc',
                                color: '#475467',
                                fontSize: '12px',
                                fontWeight: 600,
                                letterSpacing: '0.04em',
                                textTransform: 'uppercase',
                                padding: '6px 10px',
                                marginBottom: '14px',
                            }}
                        >
                            {copy.eyebrow}
                        </div>
                        <h1
                            style={{
                                fontSize: '30px',
                                fontWeight: 700,
                                lineHeight: '1.2',
                                letterSpacing: '-0.3px',
                                color: '#101828',
                                margin: 0,
                            }}
                        >
                            {copy.title}
                        </h1>
                        <p
                            style={{
                                fontSize: '15px',
                                color: '#667085',
                                marginTop: '8px',
                                marginBottom: 0,
                                lineHeight: '1.5',
                            }}
                        >
                            {copy.description}
                        </p>
                    </>
                )}
            </div>

            {error && step !== 'success' && (
                <div
                    style={{
                        marginBottom: '16px',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '10px',
                        borderRadius: '8px',
                        border: '1px solid #fecaca',
                        backgroundColor: '#fef2f2',
                        padding: '12px 16px',
                        fontSize: '14px',
                        color: '#dc2626',
                    }}
                >
                    <span style={{ marginTop: '1px', flexShrink: 0, color: '#f87171' }}>!</span>
                    <span>{error}</span>
                </div>
            )}

            {step === 'email' && (
                <form onSubmit={handleSendOtp} noValidate>
                    <div style={{ marginBottom: '22px' }}>
                        <label
                            htmlFor="forgot-email"
                            style={{
                                display: 'block',
                                fontSize: '14px',
                                fontWeight: 500,
                                color: '#344054',
                                marginBottom: '6px',
                            }}
                        >
                            Email
                        </label>
                        <input
                            id="forgot-email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(event) => {
                                setEmail(event.target.value);
                                clearStepError();
                            }}
                            placeholder="Enter your email"
                            style={inputBaseStyle}
                            onFocus={(event) => focusInput(event.currentTarget)}
                            onBlur={(event) => blurInput(event.currentTarget)}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        style={{ ...primaryButtonStyle, opacity: isSubmitting ? 0.7 : 1 }}
                        onMouseEnter={(event) => {
                            if (!isSubmitting) event.currentTarget.style.backgroundColor = '#3da5a5';
                        }}
                        onMouseLeave={(event) => {
                            if (!isSubmitting) event.currentTarget.style.backgroundColor = '#4db6b6';
                        }}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2
                                    style={{
                                        width: '18px',
                                        height: '18px',
                                        animation: 'spin 1s linear infinite',
                                    }}
                                />
                                Sending OTP...
                            </>
                        ) : (
                            'Send OTP'
                        )}
                    </button>
                </form>
            )}

            {step === 'otp' && (
                <form onSubmit={handleVerifyOtp} noValidate>
                    <div
                        style={{
                            display: 'flex',
                            gap: '10px',
                            marginBottom: '10px',
                        }}
                    >
                        {otpDigits.map((digit, index) => (
                            <input
                                key={index}
                                ref={(element) => {
                                    otpRefs.current[index] = element;
                                }}
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                maxLength={1}
                                value={digit}
                                onChange={(event) => handleOtpChange(index, event)}
                                onKeyDown={(event) => handleOtpKeyDown(index, event)}
                                onPaste={handleOtpPaste}
                                style={{
                                    ...inputBaseStyle,
                                    textAlign: 'center',
                                    padding: '14px 0',
                                    fontSize: '24px',
                                    fontWeight: 700,
                                    letterSpacing: '0.08em',
                                }}
                                onFocus={(event) => focusInput(event.currentTarget)}
                                onBlur={(event) => blurInput(event.currentTarget)}
                            />
                        ))}
                    </div>

                    <p style={{ fontSize: '13px', color: '#667085', marginTop: 0, marginBottom: '22px' }}>
                        Code sent to <span style={{ fontWeight: 600, color: '#344054' }}>{email}</span>
                    </p>

                    <div style={{ display: 'grid', gap: '12px' }}>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            style={{ ...primaryButtonStyle, opacity: isSubmitting ? 0.7 : 1 }}
                            onMouseEnter={(event) => {
                                if (!isSubmitting) event.currentTarget.style.backgroundColor = '#3da5a5';
                            }}
                            onMouseLeave={(event) => {
                                if (!isSubmitting) event.currentTarget.style.backgroundColor = '#4db6b6';
                            }}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2
                                        style={{
                                            width: '18px',
                                            height: '18px',
                                            animation: 'spin 1s linear infinite',
                                        }}
                                    />
                                    Verifying...
                                </>
                            ) : (
                                'Verify OTP'
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={() => void handleSendOtp()}
                            disabled={isSubmitting}
                            style={{ ...secondaryButtonStyle, opacity: isSubmitting ? 0.7 : 1 }}
                            onMouseEnter={(event) => {
                                event.currentTarget.style.borderColor = '#98a2b3';
                                event.currentTarget.style.backgroundColor = '#f9fafb';
                            }}
                            onMouseLeave={(event) => {
                                event.currentTarget.style.borderColor = '#d0d5dd';
                                event.currentTarget.style.backgroundColor = '#fff';
                            }}
                        >
                            Resend OTP
                        </button>
                    </div>
                </form>
            )}

            {step === 'reset' && (
                <form onSubmit={handleResetPassword} noValidate>
                    <div style={{ marginBottom: '18px' }}>
                        <label
                            htmlFor="new-password"
                            style={{
                                display: 'block',
                                fontSize: '14px',
                                fontWeight: 500,
                                color: '#344054',
                                marginBottom: '6px',
                            }}
                        >
                            New password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <input
                                id="new-password"
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="new-password"
                                value={password}
                                onChange={(event) => {
                                    setPassword(event.target.value);
                                    clearStepError();
                                }}
                                placeholder="Enter your new password"
                                style={{ ...inputBaseStyle, paddingRight: '44px' }}
                                onFocus={(event) => focusInput(event.currentTarget)}
                                onBlur={(event) => blurInput(event.currentTarget)}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((current) => !current)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                style={{
                                    position: 'absolute',
                                    top: 0,
                                    right: 0,
                                    bottom: 0,
                                    width: '44px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#98a2b3',
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                }}
                            >
                                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                            </button>
                        </div>
                    </div>

                    <div style={{ marginBottom: '22px' }}>
                        <label
                            htmlFor="confirm-password"
                            style={{
                                display: 'block',
                                fontSize: '14px',
                                fontWeight: 500,
                                color: '#344054',
                                marginBottom: '6px',
                            }}
                        >
                            Confirm password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <input
                                id="confirm-password"
                                type={showConfirmPassword ? 'text' : 'password'}
                                autoComplete="new-password"
                                value={confirmPassword}
                                onChange={(event) => {
                                    setConfirmPassword(event.target.value);
                                    clearStepError();
                                }}
                                placeholder="Confirm your new password"
                                style={{ ...inputBaseStyle, paddingRight: '44px' }}
                                onFocus={(event) => focusInput(event.currentTarget)}
                                onBlur={(event) => blurInput(event.currentTarget)}
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword((current) => !current)}
                                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                                style={{
                                    position: 'absolute',
                                    top: 0,
                                    right: 0,
                                    bottom: 0,
                                    width: '44px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#98a2b3',
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                }}
                            >
                                {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        style={{ ...primaryButtonStyle, opacity: isSubmitting ? 0.7 : 1 }}
                        onMouseEnter={(event) => {
                            if (!isSubmitting) event.currentTarget.style.backgroundColor = '#3da5a5';
                        }}
                        onMouseLeave={(event) => {
                            if (!isSubmitting) event.currentTarget.style.backgroundColor = '#4db6b6';
                        }}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2
                                    style={{
                                        width: '18px',
                                        height: '18px',
                                        animation: 'spin 1s linear infinite',
                                    }}
                                />
                                Updating password...
                            </>
                        ) : (
                            'Set new password'
                        )}
                    </button>
                </form>
            )}

            <div style={{ marginTop: '24px', textAlign: 'center' }}>
                <p style={{ fontSize: '14px', color: '#667085', margin: 0 }}>
                    Remember your password?{' '}
                    <Link
                        href="/login"
                        style={{
                            fontWeight: 600,
                            color: '#4db6b6',
                            textDecoration: 'none',
                        }}
                    >
                        Return to login
                    </Link>
                </p>
            </div>
        </div>
    );
}
