import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { LoginCredentials, SignupCredentials, User } from '@/types/auth';
import { APP_CONFIG } from '@/constants/config';
import { normalizeUser, syncAuthCookies, type BackendAuthUser } from '@/lib/auth/session';

interface AuthState {
    user: User | null;
    token: string | null;
    firebaseToken: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    isInitialized: boolean;
    error: string | null;
}

interface LoginResponse {
    success: boolean;
    message?: string;
    error?: string;
    data?: {
        user?: BackendAuthUser;
        accessToken?: string;
        firebaseToken?: string;
    };
}

interface RegisterResponse {
    success: boolean;
    message?: string;
    error?: string;
}

interface RefreshResponse {
    success: boolean;
    message?: string;
    error?: string;
    data?: {
        user?: BackendAuthUser;
        accessToken?: string;
    };
}

const initialState: AuthState = {
    user: null,
    token: null,
    firebaseToken: null,
    isAuthenticated: false,
    isLoading: false,
    isInitialized: false,
    error: null,
};

async function getProfileSnapshot(accessToken: string): Promise<BackendAuthUser | null> {
    try {
        const response = await fetch(`${APP_CONFIG.api.baseUrl}/auth/profile`, {
            method: 'GET',
            credentials: 'include',
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });

        if (!response.ok) return null;

        const payload = (await response.json()) as {
            data?: {
                _id?: string;
                fullName?: string;
                firstName?: string;
                lastName?: string;
                email?: string;
                role?: string;
                profilePic?: string | null;
                phoneNumber?: string;
                location?: string;
                department?: string;
                bio?: string;
            };
        };

        return payload.data || null;
    } catch {
        return null;
    }
}

async function parseJsonSafe<T>(response: Response): Promise<T | null> {
    try {
        return (await response.json()) as T;
    } catch {
        return null;
    }
}

function getErrorMessage(
    payload: { message?: string; error?: string } | null,
    fallback: string
): string {
    return payload?.message || payload?.error || fallback;
}

export const loginUser = createAsyncThunk(
    'auth/loginUser',
    async (credentials: LoginCredentials, { rejectWithValue }) => {
        const response = await fetch(`${APP_CONFIG.api.baseUrl}/auth/login`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(credentials),
        });

        const payload = await parseJsonSafe<LoginResponse>(response);

        if (!response.ok || !payload?.data?.user || !payload.data.accessToken) {
            return rejectWithValue(getErrorMessage(payload, 'Login failed'));
        }

        const profileSnapshot = await getProfileSnapshot(payload.data.accessToken);
        const user = normalizeUser({
            ...payload.data.user,
            ...profileSnapshot,
        });
        syncAuthCookies({ isAuthenticated: true, role: user.role });

        return {
            user,
            token: payload.data.accessToken,
            firebaseToken: payload.data.firebaseToken || null,
        };
    }
);

export const signupUser = createAsyncThunk(
    'auth/signupUser',
    async (credentials: SignupCredentials, { dispatch, rejectWithValue }) => {
        const response = await fetch(`${APP_CONFIG.api.baseUrl}/auth/register`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                fullName: credentials.name,
                email: credentials.email,
                password: credentials.password,
                confirmPassword: credentials.confirmPassword,
                role: credentials.role,
                acceptTerms: true,
            }),
        });

        const payload = await parseJsonSafe<RegisterResponse>(response);

        if (!response.ok) {
            return rejectWithValue(getErrorMessage(payload, 'Signup failed'));
        }

        return dispatch(
            loginUser({
                email: credentials.email,
                password: credentials.password,
            })
        ).unwrap();
    }
);

