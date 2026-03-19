'use client';

import { useAppDispatch, useAppSelector } from './hooks';
import {
    clearError,
    loginUser,
    logoutUser,
    setError,
    setLoading,
    setSession,
    setUser,
    signupUser,
    updateUser,
} from './auth-slice';
import type { LoginCredentials, SignupCredentials, User } from '@/types/auth';

export function useAuthStore() {
    const dispatch = useAppDispatch();
    const auth = useAppSelector((state) => state.auth);

    return {
        user: auth.user,
        token: auth.token,
        isAuthenticated: auth.isAuthenticated,
        isLoading: auth.isLoading,
        error: auth.error,
        login: (credentials: LoginCredentials) => dispatch(loginUser(credentials)).unwrap(),
        signup: (credentials: SignupCredentials) => dispatch(signupUser(credentials)).unwrap(),
        logout: () => dispatch(logoutUser()).unwrap(),
        setSession: (payload: { user: User; token: string; firebaseToken?: string | null }) =>
            dispatch(setSession(payload)),
        setUser: (user: User | null) => dispatch(setUser(user)),
        updateUser: (user: Partial<User>) => dispatch(updateUser(user)),
        setLoading: (loading: boolean) => dispatch(setLoading(loading)),
        setError: (error: string | null) => dispatch(setError(error)),
        clearError: () => dispatch(clearError()),
    };
}
