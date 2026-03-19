import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // 1. Get auth state from cookies
    const isAuthenticated = request.cookies.get('is-authenticated')?.value === 'true';
    const userRole = request.cookies.get('user-role')?.value;

    // 2. Define public and auth routes
    const isAuthRoute =
        pathname.startsWith('/login') ||
        pathname.startsWith('/signup') ||
        pathname.startsWith('/forgot-password') ||
        pathname.startsWith('/select-role');
    const isPublicRoute = pathname === '/' || isAuthRoute;

    // 3. Allow static assets, API routes, and public files (images, etc.)
    if (
        pathname.startsWith('/_next') ||
        pathname.startsWith('/api') ||
        pathname.startsWith('/favicon') ||
        pathname.includes('.')
    ) {
        return NextResponse.next();
    }

    // 4. Handle Unauthorized Access
    if (!isAuthenticated && !isPublicRoute) {
        // Redirect to login if trying to access dashboard while not authenticated
        return NextResponse.redirect(new URL('/login', request.url));
    }

    // 5. Handle Authenticated Users on Public/Auth Routes
    if (isAuthenticated && isAuthRoute) {
        // Redirect to their respective dashboard if they try to access login/signup while already logged in
        if (userRole === 'super_admin') return NextResponse.redirect(new URL('/super-admin/analytics', request.url));
        if (userRole === 'admin') return NextResponse.redirect(new URL('/admin/analytics', request.url));
        if (userRole === 'user') return NextResponse.redirect(new URL('/user/analytics', request.url));
    }

    // 6. Enforce Strict Role-Based Access Control (RBAC)
    if (isAuthenticated && userRole) {
        const isSuperAdminPath = pathname.startsWith('/super-admin');
        const isAdminPath = pathname.startsWith('/admin');
        const isUserPath = pathname.startsWith('/user');

        // Prevent cross-role access
        if (userRole === 'super_admin' && (isAdminPath || isUserPath)) {
            return NextResponse.redirect(new URL('/super-admin/analytics', request.url));
        }

        if (userRole === 'admin' && (isSuperAdminPath || isUserPath)) {
            return NextResponse.redirect(new URL('/admin/analytics', request.url));
        }

        if (userRole === 'user' && (isSuperAdminPath || isAdminPath)) {
            return NextResponse.redirect(new URL('/user/analytics', request.url));
        }

        // Redirect base dashboard paths to their analytics/home page
        if (pathname === '/super-admin') return NextResponse.redirect(new URL('/super-admin/analytics', request.url));
        if (pathname === '/admin') return NextResponse.redirect(new URL('/admin/analytics', request.url));
        if (pathname === '/user') return NextResponse.redirect(new URL('/user/analytics', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public assets with extensions
         */
        '/((?!_next/static|_next/image|favicon.ico|.*\\..*$).*)',
    ],
};
