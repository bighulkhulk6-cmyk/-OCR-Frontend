import Cookies from 'js-cookie';
import { APP_CONFIG } from '@/constants/config';
import { UserRole, type User } from '@/types/auth';

type BackendRole = 'Super Admin' | 'Admin' | 'User';

export interface BackendAuthUser {
    _id?: string;
    id?: string;
    fullName?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    role?: BackendRole | string;
    profilePhoto?: string | null;
    profilePic?: string | null;
    avatar?: string;
    phoneNumber?: string;
    location?: string;
    department?: string;
    bio?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface AuthCookiesPayload {
    isAuthenticated: boolean;
    role?: UserRole | null;
}

export function mapBackendRole(role?: string | null): UserRole {
    switch ((role || '').trim().toLowerCase()) {
        case 'super admin':
        case 'super_admin':
        case 'superadmin':
            return UserRole.SUPER_ADMIN;
        case 'admin':
            return UserRole.ADMIN;
        default:
            return UserRole.USER;
    }
}

export function normalizeUser(user: BackendAuthUser): User {
    const fullName =
        user.fullName ||
        [user.firstName, user.lastName].filter(Boolean).join(' ').trim() ||
        'Unknown User';

    return {
        id: user._id || user.id || '',
        email: user.email || '',
        name: fullName,
        role: mapBackendRole(user.role),
        avatar: user.profilePic || user.profilePhoto || user.avatar || undefined,
        phoneNumber: user.phoneNumber || undefined,
        location: user.location || undefined,
        department: user.department || undefined,
        bio: user.bio || undefined,
        createdAt: user.createdAt || '',
        updatedAt: user.updatedAt || '',
    };
}

export function syncAuthCookies({ isAuthenticated, role }: AuthCookiesPayload) {
    if (!isAuthenticated || !role) {
        Cookies.remove('auth-token');
        Cookies.remove('user-role');
        Cookies.remove('is-authenticated');
        return;
    }

    Cookies.set('user-role', role, { expires: APP_CONFIG.auth.tokenExpiry });
    Cookies.set('is-authenticated', 'true', { expires: APP_CONFIG.auth.tokenExpiry });
}
