import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Center, Spinner } from '@chakra-ui/react';
import axios from 'axios';
import { API_ORIGIN } from '../config/origin';
import { mediaUrl } from '../config/media';
import { createSession, errorMessage } from '../config/session';

const base = axios.create({ baseURL: API_ORIGIN + '/no-auth', timeout: 10000 });
const profile = async token => {
  const { data } = await axios.get(API_ORIGIN + '/api/v1/users/profile', {
    headers: { Authorization: 'Bearer ' + token }, timeout: 6000,
  });
  return { ...data, avatarUrl: mediaUrl(data.avatarUrl) };
};
const load = () => localStorage.getItem('refresh_token');
const save = pair => {
  if (pair) {
    localStorage.setItem('access_token', pair.access_token);
    localStorage.setItem('refresh_token', pair.refresh_token);
  } else {
    ['access_token', 'refresh_token', 'fullName', 'userId'].forEach(key => localStorage.removeItem(key));
  }
};

export const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const session = useMemo(() => createSession({
    base, load, save, profile, onUser: setUser,
    allowedRoles: ['ROLE_ADMIN'],

  }), []);

  useEffect(() => {
    const epoch = session.epoch();
    session.refresh(undefined, epoch).then(user => {
      if (!user) return session.clear({ epoch });
    }).catch(error => {
      if (!error.request || [400, 401, 403].includes(error.response?.status)) return session.clear({ epoch });
    }).finally(() => setLoading(false));
  }, [session]);

  const login = async credentials => {
    try {
      const loggedIn = await session.login('/signin', credentials);
      return { success: Boolean(loggedIn) };
    } catch (error) {
      return { success: false, error: errorMessage(error, 'Đăng nhập thất bại.') };
    }
  };
  const logout = () => {
    void session.clear({ remote: true }).catch(() => {});
    navigate('/auth/sign-in', { replace: true });
  };
  return (
    <AuthContext.Provider value={{ user, isAuthenticated: Boolean(user), loading, login, logout, session }}>
      {loading ? <Center height="100vh"><Spinner size="xl" /></Center> : children}
    </AuthContext.Provider>
  );
}
