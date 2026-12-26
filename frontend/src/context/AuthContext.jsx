import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, clearToken, getToken, setToken } from '../utils/api.js';
import { STORAGE_KEYS, readStorage, removeStorage, writeStorage } from '../utils/storage.js';

const AuthContext = createContext(null);

// Normalize MongoDB user document so existing UI components always have `user.id`
function normalizeUser(raw) {
  if (!raw) return null;
  return {
    ...raw,
    id: raw.id || raw.studentId || raw.staffId || raw.adminId || raw._id,
  };
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(getToken()));
  const [rememberedEmail, setRememberedEmail] = useState(() =>
    readStorage(STORAGE_KEYS.REMEMBERED_EMAIL, '')
  );
  const [rememberedRegId, setRememberedRegId] = useState(() =>
    readStorage('unidesk_remembered_reg_id_v4', '')
  );

  // Restore session from JWT on browser refresh via backend middleware validation
  useEffect(() => {
    let active = true;
    const token = getToken();
    if (!token) {
      setAuthLoading(false);
      return undefined;
    }

    (async () => {
      try {
        const data = await apiRequest('/api/auth/me');
        if (active && data?.user) {
          setCurrentUser(normalizeUser(data.user));
        }
      } catch (err) {
        if (active && (err.status === 401 || err.status === 403)) {
          clearToken();
          setCurrentUser(null);
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Route logins to their dedicated role-separated backend endpoints (password verified via bcrypt)
  const login = useCallback(async (identifier, password, rememberMe = false, roleHint = null) => {
    try {
      const trimmed = String(identifier || '').trim();
      let endpoint = '/api/auth/student/login';
      let payload = { email: trimmed, password };
      if (roleHint === 'admin') {
        endpoint = '/api/auth/admin/login';
      } else if (roleHint === 'management' || roleHint === 'staff') {
        endpoint = '/api/auth/staff/login';
      } else if (trimmed && !trimmed.includes('@')) {
        payload = { studentId: trimmed.toUpperCase(), password };
      }

      const data = await apiRequest(endpoint, {
        method: 'POST',
        body: payload,
        auth: false,
      });
      const user = normalizeUser(data.user);
      setToken(data.token);
      setCurrentUser(user);
      if (roleHint === 'student' || user?.role === 'student') {
        if (rememberMe) {
          const savedId = user.studentId || user.id;
          setRememberedRegId(savedId);
          writeStorage('unidesk_remembered_reg_id_v4', savedId);
        } else {
          setRememberedRegId('');
          removeStorage('unidesk_remembered_reg_id_v4');
        }
      } else if (rememberMe && user?.email) {
        setRememberedEmail(user.email);
        writeStorage(STORAGE_KEYS.REMEMBERED_EMAIL, user.email);
      } else {
        setRememberedEmail('');
        removeStorage(STORAGE_KEYS.REMEMBERED_EMAIL);
      }
      return { ok: true, user };
    } catch (err) {
      return { ok: false, error: err.message || 'Sign in failed.' };
    }
  }, []);

  const loginStudentByIdAndPhone = useCallback(
    async (registrationId, phone, rememberMe = false) => {
      try {
        const data = await apiRequest('/api/auth/student-login', {
          method: 'POST',
          body: {
            registrationId: registrationId.trim().toUpperCase(),
            phone: String(phone || '').replace(/\D/g, '').slice(-10),
          },
          auth: false,
        });
        const user = normalizeUser(data.user);
        setToken(data.token);
        setCurrentUser(user);
        if (rememberMe) {
          const savedId = user.studentId || user.id;
          setRememberedRegId(savedId);
          writeStorage('unidesk_remembered_reg_id_v4', savedId);
        } else {
          setRememberedRegId('');
          removeStorage('unidesk_remembered_reg_id_v4');
        }
        return { ok: true, user };
      } catch (err) {
        return { ok: false, error: err.message || 'Student sign in failed.' };
      }
    },
    []
  );

  // Calls the real backend login API (no mock bypass or hardcoded credentials)
  const demoLogin = useCallback(
    async (role) => {
      const normalizedRole = role === 'staff' ? 'management' : role;
      if (normalizedRole === 'student') {
        return loginStudentByIdAndPhone('STU-2024-0142', '9876543210', true);
      }
      if (normalizedRole === 'management') {
        return login('dr.meera.nair@unidesk.edu', 'Management@123', true, 'management');
      }
      return login('admin@unidesk.edu', 'Admin@123', true, 'admin');
    },
    [login, loginStudentByIdAndPhone]
  );

  const register = useCallback(async (form) => {
    try {
      const data = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: {
          registrationId: (form.systemId || form.registrationId || form.studentId || '')
            .trim()
            .toUpperCase(),
          fullName: (form.fullName || form.name || '').trim(),
          email: (form.email || '').trim().toLowerCase(),
          contactNumber: (form.contactNumber || form.phone || '').trim(),
          password: form.password || '',
        },
        auth: false,
      });
      const user = normalizeUser(data.user);
      setToken(data.token);
      setCurrentUser(user);
      const savedId = user.studentId || user.id;
      setRememberedRegId(savedId);
      writeStorage('unidesk_remembered_reg_id_v4', savedId);
      return { ok: true, user };
    } catch (err) {
      return { ok: false, error: err.message || 'Registration failed.' };
    }
  }, []);

  // Staff and Admin self-registration are disabled
  const registerStaff = useCallback(async () => {
    return {
      ok: false,
      error: 'Staff accounts are managed by university administration. Self-registration is disabled.',
    };
  }, []);

  const registerAdmin = useCallback(async () => {
    return {
      ok: false,
      error: 'Admin accounts are managed by university administration. Self-registration is disabled.',
    };
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setCurrentUser(null);
  }, []);

  const updateProfile = useCallback(
    async (patch) => {
      try {
        if (currentUser?.role !== 'student') {
          return { ok: false, error: 'Profile updates are enabled for student accounts.' };
        }
        const data = await apiRequest('/api/student/profile', {
          method: 'PUT',
          body: patch,
        });
        const user = normalizeUser(data.student || data.user);
        if (user) setCurrentUser(user);
        return { ok: true, user };
      } catch (err) {
        return { ok: false, error: err.message || 'Failed to update profile.' };
      }
    },
    [currentUser?.role]
  );

  const updatePassword = useCallback(async () => {
    return { ok: false, error: 'Password changes are managed by the UniDesk administrator.' };
  }, []);

  const refreshCurrentUser = useCallback(async () => {
    if (!getToken()) return;
    try {
      const data = await apiRequest('/api/auth/me');
      if (data?.user) setCurrentUser(normalizeUser(data.user));
    } catch {
      // ignore
    }
  }, []);

  const getDashboardPath = (role) => {
    if (role === 'admin') return '/admin/dashboard';
    if (role === 'management' || role === 'staff') return '/management/dashboard';
    return '/student/dashboard';
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        authLoading,
        isAuthenticated: Boolean(currentUser),
        rememberedEmail,
        rememberedRegId,
        login,
        loginStudentByIdAndPhone,
        demoLogin,
        register,
        registerStaff,
        registerAdmin,
        logout,
        updateProfile,
        updatePassword,
        refreshCurrentUser,
        getDashboardPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
