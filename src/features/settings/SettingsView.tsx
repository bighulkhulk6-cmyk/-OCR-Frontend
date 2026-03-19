'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { useDashboard } from '@/Context/dashboard-context';
import { getAccountConfig, saveAccountConfig } from '@/lib/api';
import { useToast } from '@/providers/ToastProvider';

// ─── Role type ────────────────────────────────────────────────────────────────

export type SettingsRole = 'super_admin' | 'admin' | 'user';

// ─── Toggle Switch ────────────────────────────────────────────────────────────

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={value}
            onClick={() => onChange(!value)}
            style={{
                width: '48px',
                height: '26px',
                borderRadius: '999px',
                border: 'none',
                cursor: 'pointer',
                padding: '3px',
                display: 'flex',
                alignItems: 'center',
                backgroundColor: value ? '#4db6b6' : '#d1d5db',
                justifyContent: value ? 'flex-end' : 'flex-start',
                transition: 'background-color 0.2s ease',
                flexShrink: 0,
            }}
        >
            <span style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                backgroundColor: '#fff',
                boxShadow: '0 1px 3px rgba(0,0,0,0.20)',
                display: 'block',
                transition: 'all 0.2s ease',
            }} />
        </button>
    );
}

// ─── Select Dropdown ──────────────────────────────────────────────────────────

function SelectDropdown({ value, options, onChange }: {
    value: string;
    options: string[];
    onChange: (v: string) => void;
}) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    return (
        <div ref={ref} style={{ position: 'relative', flexShrink: 0 }}>
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                    backgroundColor: '#fff',
                    fontSize: '13.5px',
                    fontWeight: 500,
                    color: '#374151',
                    cursor: 'pointer',
                    minWidth: '110px',
                    justifyContent: 'space-between',
                    transition: 'border-color 0.15s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#4db6b6')}
                onMouseLeave={(e) => { if (!open) e.currentTarget.style.borderColor = '#e5e7eb'; }}
            >
                {value}
                <ChevronDown
                    size={14}
                    color="#6b7280"
                    style={{ transition: 'transform 0.2s', transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
                />
            </button>

            {open && (
                <div style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    right: 0,
                    zIndex: 50,
                    minWidth: '130px',
                    backgroundColor: '#fff',
                    borderRadius: '10px',
                    border: '1px solid #e5e7eb',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.10)',
                    overflow: 'hidden',
                }}>
                    {options.map((opt) => (
                        <button
                            key={opt}
                            type="button"
                            onClick={() => { onChange(opt); setOpen(false); }}
                            style={{
                                width: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '8px',
                                padding: '9px 14px',
                                border: 'none',
                                backgroundColor: opt === value ? '#f0fbfb' : '#fff',
                                fontSize: '13.5px',
                                fontWeight: opt === value ? 600 : 400,
                                color: opt === value ? '#4db6b6' : '#374151',
                                cursor: 'pointer',
                                textAlign: 'left',
                                transition: 'background-color 0.12s',
                            }}
                            onMouseEnter={(e) => { if (opt !== value) e.currentTarget.style.backgroundColor = '#f9fafb'; }}
                            onMouseLeave={(e) => { if (opt !== value) e.currentTarget.style.backgroundColor = '#fff'; }}
                        >
                            {opt}
                            {opt === value && <Check size={13} color="#4db6b6" />}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

// ─── Setting Row ──────────────────────────────────────────────────────────────

function SettingRow({
    title,
    description,
    control,
    noBorder = false,
}: {
    title: string;
    description: string;
    control: React.ReactNode;
    noBorder?: boolean;
}) {
    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '24px',
            padding: '22px 0',
            borderBottom: noBorder ? 'none' : '1px solid #f3f4f6',
        }}>
            <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: '14.5px', fontWeight: 600, color: '#111827', margin: 0 }}>{title}</p>
                <p style={{ fontSize: '13px', color: '#6b7280', margin: '4px 0 0 0', lineHeight: 1.5 }}>{description}</p>
            </div>
            {control}
        </div>
    );
}

// ─── Section Card ─────────────────────────────────────────────────────────────

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div style={{
            backgroundColor: '#fff',
            border: '1px solid #e5e7eb',
            borderRadius: '12px',
            padding: '0 24px',
        }}>
            <h2 style={{
                fontSize: '16px',
                fontWeight: 700,
                color: '#111827',
                margin: 0,
                padding: '22px 0 0 0',
                borderBottom: '1px solid #f3f4f6',
                paddingBottom: '14px',
            }}>
                {title}
            </h2>
            {children}
        </div>
    );
}

