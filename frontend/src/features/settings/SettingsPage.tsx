import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services/authService';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Settings, Shield, Key, User as UserIcon, Check, AlertCircle } from 'lucide-react';
import { toastSuccess, toastError } from '@/utils/toast';
import axios from 'axios';

export const SettingsPage: React.FC = () => {
  const { user, updateProfile } = useAuth();

  // Profile Form State
  const [displayName, setDisplayName] = useState(user?.channel?.name || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.channel?.avatarUrl || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Password Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.channel) {
      setDisplayName(user.channel.name);
      setAvatarUrl(user.channel.avatarUrl || '');
    }
  }, [user]);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess(null);
    setProfileError(null);

    if (!displayName.trim()) {
      const msg = 'Display name cannot be empty';
      setProfileError(msg);
      toastError(msg);
      return;
    }

    setIsSavingProfile(true);
    try {
      await updateProfile({
        name: displayName.trim(),
        avatarUrl: avatarUrl.trim() || undefined,
      });
      const msg = 'Profile updated successfully!';
      setProfileSuccess(msg);
      toastSuccess(msg);
    } catch (err: unknown) {
      let msg = 'Failed to update profile.';
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        msg = err.response.data.message;
      }
      setProfileError(msg);
      toastError(msg);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordSuccess(null);
    setPasswordError(null);

    if (!currentPassword || !newPassword) {
      const msg = 'Please fill in both current and new password fields';
      setPasswordError(msg);
      toastError(msg);
      return;
    }

    if (newPassword.length < 8) {
      const msg = 'New password must be at least 8 characters long';
      setPasswordError(msg);
      toastError(msg);
      return;
    }

    if (newPassword !== confirmPassword) {
      const msg = 'New passwords do not match';
      setPasswordError(msg);
      toastError(msg);
      return;
    }

    setIsChangingPassword(true);
    try {
      await authService.changePassword({
        currentPassword,
        newPassword,
      });
      const msg = 'Password changed successfully!';
      setPasswordSuccess(msg);
      toastSuccess(msg);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: unknown) {
      let msg = 'Failed to change password. Current password may be incorrect.';
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        msg = err.response.data.message;
      }
      setPasswordError(msg);
      toastError(msg);
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 max-w-4xl pb-16">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-zinc-800 border border-zinc-700 flex items-center justify-center shadow-md">
            <Settings className="w-6 h-6 text-zinc-300" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">Account & Security</h1>
            <p className="text-xs text-[#71717a]">Manage your creator identity, personal information, and credentials</p>
          </div>
        </div>
        {user?.role && (
          <Badge variant={user.role === 'MASTER_ADMIN' ? 'master_admin' : user.role === 'ADMIN' ? 'admin' : 'active'}>
            {user.role}
          </Badge>
        )}
      </div>

      {/* Profile Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <UserIcon className="w-5 h-5 text-blue-400" />
            <CardTitle>Creator & User Profile</CardTitle>
          </div>
          <CardDescription>
            Update your public channel identity visible across video feeds and subscriptions
          </CardDescription>
        </CardHeader>

        <CardContent>
          {profileSuccess && (
            <div className="mb-6 p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-900/50 flex items-center gap-3 text-emerald-400 text-xs">
              <Check className="w-4 h-4 shrink-0" />
              <span>{profileSuccess}</span>
            </div>
          )}

          {profileError && (
            <div className="mb-6 p-3.5 rounded-xl bg-red-950/40 border border-red-900/50 flex items-center gap-3 text-red-400 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{profileError}</span>
            </div>
          )}

          <form onSubmit={handleProfileSubmit} className="flex flex-col gap-5">
            {/* Avatar Preview Row */}
            <div className="flex items-center gap-5 p-4 rounded-2xl bg-[#0d0d10] border border-[#27272a]">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-xl font-extrabold text-white border border-[#27272a] shrink-0 overflow-hidden shadow-inner">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName || 'Avatar'}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                ) : (
                  (displayName || user?.email || 'AS').substring(0, 2).toUpperCase()
                )}
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-sm font-bold text-white">
                  {displayName || 'Anonymous Creator'}
                </span>
                <span className="text-xs text-[#71717a]">
                  Channel Handle: <span className="text-sky-400 font-mono">@{user?.channel?.handle || 'creator'}</span>
                </span>
                <span className="text-[11px] text-[#52525b]">
                  Account ID: <span className="font-mono text-[#71717a]">{user?.id || '—'}</span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Display Name"
                placeholder="Alex Developer"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                disabled={isSavingProfile}
                required
              />

              <Input
                label="Email Address"
                value={user?.email || ''}
                disabled
                helperText="Email is bound to your account and cannot be changed directly"
              />
            </div>

            <Input
              label="Avatar Image URL"
              placeholder="https://example.com/avatar.jpg"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              disabled={isSavingProfile}
              helperText="Provide a direct image URL for your profile picture"
            />

            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                variant="brand"
                isLoading={isSavingProfile}
                className="font-bold"
              >
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Password & Security Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Key className="w-5 h-5 text-purple-400" />
            <CardTitle>Password & Credentials</CardTitle>
          </div>
          <CardDescription>
            Change your account password securely. You will remain logged in on this browser.
          </CardDescription>
        </CardHeader>

        <CardContent>
          {passwordSuccess && (
            <div className="mb-6 p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-900/50 flex items-center gap-3 text-emerald-400 text-xs">
              <Check className="w-4 h-4 shrink-0" />
              <span>{passwordSuccess}</span>
            </div>
          )}

          {passwordError && (
            <div className="mb-6 p-3.5 rounded-xl bg-red-950/40 border border-red-900/50 flex items-center gap-3 text-red-400 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{passwordError}</span>
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-4 max-w-lg">
            <Input
              label="Current Password"
              type="password"
              placeholder="••••••••••••"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              disabled={isChangingPassword}
              required
            />

            <Input
              label="New Password"
              type="password"
              placeholder="Min. 8 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={isChangingPassword}
              required
            />

            <Input
              label="Confirm New Password"
              type="password"
              placeholder="••••••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={isChangingPassword}
              required
            />

            <div className="flex justify-start pt-2">
              <Button
                type="submit"
                variant="brand"
                isLoading={isChangingPassword}
                className="font-bold"
              >
                Update Password
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Gateway & Session Topology */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-emerald-400" />
            <CardTitle>Session Security Information</CardTitle>
          </div>
          <CardDescription>
            Active cryptographic tokens and gateway identity headers
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 text-xs">
          <div className="flex items-center justify-between py-2 border-b border-[#27272a]">
            <span className="text-[#71717a]">Auth Storage Strategy</span>
            <span className="font-semibold text-white">HttpOnly Secure Cookies</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-[#27272a]">
            <span className="text-[#71717a]">Gateway Header Injection</span>
            <span className="font-mono text-emerald-400">X-User-Id, X-User-Roles, X-Trace-Id</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-[#71717a]">Account Status</span>
            <Badge variant="active">{user?.status || 'ACTIVE'}</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
