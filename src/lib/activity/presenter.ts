type ActivityInput = {
    category?: string;
    title?: string;
    description?: string;
    actorName?: string;
};

type ActivityOutput = {
    title: string;
    description: string;
};

export type ActivityCategory = 'Approvals' | 'Vendors' | 'Financial Docs' | 'Settings' | 'Profile' | 'Auth' | 'Reconciliation';

type RouteRule = {
    method?: string;
    pattern: RegExp;
    title: string;
    description: (actorName: string) => string;
};

const ROUTE_RULES: RouteRule[] = [
    {
        method: 'POST',
        pattern: /^\/api\/auth\/login$/,
        title: 'User signed in',
        description: (actorName) => `${actorName} signed in.`,
    },
    {
        method: 'POST',
        pattern: /^\/api\/auth\/logout$/,
        title: 'User signed out',
        description: (actorName) => `${actorName} signed out.`,
    },
    {
        method: 'GET',
        pattern: /^\/api\/auth\/profile$/,
        title: 'Profile viewed',
        description: (actorName) => `${actorName} viewed a profile.`,
    },
    {
        method: 'PUT',
        pattern: /^\/api\/auth\/profile$/,
        title: 'Profile updated',
        description: (actorName) => `${actorName} updated a profile.`,
    },
    {
        method: 'POST',
        pattern: /^\/api\/auth\/change-password$/,
        title: 'Password changed',
        description: (actorName) => `${actorName} changed a password.`,
    },
    {
        method: 'POST',
        pattern: /^\/api\/account-config$/,
        title: 'System settings updated',
        description: (actorName) => `${actorName} updated system settings.`,
    },
    {
        method: 'POST',
        pattern: /^\/api\/vendors$/,
        title: 'Vendor created',
        description: (actorName) => `${actorName} created a vendor record.`,
    },
    {
        method: 'PUT',
        pattern: /^\/api\/vendors\/[^/]+$/,
        title: 'Vendor updated',
        description: (actorName) => `${actorName} updated a vendor record.`,
    },
    {
        method: 'DELETE',
        pattern: /^\/api\/vendors\/[^/]+$/,
        title: 'Vendor deleted',
        description: (actorName) => `${actorName} deleted a vendor record.`,
    },
    {
        method: 'POST',
        pattern: /^\/api\/vendors\/[^/]+\/products$/,
        title: 'Vendor product created',
        description: (actorName) => `${actorName} added a vendor product.`,
    },
    {
        method: 'PUT',
        pattern: /^\/api\/vendors\/[^/]+\/products\/[^/]+$/,
        title: 'Vendor product updated',
        description: (actorName) => `${actorName} updated a vendor product.`,
    },
    {
        method: 'DELETE',
        pattern: /^\/api\/vendors\/[^/]+\/products\/[^/]+$/,
        title: 'Vendor product deleted',
        description: (actorName) => `${actorName} deleted a vendor product.`,
    },
    {
        method: 'GET',
        pattern: /^\/api\/vendors\/[^/]+\/documents$/,
        title: 'Vendor documents viewed',
        description: (actorName) => `${actorName} viewed vendor documents.`,
    },
    {
        method: 'POST',
        pattern: /^\/api\/financial-documents$/,
        title: 'Financial document created',
        description: (actorName) => `${actorName} created a financial document.`,
    },
    {
        method: 'PUT',
        pattern: /^\/api\/financial-documents\/[^/]+$/,
        title: 'Financial document updated',
        description: (actorName) => `${actorName} updated a financial document.`,
    },
    {
        method: 'PATCH',
        pattern: /^\/api\/approvals\/[^/]+\/approve$/,
        title: 'Approval approved',
        description: (actorName) => `${actorName} approved a pending request.`,
    },
    {
        method: 'PATCH',
        pattern: /^\/api\/approvals\/[^/]+\/reject$/,
        title: 'Approval rejected',
        description: (actorName) => `${actorName} rejected a pending request.`,
    },
    {
        method: 'POST',
        pattern: /^\/api\/reconciliation\/process$/,
        title: 'Reconciliation processed',
        description: (actorName) => `${actorName} processed a reconciliation document.`,
    },
    {
        method: 'POST',
        pattern: /^\/api\/reconciliation\/[^/]+\/confirm-match$/,
        title: 'Reconciliation match confirmed',
        description: (actorName) => `${actorName} confirmed a reconciliation match.`,
    },
    {
        method: 'POST',
        pattern: /^\/api\/reconciliation\/[^/]+\/flag-discrepancy$/,
        title: 'Reconciliation discrepancy flagged',
        description: (actorName) => `${actorName} flagged a reconciliation discrepancy.`,
    },
    {
        method: 'GET',
        pattern: /^\/api\/reconciliation\/export$/,
        title: 'Reconciliation exported',
        description: (actorName) => `${actorName} exported reconciliation records.`,
    },
    {
        method: 'PATCH',
        pattern: /^\/api\/notifications\/[^/]+\/read$/,
        title: 'Notification marked as read',
        description: (actorName) => `${actorName} marked a notification as read.`,
    },
    {
        method: 'PATCH',
        pattern: /^\/api\/notifications\/read-all$/,
        title: 'Notifications marked as read',
        description: (actorName) => `${actorName} marked all notifications as read.`,
    },
];