// ─── Save Toast ───────────────────────────────────────────────────────────────

function SaveToast({ visible, type = 'save' }: { visible: boolean; type?: 'save' | 'reset' }) {
    const isReset = type === 'reset';
    return (
        <div style={{
            position: 'fixed',
            bottom: '28px',
            right: '28px',
            zIndex: 200,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 18px',
            borderRadius: '10px',
            backgroundColor: isReset ? '#fff1f1' : '#e6f7f2',
            border: `1px solid ${isReset ? '#fca5a5' : '#b3ead8'}`,
            boxShadow: '0 8px 24px rgba(0,0,0,0.10)',
            fontSize: '13.5px',
            fontWeight: 500,
            color: isReset ? '#dc2626' : '#0d9e6e',
            transition: 'opacity 0.3s ease, transform 0.3s ease',
            opacity: visible ? 1 : 0,
            transform: visible ? 'translateY(0)' : 'translateY(12px)',
            pointerEvents: 'none',
        }}>
            {isReset ? '' : <Check size={16} color="#0d9e6e" />}
            {isReset ? 'System reset — all data cleared' : 'Settings saved successfully'}
        </div>
    );
}

// ─── Reset Confirm Modal ──────────────────────────────────────────────────────

function ResetModal({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
    return (
        <div
            onClick={(e) => e.target === e.currentTarget && onCancel()}
            style={{
                position: 'fixed', inset: 0, zIndex: 100,
                backgroundColor: 'rgba(0,0,0,0.45)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                padding: '16px',
            }}
        >
            <div style={{
                width: '100%', maxWidth: '420px',
                backgroundColor: '#fff', borderRadius: '16px',
                padding: '28px', boxSizing: 'border-box',
                boxShadow: '0 24px 64px rgba(0,0,0,0.18)',
                animation: 'fadeInUp 0.2s ease',
            }}>
                <div style={{
                    width: '44px', height: '44px', borderRadius: '50%',
                    backgroundColor: '#fdecea',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '20px', marginBottom: '16px',
                }}>
                    ⚠️
                </div>
                <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#111827', margin: '0 0 8px 0' }}>
                    Factory System Reset
                </h2>
                <p style={{ fontSize: '13.5px', color: '#6b7280', margin: '0 0 24px 0', lineHeight: 1.5 }}>
                    This will permanently clear <strong>all</strong> transactional records, ingestion logs, and audit histories. This action <strong>cannot be undone</strong>.
                </p>
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                    <button
                        onClick={onCancel}
                        style={{
                            padding: '10px 22px', borderRadius: '8px',
                            border: '1px solid #e5e7eb', backgroundColor: '#fff',
                            fontSize: '14px', fontWeight: 500, color: '#374151',
                            cursor: 'pointer',
                        }}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        style={{
                            padding: '10px 22px', borderRadius: '8px',
                            border: 'none', backgroundColor: '#ef4444',
                            fontSize: '14px', fontWeight: 600, color: '#fff',
                            cursor: 'pointer', transition: 'background-color 0.15s',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#dc2626')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#ef4444')}
                    >
                        Yes, Reset Everything
                    </button>
                </div>
            </div>
            <style>{`
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(12px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
}

// ─── Options ──────────────────────────────────────────────────────────────────

const OCR_THRESHOLD_OPTIONS = ['80%', '85%', '90%', '95%', '98%'];
const VARIANCE_OPTIONS = ['10%', '20%', '30%', '46%', '50%', '60%'];
const SYNC_FREQ_OPTIONS = ['Daily', 'Weekly', 'Monthly'];
const NOTIF_OPTIONS = ['Immediately', 'Daily Digest', 'Weekly Summary'];

// ─── Main exported view ───────────────────────────────────────────────────────

interface SettingsViewProps {
    role: SettingsRole;
}

export default function SettingsView({ role }: SettingsViewProps) {
    const { clearAllLogs } = useDashboard();
    const { showToast } = useToast();
    // Intelligence & OCR
    const [automatedVerification, setAutomatedVerification] = useState(true);
    const [ocrThreshold, setOcrThreshold] = useState('98%');

    // Governance & Reconciliation
    const [varianceTolerance, setVarianceTolerance] = useState('46%');
    const [multiLevelApproval, setMultiLevelApproval] = useState(true);
    const [syncFrequency, setSyncFrequency] = useState('Daily');

    // User-level settings
    const [emailNotifs, setEmailNotifs] = useState(true);
    const [notifFreq, setNotifFreq] = useState('Daily Digest');

    // UI state
    const [isSaving, setIsSaving] = useState(false);
    const [showReset, setShowReset] = useState(false);

    useEffect(() => {
        let isActive = true;

        const loadSettings = async () => {
            try {
                const settings = await getAccountConfig();
                if (!isActive) return;

                setAutomatedVerification(settings.automatedVerification);
                setOcrThreshold(`${settings.ocrConfidenceThreshold}%`);
                setVarianceTolerance(`${settings.varianceToleranceLimit}%`);
                setMultiLevelApproval(settings.multiLevelApprovalWorkflow);
                setSyncFrequency(
                    settings.ehrSynchronizationFrequency === 'monthly'
                        ? 'Monthly'
                        : settings.ehrSynchronizationFrequency === 'weekly'
                            ? 'Weekly'
                            : 'Daily'
                );
                setEmailNotifs(settings.emailNotifications);
                setNotifFreq(
                    settings.notificationFrequency === 'immediately'
                        ? 'Immediately'
                        : settings.notificationFrequency === 'weekly'
                            ? 'Weekly Summary'
                            : 'Daily Digest'
                );
            } catch (error) {
                showToast(
                    error instanceof Error ? error.message : 'Failed to load settings.',
                    'error'
                );
            }
        };

        void loadSettings();

        return () => {
            isActive = false;
        };
    }, [showToast]);

    const handleSave = async () => {
        setIsSaving(true);

        try {
            await saveAccountConfig({
                automatedVerification,
                ocrConfidenceThreshold: Number(ocrThreshold.replace('%', '')),
                varianceToleranceLimit: Number(varianceTolerance.replace('%', '')),
                multiLevelApprovalWorkflow: multiLevelApproval,
                ehrSynchronizationFrequency: syncFrequency.toLowerCase() as 'daily' | 'weekly' | 'monthly',
                emailNotifications: emailNotifs,
                notificationFrequency:
                    notifFreq === 'Immediately'
                        ? 'immediately'
                        : notifFreq === 'Weekly Summary'
                            ? 'weekly'
                            : 'daily',
            });
            showToast('Settings saved successfully', 'success');
        } catch (error) {
            showToast(
                error instanceof Error ? error.message : 'Failed to save settings.',
                'error'
            );
        } finally {
            setIsSaving(false);
        }
    };

    const handleResetConfirm = async () => {
        setShowReset(false);
        setAutomatedVerification(true);
        setOcrThreshold('98%');
        setVarianceTolerance('46%');
        setMultiLevelApproval(true);
        setSyncFrequency('Daily');
        setEmailNotifs(true);
        setNotifFreq('Immediately');
        clearAllLogs();

        setIsSaving(true);
        try {
            await saveAccountConfig({
                automatedVerification: true,
                ocrConfidenceThreshold: 98,
                varianceToleranceLimit: 46,
                multiLevelApprovalWorkflow: true,
                ehrSynchronizationFrequency: 'daily',
                emailNotifications: true,
                notificationFrequency: 'immediately',
            });
            showToast('System reset defaults saved', 'success');
        } catch (error) {
            showToast(
                error instanceof Error ? error.message : 'Failed to reset settings.',
                'error'
            );
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            <SaveToast visible={false} />

            {showReset && (
                <ResetModal
                    onConfirm={handleResetConfirm}
                    onCancel={() => setShowReset(false)}
                />
            )}

            {/* ── Page Header ── */}
            <div style={{
                display: 'flex', alignItems: 'flex-start',
                justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px',
            }}>
                <div>
                    <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#111827', margin: 0 }}>
                        {role === 'super_admin' ? 'System Configuration' : 'Settings'}
                    </h1>
                    <p style={{ fontSize: '13.5px', color: '#6b7280', marginTop: '4px', marginBottom: 0 }}>
                        {role === 'super_admin'
                            ? 'Manage global governance controls and clinical intelligence thresholds.'
                            : 'Manage your account preferences and notification settings.'}
                    </p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={isSaving}
                    style={{
                        padding: '10px 22px', borderRadius: '8px',
                        border: 'none', backgroundColor: '#4db6b6',
                        fontSize: '14px', fontWeight: 600, color: '#fff',
                        cursor: isSaving ? 'not-allowed' : 'pointer', whiteSpace: 'nowrap',
                        opacity: isSaving ? 0.7 : 1,
                        transition: 'background-color 0.15s',
                    }}
                    onMouseEnter={(e) => { if (!isSaving) e.currentTarget.style.backgroundColor = '#3da5a5'; }}
                    onMouseLeave={(e) => { if (!isSaving) e.currentTarget.style.backgroundColor = '#4db6b6'; }}
                >
                    {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
            </div>

            {/* ── Intelligence & OCR — visible to all roles ── */}
            <SectionCard title="Intelligence &amp; OCR">
                <SettingRow
                    title="Automated Verification"
                    description="Bypass manual review for document extractions that exceed the defined confidence threshold."
                    control={<Toggle value={automatedVerification} onChange={setAutomatedVerification} />}
                />
                <SettingRow
                    title="OCR Confidence Threshold"
                    description="Define the minimum confidence percentage required for automated processing (Recommended: 98%)."
                    control={
                        <SelectDropdown
                            value={ocrThreshold}
                            options={OCR_THRESHOLD_OPTIONS}
                            onChange={setOcrThreshold}
                        />
                    }
                    noBorder
                />
            </SectionCard>

            {/* ── Governance & Reconciliation — visible to all roles ── */}
            <SectionCard title="Governance &amp; Reconciliation">
                <SettingRow
                    title="Variance Tolerance Limit"
                    description="Allowable percentage difference between OCR extraction and EHR records before triggering a discrepancy flag."
                    control={
                        <SelectDropdown
                            value={varianceTolerance}
                            options={VARIANCE_OPTIONS}
                            onChange={setVarianceTolerance}
                        />
                    }
                />
                <SettingRow
                    title="Multi-Level Approval Workflow"
                    description="Require secondary sign-off from Super Admins for all records exceeding $5,000 or specific clinical categories."
                    control={<Toggle value={multiLevelApproval} onChange={setMultiLevelApproval} />}
                />
                <SettingRow
                    title="EHR Synchronization Frequency"
                    description="Define the interval for automated reconciliation data fetching from clinical EHR systems."
                    control={
                        <SelectDropdown
                            value={syncFrequency}
                            options={SYNC_FREQ_OPTIONS}
                            onChange={setSyncFrequency}
                        />
                    }
                    noBorder
                />
            </SectionCard>

            {/* ── Notifications — visible to all roles ── */}
            <SectionCard title="Notifications">
                <SettingRow
                    title="Email Notifications"
                    description="Receive email alerts for reconciliation updates, approvals, and system changes."
                    control={<Toggle value={emailNotifs} onChange={setEmailNotifs} />}
                />
                <SettingRow
                    title="Notification Frequency"
                    description="Choose how often you receive bundled email digests."
                    control={
                        <SelectDropdown
                            value={notifFreq}
                            options={NOTIF_OPTIONS}
                            onChange={setNotifFreq}
                        />
                    }
                    noBorder
                />
            </SectionCard>

            {/* ── Danger Zone — super_admin only (destructive action) ── */}
            {role === 'super_admin' && (
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px',
                    flexWrap: 'wrap',
                    padding: '20px 24px',
                    borderRadius: '12px',
                    backgroundColor: '#fff9f9',
                    border: '1px solid #fca5a5',
                }}>
                    <div>
                        <p style={{ fontSize: '14.5px', fontWeight: 600, color: '#111827', margin: 0 }}>
                            Factory System Reset
                        </p>
                        <p style={{ fontSize: '13px', color: '#6b7280', margin: '4px 0 0 0' }}>
                            Permanently clear all transactional records, ingestion logs, and audit histories. This action cannot be undone.
                        </p>
                    </div>
                    <button
                        onClick={() => setShowReset(true)}
                        style={{
                            padding: '10px 22px', borderRadius: '8px',
                            border: 'none', backgroundColor: '#ef4444',
                            fontSize: '14px', fontWeight: 600, color: '#fff',
                            cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0,
                            transition: 'background-color 0.15s',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#dc2626')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#ef4444')}
                    >
                        Reset Prototype
                    </button>
                </div>
            )}
        </div>
    );
}
