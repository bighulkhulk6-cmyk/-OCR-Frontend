import { apiClient } from './client';
import { API_ENDPOINTS } from './endpoints';

export interface AccountConfigData {
    automatedVerification: boolean;
    ocrConfidenceThreshold: number;
    varianceToleranceLimit: number;
    multiLevelApprovalWorkflow: boolean;
    ehrSynchronizationFrequency: 'daily' | 'weekly' | 'monthly';
    emailNotifications: boolean;
    notificationFrequency: 'immediately' | 'daily' | 'weekly';
}

export async function getAccountConfig() {
    const response = await apiClient.get<AccountConfigData>(API_ENDPOINTS.accountConfig.settings);
    return response.data;
}

export async function saveAccountConfig(payload: Partial<AccountConfigData>) {
    const response = await apiClient.post<AccountConfigData>(API_ENDPOINTS.accountConfig.settings, payload);
    return response.data;
}