function prettifyTitle(title?: string) {
    if (!title) return '--';

    return title
        .replace(/\b[0-9a-f]{24}\b/gi, 'record')
        .replace(/\s+/g, ' ')
        .replace(/^\w/, (char) => char.toUpperCase())
        .trim();
}

function cleanDescription(description?: string) {
    if (!description) return '--';

    return description
        .replace(/\b(GET|POST|PUT|PATCH|DELETE)\s+\/api\/[^\s.]+\.?/gi, '')
        .replace(/\s+/g, ' ')
        .replace(/\s+\./g, '.')
        .trim() || '--';
}

function matchRouteDescription(description?: string) {
    if (!description) return null;

    const routeMatch = description.match(/called\s+(GET|POST|PUT|PATCH|DELETE)\s+(\/api\/[^\s.]+)/i);
    if (!routeMatch) return null;

    return {
        method: routeMatch[1].toUpperCase(),
        route: routeMatch[2],
    };
}

export function presentActivityText({ title, description, actorName }: ActivityInput): ActivityOutput {
    const safeActorName = actorName || 'A user';
    const matchedRoute = matchRouteDescription(description);

    if (matchedRoute) {
        const rule = ROUTE_RULES.find((item) => item.method === matchedRoute.method && item.pattern.test(matchedRoute.route));
        if (rule) {
            return {
                title: rule.title,
                description: rule.description(safeActorName),
            };
        }
    }

    return {
        title: prettifyTitle(title),
        description: cleanDescription(description),
    };
}

export function inferActivityCategory({ category, title, description }: Pick<ActivityInput, 'category' | 'title' | 'description'>): ActivityCategory {
    const matchedRoute = matchRouteDescription(description);
    const normalizedTitle = `${title || ''} ${description || ''}`.toLowerCase();

    if (matchedRoute?.route.startsWith('/api/reconciliation/')) {
        return 'Reconciliation';
    }
    if (matchedRoute?.route.startsWith('/api/approvals/')) {
        return 'Approvals';
    }
    if (matchedRoute?.route.startsWith('/api/vendors/')) {
        return 'Vendors';
    }
    if (matchedRoute?.route.startsWith('/api/financial-documents')) {
        return 'Financial Docs';
    }
    if (matchedRoute?.route.startsWith('/api/auth/')) {
        return matchedRoute.route === '/api/auth/profile' || matchedRoute.route === '/api/auth/change-password' ? 'Profile' : 'Auth';
    }
    if (matchedRoute?.route.startsWith('/api/account-config')) {
        return 'Settings';
    }

    if (normalizedTitle.includes('reconciliation')) return 'Reconciliation';
    if (normalizedTitle.includes('approval')) return 'Approvals';
    if (normalizedTitle.includes('vendor')) return 'Vendors';
    if (normalizedTitle.includes('financial')) return 'Financial Docs';
    if (normalizedTitle.includes('profile') || normalizedTitle.includes('password')) return 'Profile';
    if (normalizedTitle.includes('login') || normalizedTitle.includes('logout') || normalizedTitle.includes('signed in') || normalizedTitle.includes('signed out')) return 'Auth';

    if (category === 'Approvals' || category === 'Vendors' || category === 'Financial Docs' || category === 'Settings' || category === 'Profile' || category === 'Auth' || category === 'Reconciliation') {
        return category;
    }

    return 'Settings';
}
