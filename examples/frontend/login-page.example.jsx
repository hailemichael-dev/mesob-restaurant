/**
 * SANITIZED SHOWCASE EXAMPLE — Adapted from frontend/src/pages/auth/LoginPage.jsx
 *
 * Demonstrates:
 * - Client-side validation (@gmail.com rule for staff accounts)
 * - Multi-step auth branching: NEW_DEVICE_CHALLENGE, MFA_REQUIRED,
 *   DEVICE_LIMIT_REACHED, and AUTHENTICATED
 * - Strict post-authentication redirect to the user's assigned role workspace
 * - Note: Supporting layout/API modules are excluded from this public showcase.
 */

import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export function LoginPageExample({ useApp, roleMeta, authApi }) {
  const navigate = useNavigate();
  const { currentUser, authStatus, setCurrentUser, setPendingAuth, toast } = useApp();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const failedAttemptsRef = useRef(0);

  // Redirect only after the backend confirms an active session.
  useEffect(() => {
    if (authStatus === 'authenticated' && currentUser?.primaryRole) {
      const roleKey = currentUser.primaryRole in roleMeta ? currentUser.primaryRole : null;
      const landing = (roleKey && roleMeta[roleKey]?.landing) || '/system/unauthorized';
      navigate(landing, { replace: true });
    }
  }, [authStatus, currentUser, navigate, roleMeta]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;

    const cleanIdentifier = identifier.trim().toLowerCase();
    if (!cleanIdentifier) {
      setError('Please enter your registered staff email or username.');
      return;
    }
    if (cleanIdentifier.includes('@') && !cleanIdentifier.endsWith('@gmail.com')) {
      setError('Staff email addresses must use a valid @gmail.com domain.');
      return;
    }
    if (!password) {
      setError('Please enter your account password.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await authApi.login(cleanIdentifier, password);
      failedAttemptsRef.current = 0;

      if (result.status === 'NEW_DEVICE_CHALLENGE') {
        setPendingAuth({
          userId: result.userId,
          email: result.email,
          deviceName: result.deviceName,
          flow: 'new_device',
          resendAvailableAt: result.resendAvailableAt,
        });
        navigate('/system/new-device');
        return;
      }

      if (result.status === 'MFA_REQUIRED') {
        setPendingAuth({
          userId: result.userId,
          email: result.email,
          flow: 'mfa',
          resendAvailableAt: result.resendAvailableAt,
        });
        navigate('/system/verify-code');
        return;
      }

      if (result.status === 'DEVICE_LIMIT_REACHED') {
        setPendingAuth({
          userId: result.userId,
          email: result.email,
          devices: result.devices,
          flow: 'device_limit',
        });
        navigate('/system/device-limit');
        return;
      }

      if (result.status === 'AUTHENTICATED' && result.user) {
        setCurrentUser(result.user, {
          permissions: result.permissions,
          expiresAt: result.expiresAt,
          activeShift: result.activeShift ?? null,
        });
        setPendingAuth(null);
        const roleKey = result.user.primaryRole in roleMeta ? result.user.primaryRole : null;
        navigate((roleKey && roleMeta[roleKey]?.landing) || '/system/unauthorized', { replace: true });
      }
    } catch (err) {
      failedAttemptsRef.current += 1;
      const msg = err?.message || 'Invalid credentials. Check your details and try again.';
      setError(msg);
      toast(msg, 'danger');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        type="text"
        value={identifier}
        onChange={(e) => setIdentifier(e.target.value)}
        placeholder="example@gmail.com"
        autoComplete="username"
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="••••••••"
        autoComplete="current-password"
      />
      {error ? <p role="alert">{error}</p> : null}
      <button type="submit" disabled={loading}>
        {loading ? 'Signing in...' : 'Sign in to workspace'}
      </button>
    </form>
  );
}
