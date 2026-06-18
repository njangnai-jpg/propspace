import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axiosInstance';
import InputField from '../components/InputField';

// REQUIREMENT: Account Management Dashboard
// - Profile Read/Write: change name, phone, avatar
// - Security Adjustments: update password by verifying old password first
const ProfilePage = () => {
  const { user, updateUser } = useAuth();

  const [profile, setProfile] = useState({
    name:   user?.name   || '',
    phone:  user?.phone  || '',
    avatar: user?.avatar || '',
  });
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });
  const [profileLoading, setProfileLoading] = useState(false);

  const [passwords, setPasswords] = useState({
    oldPassword: '', newPassword: '', confirmPassword: '',
  });
  const [passMsg, setPassMsg]         = useState({ type: '', text: '' });
  const [passErrors, setPassErrors]   = useState({});
  const [passLoading, setPassLoading] = useState(false);

  const handleProfileChange = (field) => (e) =>
    setProfile((prev) => ({ ...prev, [field]: e.target.value }));

  const handlePassChange = (field) => (e) =>
    setPasswords((prev) => ({ ...prev, [field]: e.target.value }));

  // ── Update profile info ──────────────────────────────────────
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMsg({ type: '', text: '' });
    setProfileLoading(true);
    try {
      const res = await api.put('/users/profile', profile);
      updateUser(res.data.user);
      setProfileMsg({ type: 'success', text: 'Profile updated successfully!' });
    } catch (err) {
      setProfileMsg({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update profile',
      });
    } finally {
      setProfileLoading(false);
    }
  };

  // ── Change password ──────────────────────────────────────────
  const validatePass = () => {
    const errs = {};
    if (!passwords.oldPassword) errs.oldPassword = 'Current password is required';
    if (!passwords.newPassword) errs.newPassword = 'New password is required';
    else if (passwords.newPassword.length < 6) errs.newPassword = 'New password must be at least 6 characters';
    if (passwords.newPassword !== passwords.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    return errs;
  };

  const handlePassSubmit = async (e) => {
    e.preventDefault();
    setPassMsg({ type: '', text: '' });
    const errs = validatePass();
    if (Object.keys(errs).length > 0) { setPassErrors(errs); return; }
    setPassErrors({});
    setPassLoading(true);
    try {
      await api.put('/users/password', {
        oldPassword: passwords.oldPassword,
        newPassword: passwords.newPassword,
      });
      setPassMsg({ type: 'success', text: 'Password changed successfully!' });
      setPasswords({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPassMsg({
        type: 'error',
        text: err.response?.data?.message || 'Failed to change password',
      });
    } finally {
      setPassLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page__header">
        <h1>Account Settings</h1>
        <p>Update your personal information and security settings</p>
      </div>

      <div className="profile-grid">

        {/* ── Personal Information ── */}
        <section className="profile-section">
          <h2>Personal Information</h2>

          {profileMsg.text && (
            <div className={`alert alert--${profileMsg.type}`}>{profileMsg.text}</div>
          )}

          <form onSubmit={handleProfileSubmit} noValidate>
            {/* Read-only fields */}
            <InputField label="Username"    id="p-username" value={user?.username || ''} onChange={() => {}} disabled />
            <InputField label="Email"       id="p-email"    value={user?.email    || ''} onChange={() => {}} disabled />

            {/* Writable fields */}
            <InputField
              label="Display Name"
              id="p-name"
              value={profile.name}
              onChange={handleProfileChange('name')}
              placeholder="Your full name"
            />
            <InputField
              label="Phone Number"
              id="p-phone"
              value={profile.phone}
              onChange={handleProfileChange('phone')}
              placeholder="+234 800 000 0000"
            />
            <InputField
              label="Avatar URL"
              id="p-avatar"
              value={profile.avatar}
              onChange={handleProfileChange('avatar')}
              placeholder="https://example.com/avatar.jpg"
            />

            {profile.avatar && (
              <div className="avatar-preview-wrap">
                <img src={profile.avatar} alt="Avatar preview" className="avatar-preview" />
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={profileLoading}
            >
              {profileLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </section>

        {/* ── Change Password ── */}
        <section className="profile-section">
          <h2>Change Password</h2>

          {passMsg.text && (
            <div className={`alert alert--${passMsg.type}`}>{passMsg.text}</div>
          )}

          <form onSubmit={handlePassSubmit} noValidate>
            <InputField
              label="Current Password"
              id="old-pass"
              type="password"
              value={passwords.oldPassword}
              onChange={handlePassChange('oldPassword')}
              required
              error={passErrors.oldPassword}
            />
            <InputField
              label="New Password"
              id="new-pass"
              type="password"
              value={passwords.newPassword}
              onChange={handlePassChange('newPassword')}
              placeholder="Minimum 6 characters"
              required
              error={passErrors.newPassword}
            />
            <InputField
              label="Confirm New Password"
              id="conf-pass"
              type="password"
              value={passwords.confirmPassword}
              onChange={handlePassChange('confirmPassword')}
              required
              error={passErrors.confirmPassword}
            />

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={passLoading}
            >
              {passLoading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </section>

      </div>
    </div>
  );
};

export default ProfilePage;
