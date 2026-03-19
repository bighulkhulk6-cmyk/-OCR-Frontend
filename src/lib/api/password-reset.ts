import { APP_CONFIG } from '@/constants/config';
import { buildApiHeaders } from '@/lib/api/headers';

interface ApiEnvelope<T> {
    success?: boolean;
    message?: string;
    error?: string;
    data?: T;
}

interface VerifyOtpResponseData {
    resetToken?: string;
    token?: string;
}

const PASSWORD_RESET_ENDPOINTS = {
    sendOtp: [
        '/auth/forgot-password/send-otp',
        '/auth/forgot-password',
        '/auth/send-reset-otp',
    ],
    verifyOtp: [
        '/auth/forgot-password/verify-otp',
        '/auth/forgot-password/verify',
        '/auth/verify-reset-otp',
    ],
    resetPassword: [
        '/auth/forgot-password/reset-password',
        '/auth/forgot-password/reset',
        '/auth/reset-password',
    ],
} as const;

async function parseJsonSafe<T>(response: Response): Promise<T | null> {
    try {
        return (await response.json()) as T;
    } catch {
        return null;
    }
}

function getErrorMessage(payload: { message?: string; error?: string } | null, fallback: string) {
    return payload?.message || payload?.error || fallback;
}

async function postToFirstAvailable<TResponse>(
    endpoints: readonly string[],
    body: Record<string, unknown>,
    fallbackMessage: string
): Promise<ApiEnvelope<TResponse>> {
    let lastPayload: ApiEnvelope<TResponse> | null = null;

    for (const endpoint of endpoints) {
        const response = await fetch(`${APP_CONFIG.api.baseUrl}${endpoint}`, {
            method: 'POST',
            credentials: 'include',
            headers: buildApiHeaders(),
            body: JSON.stringify(body),
        });

        const payload = await parseJsonSafe<ApiEnvelope<TResponse>>(response);

        if (response.status === 404) {
            lastPayload = payload;
            continue;
        }

        if (!response.ok) {
            throw new Error(getErrorMessage(payload, fallbackMessage));
        }

        return payload || {};
    }

    throw new Error(getErrorMessage(lastPayload, fallbackMessage));
}

export async function sendPasswordResetOtp(email: string) {
    return postToFirstAvailable(
        PASSWORD_RESET_ENDPOINTS.sendOtp,
        { email },
        'Unable to send reset code.'
    );
}

export async function verifyPasswordResetOtp(email: string, otp: string) {
    const payload = await postToFirstAvailable<VerifyOtpResponseData>(
        PASSWORD_RESET_ENDPOINTS.verifyOtp,
        { email, otp },
        'OTP verification failed.'
    );

    return {
        message: payload.message || 'OTP verified successfully.',
        resetToken: payload.data?.resetToken || payload.data?.token || null,
    };
}

interface ResetPasswordPayload {
    email: string;
    otp: string;
    password: string;
    confirmPassword: string;
    resetToken?: string | null;
}

export async function resetPasswordWithOtp(payload: ResetPasswordPayload) {
    return postToFirstAvailable(
        PASSWORD_RESET_ENDPOINTS.resetPassword,
        {
            email: payload.email,
            otp: payload.otp,
            password: payload.password,
            newPassword: payload.password,
            confirmPassword: payload.confirmPassword,
            token: payload.resetToken,
            resetToken: payload.resetToken,
        },
        'Unable to reset password.'
    );
}