export const bootstrapAuth = createAsyncThunk(
    'auth/bootstrapAuth',
    async (_, { rejectWithValue }) => {
        const response = await fetch(`${APP_CONFIG.api.baseUrl}/auth/refresh-token`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        const payload = await parseJsonSafe<RefreshResponse>(response);

        if (!response.ok || !payload?.data?.user || !payload.data.accessToken) {
            return rejectWithValue(getErrorMessage(payload, 'Session not found'));
        }

        const profileSnapshot = await getProfileSnapshot(payload.data.accessToken);
        const user = normalizeUser({
            ...payload.data.user,
            ...profileSnapshot,
        });
        syncAuthCookies({ isAuthenticated: true, role: user.role });

        return {
            user,
            token: payload.data.accessToken,
            firebaseToken: null,
        };
    }
);

export const logoutUser = createAsyncThunk('auth/logoutUser', async (_, { getState }) => {
    try {
        const state = getState() as { auth: { token: string | null } };
        await fetch(`${APP_CONFIG.api.baseUrl}/auth/logout`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                ...(state.auth.token ? { Authorization: `Bearer ${state.auth.token}` } : {}),
            },
        });
    } finally {
        syncAuthCookies({ isAuthenticated: false, role: null });
    }
});

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setSession(
            state,
            action: PayloadAction<{
                user: User;
                token: string;
                firebaseToken?: string | null;
            }>
        ) {
            state.user = action.payload.user;
            state.token = action.payload.token;
            state.firebaseToken = action.payload.firebaseToken || null;
            state.isAuthenticated = true;
            state.isInitialized = true;
            state.error = null;
            syncAuthCookies({
                isAuthenticated: true,
                role: action.payload.user.role,
            });
        },
        clearError(state) {
            state.error = null;
        },
        setError(state, action: PayloadAction<string | null>) {
            state.error = action.payload;
        },
        setLoading(state, action: PayloadAction<boolean>) {
            state.isLoading = action.payload;
        },
        setUser(state, action: PayloadAction<User | null>) {
            state.user = action.payload;
            state.isAuthenticated = Boolean(action.payload && state.token);
            syncAuthCookies({
                isAuthenticated: state.isAuthenticated,
                role: action.payload?.role || null,
            });
        },
        updateUser(state, action: PayloadAction<Partial<User>>) {
            if (!state.user) return;
            state.user = {
                ...state.user,
                ...action.payload,
            };
        },
        clearAuthState(state) {
            state.user = null;
            state.token = null;
            state.firebaseToken = null;
            state.isAuthenticated = false;
            state.error = null;
            state.isLoading = false;
            state.isInitialized = true;
            syncAuthCookies({ isAuthenticated: false, role: null });
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(loginUser.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.isLoading = false;
                state.user = action.payload.user;
                state.token = action.payload.token;
                state.firebaseToken = action.payload.firebaseToken;
                state.isAuthenticated = true;
                state.isInitialized = true;
                state.error = null;
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.isLoading = false;
                state.error = String(action.payload || action.error.message || 'Login failed');
            })
            .addCase(signupUser.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(signupUser.fulfilled, (state, action) => {
                state.isLoading = false;
                state.user = action.payload.user;
                state.token = action.payload.token;
                state.firebaseToken = action.payload.firebaseToken;
                state.isAuthenticated = true;
                state.isInitialized = true;
                state.error = null;
            })
            .addCase(signupUser.rejected, (state, action) => {
                state.isLoading = false;
                state.error = String(action.payload || action.error.message || 'Signup failed');
            })
            .addCase(bootstrapAuth.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(bootstrapAuth.fulfilled, (state, action) => {
                state.isLoading = false;
                state.user = action.payload.user;
                state.token = action.payload.token;
                state.firebaseToken = action.payload.firebaseToken;
                state.isAuthenticated = true;
                state.isInitialized = true;
                state.error = null;
            })
            .addCase(bootstrapAuth.rejected, (state) => {
                state.isLoading = false;
                state.user = null;
                state.token = null;
                state.firebaseToken = null;
                state.isAuthenticated = false;
                state.isInitialized = true;
                state.error = null;
                syncAuthCookies({ isAuthenticated: false, role: null });
            })
            .addCase(logoutUser.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(logoutUser.fulfilled, (state) => {
                state.user = null;
                state.token = null;
                state.firebaseToken = null;
                state.isAuthenticated = false;
                state.isLoading = false;
                state.error = null;
                state.isInitialized = true;
            })
            .addCase(logoutUser.rejected, (state) => {
                state.user = null;
                state.token = null;
                state.firebaseToken = null;
                state.isAuthenticated = false;
                state.isLoading = false;
                state.error = null;
                state.isInitialized = true;
            });
    },
});

export const {
    clearAuthState,
    clearError,
    setError,
    setLoading,
    setSession,
    setUser,
    updateUser,
} = authSlice.actions;

export const authReducer = authSlice.reducer;
