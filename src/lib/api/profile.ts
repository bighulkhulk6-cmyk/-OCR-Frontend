import { APP_CONFIG } from '@/constants/config';
import { store } from '@/store/redux-store';
import { API_ENDPOINTS } from './endpoints';

export interface UserProfileData {
    _id: string;
    profilePic: string;
    profilePhoto?: string;
    firstName: string;
    lastName: string;
    fullName: string;
    email: string;
    phoneNumber: string;
    location: string;
    department: string;
    bio: string;
    role: string;
}

interface ProfileApiResponse {
    success: boolean;
    message?: string;
    data?: UserProfileData;
}

export interface UpdateUserProfileInput {
    firstName?: string;
    lastName?: string;
    email?: string;
    phoneNumber?: string;
    location?: string;
    department?: string;
    bio?: string;
    profilePhoto?: File | null;
}

export async function getUserProfile() {
    const token = store.getState().auth.token;

    const response = await fetch(`${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.auth.session}`, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
        headers: token
            ? {
                Authorization: `Bearer ${token}`,
            }
            : undefined,
    });

    const result = (await response.json()) as ProfileApiResponse;

    if (!response.ok || !result.data) {
        throw new Error(result.message || 'Failed to load profile');
    }

    return {
        ...result.data,
        profilePic: result.data.profilePic || result.data.profilePhoto || '',
    };
}

export async function updateUserProfile(payload: UpdateUserProfileInput) {
    const token = store.getState().auth.token;
    const formData = new FormData();

    if (payload.firstName !== undefined) formData.append('firstName', payload.firstName);
    if (payload.lastName !== undefined) formData.append('lastName', payload.lastName);
    if (payload.email !== undefined) formData.append('email', payload.email);
    if (payload.phoneNumber !== undefined) formData.append('phoneNumber', payload.phoneNumber);
    if (payload.location !== undefined) formData.append('location', payload.location);
    if (payload.department !== undefined) formData.append('department', payload.department);
    if (payload.bio !== undefined) formData.append('bio', payload.bio);

    if (payload.profilePhoto) {
        formData.append('profilePhoto', payload.profilePhoto);
    }

    if ([...formData.keys()].length === 0) {
        throw new Error('No profile changes to save.');
    }

    const response = await fetch(`${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.auth.session}`, {
        method: 'PUT',
        credentials: 'include',
        headers: token
            ? {
                Authorization: `Bearer ${token}`,
            }
            : undefined,
        body: formData,
    });

    const result = (await response.json()) as ProfileApiResponse;

    if (!response.ok || !result.data) {
        throw new Error(result.message || 'Failed to update profile');
    }

    return result.data;
}

interface ChangePasswordResponse {
    success: boolean;
    message?: string;
}

export async function changeUserPassword(payload: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}) {
    const response = await fetch(`${APP_CONFIG.api.baseUrl}${API_ENDPOINTS.auth.changePassword}`, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            ...(store.getState().auth.token
                ? { Authorization: `Bearer ${store.getState().auth.token}` }
                : {}),
        },
        body: JSON.stringify(payload),
    });

    const result = (await response.json()) as ChangePasswordResponse;

    if (!response.ok) {
        throw new Error(result.message || 'Failed to change password');
    }

    return result;
}
