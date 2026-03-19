'use client';

import { useEffect, useRef, useState } from 'react';
import {
    Camera, Eye, EyeOff,
    Shield, User, Mail, Phone, MapPin, Building2, X,
} from 'lucide-react';
import { changeUserPassword, getUserProfile, updateUserProfile } from '@/lib/api';
import { useToast } from '@/providers/ToastProvider';
import { useAuthStore } from '@/store/auth-store';

// ─── Styles ───────────────────────────────────────────────────────────────────

const inputStyle: React.CSSProperties = {
    width: '100%', boxSizing: 'border-box',
    padding: '10px 14px', borderRadius: '8px',
    border: '1px solid #e5e7eb', fontSize: '14px',
    color: '#111827', outline: 'none', fontFamily: 'inherit',
    backgroundColor: '#fff', transition: 'border-color 0.15s, box-shadow 0.15s',
};

const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: '13px', fontWeight: 600,
    color: '#374151', marginBottom: '6px',
};

const focusIn  = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.currentTarget.style.borderColor = '#4db6b6';
    e.currentTarget.style.boxShadow   = '0 0 0 3px rgba(77,182,182,0.10)';
};
const focusOut = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.currentTarget.style.borderColor = '#e5e7eb';
    e.currentTarget.style.boxShadow   = 'none';
};

// ─── Toast ────────────────────────────────────────────────────────────────────

// ─── Toggle ───────────────────────────────────────────────────────────────────

