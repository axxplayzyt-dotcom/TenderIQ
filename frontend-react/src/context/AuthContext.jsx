import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const API = '';

const AuthContext = createContext(null);

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(() => localStorage.getItem('auth_token'));
    const [loading, setLoading] = useState(true);

    // Verify token ONLY on mount
    useEffect(() => {
        const initAuth = async () => {
            const storedToken = localStorage.getItem('auth_token');
            if (!storedToken) {
                setLoading(false);
                return;
            }

            try {
                const res = await fetch(`${API}/auth/me`, {
                    headers: { Authorization: `Bearer ${storedToken}` },
                });
                if (res.ok) {
                    const data = await res.json();
                    setUser(data.user);
                    // Ensure token state matches storage
                    setToken(storedToken);
                } else {
                    // Token invalid/expired
                    localStorage.removeItem('auth_token');
                    setToken(null);
                    setUser(null);
                }
            } catch (err) {
                console.error('Auth verification failed:', err);
                // On network error, maybe keep token but don't auth? 
                // Currently safer to fallback to logout to prevent "stuck" state
                localStorage.removeItem('auth_token');
                setToken(null);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        initAuth();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const login = useCallback(async (email, password) => {
        const res = await fetch(`${API}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || 'Login failed');

        // Update state directly - no effect trigger needed
        localStorage.setItem('auth_token', data.token);
        setToken(data.token);
        setUser(data.user);
        return data;
    }, []);

    const register = useCallback(async (name, email, password) => {
        const res = await fetch(`${API}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || 'Registration failed');

        localStorage.setItem('auth_token', data.token);
        setToken(data.token);
        setUser(data.user);
        return data;
    }, []);

    const googleLogin = useCallback(async (googleToken) => {
        const res = await fetch(`${API}/auth/google`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: googleToken }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || 'Google login failed');

        localStorage.setItem('auth_token', data.token);
        setToken(data.token);
        setUser(data.user);
        return data;
    }, []);

    const setAuth = useCallback((userData, authToken) => {
        localStorage.setItem('auth_token', authToken);
        setToken(authToken);
        setUser(userData);
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem('auth_token');
        setToken(null);
        setUser(null);
    }, []);

    const value = { user, token, loading, login, register, googleLogin, logout, setAuth, isAuthenticated: !!user };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