function SectionCard({ title, icon, children }: {
    title: string; icon: React.ReactNode; children: React.ReactNode;
}) {
    return (
        <div style={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '14px', overflow: 'hidden' }}>
            <div style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '18px 24px', borderBottom: '1px solid #f3f4f6',
            }}>
                <div style={{
                    width: '34px', height: '34px', borderRadius: '8px',
                    backgroundColor: '#e6f7f7',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                    {icon}
                </div>
                <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#111827', margin: 0 }}>{title}</h2>
            </div>
            <div style={{ padding: '24px' }}>{children}</div>
        </div>
    );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function MyProfilePage() {
    // ── Read auth store ──────────────────────────────────────────────────────
    const { user, updateUser } = useAuthStore() as {
        user: {
            name: string;
            email: string;
            role: string;
            avatar?: string;
            phoneNumber?: string;
            location?: string;
            department?: string;
            bio?: string;
            [key: string]: unknown;
        } | null;
        updateUser?: (data: Partial<{
            name: string;
            email: string;
            role: string;
            avatar?: string;
            phoneNumber?: string;
            location?: string;
            department?: string;
            bio?: string;
        }>) => void;
    };
    const { showToast } = useToast();

    const fileRef = useRef<HTMLInputElement>(null);
    const hasLoadedProfile = useRef(false);

    // ── Local state seeded from auth store ───────────────────────────────────
    const [avatarSrc,  setAvatarSrc]  = useState<string | null>(user?.avatar ?? null);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [avatarDrag, setAvatarDrag] = useState(false);
    const [tab, setTab]               = useState<'profile' | 'security'>('profile');
    const [isProfileSaving, setIsProfileSaving] = useState(false);

    // Split name into first / last
    const authDisplayName = user?.name?.trim() || 'Guest User';
    const nameParts = authDisplayName.split(' ');
    const initFirst = nameParts[0] ?? '';
    const initLast  = nameParts.slice(1).join(' ') ?? '';

    const [firstName,   setFirstName]   = useState(initFirst);
    const [lastName,    setLastName]     = useState(initLast);
    const [email,       setEmail]        = useState(user?.email ?? '');
    const [phone,       setPhone]        = useState(user?.phoneNumber ?? '+1 (555) 000-0000');
    const [location,    setLocation]     = useState(user?.location ?? 'New York, NY');
    const [department,  setDepartment]   = useState(user?.department ?? 'Clinical Operations');
    const [bio,         setBio]          = useState(user?.bio ?? '');

    // Security
    const [currentPw,   setCurrentPw]   = useState('');
    const [newPw,        setNewPw]       = useState('');
    const [confirmPw,    setConfirmPw]   = useState('');
    const [showPw, setShowPw] = useState({ current: false, new: false, confirm: false });
    const [pwError, setPwError] = useState('');
    const [isPasswordSaving, setIsPasswordSaving] = useState(false);
    const initialProfileRef = useRef({
        firstName: initFirst,
        lastName: initLast,
        email: user?.email ?? '',
        phoneNumber: user?.phoneNumber ?? '',
        location: user?.location ?? '',
        department: user?.department ?? '',
        bio: user?.bio ?? '',
        profilePic: user?.avatar ?? null,
    });

    // Avatar
    const handleAvatarFile = (file: File) => {
        if (!file.type.startsWith('image/')) return;
        setAvatarFile(file);
        const reader = new FileReader();
        reader.onload = (e) => setAvatarSrc(e.target?.result as string);
        reader.readAsDataURL(file);
    };

    useEffect(() => {
        if (!user?.email) return;
        if (hasLoadedProfile.current) return;
        hasLoadedProfile.current = true;

        let isActive = true;

        const loadProfile = async () => {
            try {
                const profile = await getUserProfile();
                if (!isActive) return;

                const fallbackParts = authDisplayName.split(' ');
                const resolvedFirstName = profile.firstName || fallbackParts[0] || '';
                const resolvedLastName = profile.lastName || fallbackParts.slice(1).join(' ') || '';
                const resolvedFullName =
                    profile.fullName ||
                    `${resolvedFirstName} ${resolvedLastName}`.trim() ||
                    authDisplayName;

                setFirstName(resolvedFirstName);
                setLastName(resolvedLastName);
                setEmail(profile.email || user?.email || '');
                setPhone(profile.phoneNumber || '');
                setLocation(profile.location || '');
                setDepartment(profile.department || '');
                setBio(profile.bio || '');
                setAvatarSrc(profile.profilePic || user?.avatar || null);
                setAvatarFile(null);
                initialProfileRef.current = {
                    firstName: resolvedFirstName,
                    lastName: resolvedLastName,
                    email: profile.email || user?.email || '',
                    phoneNumber: profile.phoneNumber || '',
                    location: profile.location || '',
                    department: profile.department || '',
                    bio: profile.bio || '',
                    profilePic: profile.profilePic || user?.avatar || null,
                };

                updateUser?.({
                    name: resolvedFullName,
                    email: profile.email || user?.email || '',
                    avatar: profile.profilePic || user?.avatar || undefined,
                });
            } catch (error) {
                showToast(
                    error instanceof Error ? error.message : 'Failed to load profile.',
                    'error'
                );
            }
        };

        void loadProfile();

        return () => {
            isActive = false;
        };
    }, [authDisplayName, showToast, updateUser, user?.avatar, user?.email]);

    // Initials for display
    const displayInitials = ((firstName[0] ?? '') + (lastName[0] ?? '')).toUpperCase() || 'U';
    const displayName     = `${firstName} ${lastName}`.trim() || authDisplayName;
    const displayRole     = user?.role ?? 'User';

    // Save profile
    const handleSaveProfile = async () => {
        const trimmedFirstName = firstName.trim();
        const trimmedLastName = lastName.trim();
        const trimmedEmail = email.trim();
        const trimmedPhone = phone.trim();
        const trimmedLocation = location.trim();
        const trimmedDepartment = department.trim();
        const trimmedBio = bio.trim();

        const updatePayload: Parameters<typeof updateUserProfile>[0] = {};

        if (trimmedFirstName !== initialProfileRef.current.firstName) updatePayload.firstName = trimmedFirstName;
        if (trimmedLastName !== initialProfileRef.current.lastName) updatePayload.lastName = trimmedLastName;
        if (trimmedEmail !== initialProfileRef.current.email) updatePayload.email = trimmedEmail;
        if (trimmedPhone !== initialProfileRef.current.phoneNumber) updatePayload.phoneNumber = trimmedPhone;
        if (trimmedLocation !== initialProfileRef.current.location) updatePayload.location = trimmedLocation;
        if (trimmedDepartment !== initialProfileRef.current.department) updatePayload.department = trimmedDepartment;
        if (trimmedBio !== initialProfileRef.current.bio) updatePayload.bio = trimmedBio;
        if (avatarFile) updatePayload.profilePhoto = avatarFile;

        if (Object.keys(updatePayload).length === 0) {
            showToast('No profile changes to save.', 'info');
            return;
        }

        setIsProfileSaving(true);

        try {
            const profile = await updateUserProfile(updatePayload);

            setAvatarSrc(profile.profilePic || null);
            setAvatarFile(null);
            initialProfileRef.current = {
                firstName: profile.firstName || trimmedFirstName,
                lastName: profile.lastName || trimmedLastName,
                email: profile.email || trimmedEmail,
                phoneNumber: profile.phoneNumber || trimmedPhone,
                location: profile.location || trimmedLocation,
                department: profile.department || trimmedDepartment,
                bio: profile.bio || trimmedBio,
                profilePic: profile.profilePic || null,
            };
            updateUser?.({
                name: profile.fullName || `${profile.firstName} ${profile.lastName}`.trim(),
                email: profile.email,
                avatar: profile.profilePic || undefined,
            });
            showToast('Profile updated successfully', 'success');
        } catch (error) {
            showToast(
                error instanceof Error ? error.message : 'Failed to update profile.',
                'error'
            );
        } finally {
            setIsProfileSaving(false);
        }
    };

    // Save password
    const handleSavePassword = () => {
        const savePassword = async () => {
            setPwError('');
            if (!currentPw) return setPwError('Current password is required.');
            if (newPw.length < 8) return setPwError('New password must be at least 8 characters.');
            if (newPw !== confirmPw) return setPwError('Passwords do not match.');

            setIsPasswordSaving(true);
            try {
                await changeUserPassword({
                    currentPassword: currentPw,
                    newPassword: newPw,
                    confirmPassword: confirmPw,
                });
                setCurrentPw('');
                setNewPw('');
                setConfirmPw('');
                showToast('Password updated successfully', 'success');
            } catch (error) {
                const message =
                    error instanceof Error ? error.message : 'Failed to update password.';
                setPwError(message);
                showToast(message, 'error');
            } finally {
                setIsPasswordSaving(false);
            }
        };

        void savePassword();
    };

    // Password strength
    const pwStrength = newPw.length >= 12 ? 4 : newPw.length >= 10 ? 3 : newPw.length >= 8 ? 2 : newPw.length > 0 ? 1 : 0;
    const pwStrengthColor = pwStrength >= 3 ? '#22c55e' : pwStrength === 2 ? '#f59e0b' : '#ef4444';
    const pwStrengthLabel = pwStrength >= 3 ? 'Strong password' : pwStrength === 2 ? 'Moderate — add numbers & symbols' : pwStrength === 1 ? 'Weak — too short' : '';

    const tabs = [
        { id: 'profile',  label: 'Profile',  icon: <User size={14} /> },
        { id: 'security', label: 'Security', icon: <Shield size={14} /> },
    ] as const;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>


            {/* ── Page Header ── */}
            <div>
                <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#111827', margin: 0 }}>My Profile</h1>
                <p style={{ fontSize: '13.5px', color: '#6b7280', marginTop: '4px', marginBottom: 0 }}>
                    Manage your personal information and account security.
                </p>
            </div>

            {/* ── Hero Card ── */}
            <div style={{
                backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '14px',
                padding: '24px 28px',
                display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap',
            }}>
                {/* Avatar */}
                <div style={{ position: 'relative', flexShrink: 0 }}>
                    <div
                        onClick={() => fileRef.current?.click()}
                        onDragOver={(e) => { e.preventDefault(); setAvatarDrag(true); }}
                        onDragLeave={() => setAvatarDrag(false)}
                        onDrop={(e) => { e.preventDefault(); setAvatarDrag(false); const f = e.dataTransfer.files[0]; if (f) handleAvatarFile(f); }}
                        style={{
                            width: '88px', height: '88px', borderRadius: '50%',
                            backgroundColor: '#e6f7f7',
                            border: `3px solid ${avatarDrag ? '#4db6b6' : '#b3e8e8'}`,
                            cursor: 'pointer', overflow: 'hidden',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            transition: 'border-color 0.15s',
                            backgroundImage: avatarSrc ? `url("${avatarSrc}")` : 'none',
                            backgroundSize: 'cover', backgroundPosition: 'center',
                        }}
                    >
                        {!avatarSrc && (
                            <span style={{ fontSize: '26px', fontWeight: 700, color: '#4db6b6' }}>
                                {displayInitials}
                            </span>
                        )}
                    </div>

                    {/* Camera button */}
                    <button
                        onClick={() => fileRef.current?.click()}
                        style={{
                            position: 'absolute', bottom: '2px', right: '2px',
                            width: '28px', height: '28px', borderRadius: '50%',
                            backgroundColor: '#4db6b6', border: '2px solid #fff',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                        }}
                        title="Change profile photo"
                    >
                        <Camera size={13} color="#fff" />
                    </button>

                    <input
                        ref={fileRef} type="file" accept="image/*"
                        style={{ display: 'none' }}
                        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleAvatarFile(f); }}
                    />
                </div>

                {/* Info block */}
                <div style={{ flex: 1, minWidth: '200px' }}>
                    <p style={{ fontSize: '20px', fontWeight: 700, color: '#111827', margin: '0 0 3px 0' }}>
                        {displayName || 'Guest User'}
                    </p>
                    <p style={{ fontSize: '13.5px', color: '#6b7280', margin: '0 0 10px 0' }}>
                        {email}
                    </p>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{
                            padding: '4px 12px', borderRadius: '20px',
                            backgroundColor: '#e6f7f7', border: '1px solid #b3e8e8',
                            fontSize: '12px', fontWeight: 600, color: '#4db6b6',
                            textTransform: 'capitalize',
                        }}>
                            {displayRole}
                        </span>
                        <span style={{
                            padding: '4px 12px', borderRadius: '20px',
                            backgroundColor: '#f3f4f6', border: '1px solid #e5e7eb',
                            fontSize: '12px', fontWeight: 500, color: '#6b7280',
                        }}>
                            {department}
                        </span>
                    </div>
                </div>

                {/* Remove photo */}
                {avatarSrc && (
                    <button
                        onClick={() => {
                            setAvatarSrc(null);
                            setAvatarFile(null);
                        }}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '6px',
                            padding: '7px 14px', borderRadius: '8px',
                            border: '1px solid #fca5a5', backgroundColor: '#fef2f2',
                            fontSize: '12.5px', fontWeight: 500, color: '#ef4444',
                            cursor: 'pointer',
                        }}
                    >
                        <X size={13} /> Remove Photo
                    </button>
                )}
            </div>

            {/* ── Tabs ── */}
            <div style={{
                display: 'flex', gap: '4px',
                backgroundColor: '#f3f4f6', borderRadius: '10px',
                padding: '4px', width: 'fit-content',
            }}>
                {tabs.map((t) => (
                    <button
                        key={t.id}
                        onClick={() => setTab(t.id)}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '6px',
                            padding: '8px 20px', borderRadius: '7px', border: 'none',
                            backgroundColor: tab === t.id ? '#fff' : 'transparent',
                            fontSize: '13.5px', fontWeight: tab === t.id ? 600 : 400,
                            color: tab === t.id ? '#4db6b6' : '#6b7280',
                            cursor: 'pointer',
                            boxShadow: tab === t.id ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                            transition: 'all 0.15s',
                        }}
                    >
                        {t.icon} {t.label}
                    </button>
                ))}
            </div>

            {/* ══ PROFILE TAB ══ */}
            {tab === 'profile' && (
                <SectionCard title="Personal Information" icon={<User size={16} color="#4db6b6" />}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '18px', marginBottom: '18px' }}>

                        {/* First Name */}
                        <div>
                            <label style={labelStyle}>First Name</label>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', display: 'flex' }}><User size={15} /></div>
                                <input value={firstName} onChange={(e) => setFirstName(e.target.value)} style={{ ...inputStyle, paddingLeft: '38px' }} onFocus={focusIn} onBlur={focusOut} />
                            </div>
                        </div>

                        {/* Last Name */}
                        <div>
                            <label style={labelStyle}>Last Name</label>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', display: 'flex' }}><User size={15} /></div>
                                <input value={lastName} onChange={(e) => setLastName(e.target.value)} style={{ ...inputStyle, paddingLeft: '38px' }} onFocus={focusIn} onBlur={focusOut} />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label style={labelStyle}>Email Address</label>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', display: 'flex' }}><Mail size={15} /></div>
                                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ ...inputStyle, paddingLeft: '38px' }} onFocus={focusIn} onBlur={focusOut} />
                            </div>
                        </div>

                        {/* Phone */}
                        <div>
                            <label style={labelStyle}>Phone Number</label>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', display: 'flex' }}><Phone size={15} /></div>
                                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} style={{ ...inputStyle, paddingLeft: '38px' }} onFocus={focusIn} onBlur={focusOut} />
                            </div>
                        </div>

                        {/* Location */}
                        <div>
                            <label style={labelStyle}>Location</label>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', display: 'flex' }}><MapPin size={15} /></div>
                                <input value={location} onChange={(e) => setLocation(e.target.value)} style={{ ...inputStyle, paddingLeft: '38px' }} onFocus={focusIn} onBlur={focusOut} />
                            </div>
                        </div>

                        {/* Department */}
                        <div>
                            <label style={labelStyle}>Department</label>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', display: 'flex' }}><Building2 size={15} /></div>
                                <input value={department} onChange={(e) => setDepartment(e.target.value)} style={{ ...inputStyle, paddingLeft: '38px' }} onFocus={focusIn} onBlur={focusOut} />
                            </div>
                        </div>
                    </div>

                    {/* Bio */}
                    <div style={{ marginBottom: '24px' }}>
                        <label style={labelStyle}>Bio</label>
                        <textarea
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            rows={3}
                            placeholder="Write a short bio about yourself..."
                            style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.55 }}
                            onFocus={focusIn} onBlur={focusOut}
                        />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button
                            onClick={handleSaveProfile}
                            disabled={isProfileSaving}
                            style={{
                                padding: '10px 26px', borderRadius: '8px',
                                border: 'none', backgroundColor: '#4db6b6',
                                fontSize: '14px', fontWeight: 600, color: '#fff',
                                cursor: isProfileSaving ? 'not-allowed' : 'pointer',
                                opacity: isProfileSaving ? 0.7 : 1,
                                transition: 'background-color 0.15s',
                            }}
                            onMouseEnter={(e) => { if (!isProfileSaving) e.currentTarget.style.backgroundColor = '#3da5a5'; }}
                            onMouseLeave={(e) => { if (!isProfileSaving) e.currentTarget.style.backgroundColor = '#4db6b6'; }}
                        >
                            {isProfileSaving ? 'Saving...' : 'Save Profile'}
                        </button>
                    </div>
                </SectionCard>
            )}

            {/* ══ SECURITY TAB ══ */}
            {tab === 'security' && (
                <SectionCard title="Password & Security" icon={<Shield size={16} color="#4db6b6" />}>
                    <div style={{ maxWidth: '480px', display: 'flex', flexDirection: 'column', gap: '18px' }}>

                        {/* Current password */}
                        <div>
                            <label style={labelStyle}>Current Password</label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type={showPw.current ? 'text' : 'password'}
                                    placeholder="Enter current password"
                                    value={currentPw}
                                    onChange={(e) => setCurrentPw(e.target.value)}
                                    style={{ ...inputStyle, paddingRight: '44px' }}
                                    onFocus={focusIn} onBlur={focusOut}
                                />
                                <button type="button" onClick={() => setShowPw((p) => ({ ...p, current: !p.current }))} style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: '44px', border: 'none', background: 'none', cursor: 'pointer', color: '#9ca3af', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {showPw.current ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        {/* New password */}
                        <div>
                            <label style={labelStyle}>New Password</label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type={showPw.new ? 'text' : 'password'}
                                    placeholder="Min. 8 characters"
                                    value={newPw}
                                    onChange={(e) => setNewPw(e.target.value)}
                                    style={{ ...inputStyle, paddingRight: '44px' }}
                                    onFocus={focusIn} onBlur={focusOut}
                                />
                                <button type="button" onClick={() => setShowPw((p) => ({ ...p, new: !p.new }))} style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: '44px', border: 'none', background: 'none', cursor: 'pointer', color: '#9ca3af', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {showPw.new ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                            {/* Strength meter */}
                            {newPw.length > 0 && (
                                <div style={{ marginTop: '8px' }}>
                                    <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                                        {[1, 2, 3, 4].map((i) => (
                                            <div key={i} style={{ flex: 1, height: '4px', borderRadius: '99px', backgroundColor: i <= pwStrength ? pwStrengthColor : '#e5e7eb', transition: 'background-color 0.2s' }} />
                                        ))}
                                    </div>
                                    <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>{pwStrengthLabel}</p>
                                </div>
                            )}
                        </div>

                        {/* Confirm password */}
                        <div>
                            <label style={labelStyle}>Confirm New Password</label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type={showPw.confirm ? 'text' : 'password'}
                                    placeholder="Re-enter new password"
                                    value={confirmPw}
                                    onChange={(e) => setConfirmPw(e.target.value)}
                                    style={{ ...inputStyle, paddingRight: '44px', borderColor: confirmPw && confirmPw !== newPw ? '#fca5a5' : '#e5e7eb' }}
                                    onFocus={focusIn}
                                    onBlur={(e) => { e.currentTarget.style.borderColor = confirmPw && confirmPw !== newPw ? '#fca5a5' : '#e5e7eb'; e.currentTarget.style.boxShadow = 'none'; }}
                                />
                                <button type="button" onClick={() => setShowPw((p) => ({ ...p, confirm: !p.confirm }))} style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: '44px', border: 'none', background: 'none', cursor: 'pointer', color: '#9ca3af', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {showPw.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        {/* Error */}
                        {pwError && (
                            <p style={{ fontSize: '13px', color: '#ef4444', margin: 0, padding: '10px 14px', backgroundColor: '#fef2f2', borderRadius: '8px', border: '1px solid #fca5a5' }}>
                                {pwError}
                            </p>
                        )}

                        <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '4px' }}>
                            <button
                                onClick={handleSavePassword}
                                disabled={isPasswordSaving}
                                style={{
                                    padding: '10px 26px', borderRadius: '8px',
                                    border: 'none', backgroundColor: '#4db6b6',
                                    fontSize: '14px', fontWeight: 600, color: '#fff',
                                    cursor: isPasswordSaving ? 'not-allowed' : 'pointer',
                                    opacity: isPasswordSaving ? 0.7 : 1,
                                    transition: 'background-color 0.15s',
                                }}
                                onMouseEnter={(e) => { if (!isPasswordSaving) e.currentTarget.style.backgroundColor = '#3da5a5'; }}
                                onMouseLeave={(e) => { if (!isPasswordSaving) e.currentTarget.style.backgroundColor = '#4db6b6'; }}
                            >
                                {isPasswordSaving ? 'Updating...' : 'Update Password'}
                            </button>
                        </div>
                    </div>
                </SectionCard>
            )}

            <style>{`
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(10px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
}
