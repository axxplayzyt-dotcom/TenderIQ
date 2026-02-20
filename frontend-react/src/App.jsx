import { useState, useCallback, useMemo } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { ThemeProvider, CssBaseline, CircularProgress, Box } from '@mui/material';
import { getTheme } from './theme';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import UploadPage from './pages/UploadPage';
import ResultsPage from './pages/ResultsPage';
import HistoryPage from './pages/HistoryPage';
import AnalyticsPage from './pages/AnalyticsPage';
import SettingsPage from './pages/SettingsPage';
import IntegrationsPage from './pages/IntegrationsPage';
import AssistantPage from './pages/AssistantPage';

// Layout
import DashboardLayout from './components/layout/DashboardLayout';

/* ── Protected Route Guard ── */
function ProtectedRoute({ children }) {
    const { isAuthenticated, loading } = useAuth();
    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
                <CircularProgress />
            </Box>
        );
    }
    return isAuthenticated ? children : <Navigate to="/login" replace />;
}

/* ── Dashboard Shell (holds state + routes) ── */
function DashboardShell({ mode, toggleTheme }) {
    const [results, setResults] = useState(null);
    const [role, setRole] = useState(() => localStorage.getItem('role') || 'Admin');
    const navigate = useNavigate();
    const location = useLocation();

    const handleRoleChange = useCallback((newRole) => {
        setRole(newRole);
        localStorage.setItem('role', newRole);
    }, []);

    const handleResults = useCallback((data, fileName) => {
        setResults(data);
        const history = JSON.parse(localStorage.getItem('evalHistory') || '[]');
        history.unshift({
            id: Date.now(),
            date: new Date().toISOString(),
            count: data.length,
            topBidder: data[0]?.Bidder_Company || 'Unknown',
            topScore: data[0]?.total_score || 0,
            fileName: fileName || 'uploaded.json',
            results: data,
        });
        localStorage.setItem('evalHistory', JSON.stringify(history.slice(0, 20)));
        navigate('/dashboard/results');
    }, [navigate]);

    const handleViewHistory = useCallback((data) => {
        setResults(data);
        navigate('/dashboard/results');
    }, [navigate]);

    // Determine page title from route
    const pageTitle = useMemo(() => {
        const p = location.pathname;
        if (p.includes('/upload')) return 'Upload';
        if (p.includes('/results')) return 'Results';
        if (p.includes('/history')) return 'History';
        if (p.includes('/analytics')) return 'Analytics';
        if (p.includes('/settings')) return 'Settings';
        return 'Dashboard';
    }, [location.pathname]);

    return (
        <DashboardLayout
            mode={mode}
            toggleTheme={toggleTheme}
            role={role}
            onRoleChange={handleRoleChange}
            pageTitle={pageTitle}
        >
            <Routes>
                <Route index element={<Navigate to="upload" replace />} />
                <Route path="upload" element={<UploadPage onResults={handleResults} />} />
                <Route path="results" element={<ResultsPage results={results} role={role} />} />
                <Route path="history" element={<HistoryPage onView={handleViewHistory} />} />
                <Route path="analytics" element={<AnalyticsPage />} />
                <Route path="integrations" element={<IntegrationsPage />} />
                <Route path="assistant" element={<AssistantPage />} />
                <Route path="settings" element={<SettingsPage mode={mode} toggleTheme={toggleTheme} role={role} onRoleChange={handleRoleChange} />} />
            </Routes>
        </DashboardLayout>
    );
}

/* ── Root App ── */
export default function App() {
    const [mode, setMode] = useState(() => localStorage.getItem('themeMode') || 'dark');

    const toggleTheme = useCallback(() => {
        setMode((prev) => {
            const next = prev === 'dark' ? 'light' : 'dark';
            localStorage.setItem('themeMode', next);
            return next;
        });
    }, []);

    const theme = useMemo(() => getTheme(mode), [mode]);

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <BrowserRouter>
                <AuthProvider>
                    <Routes>
                        <Route path="/" element={<LandingPage />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/signup" element={<SignupPage />} />
                        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                        <Route path="/reset-password" element={<ResetPasswordPage />} />
                        <Route path="/dashboard/*" element={
                            <ProtectedRoute>
                                <DashboardShell mode={mode} toggleTheme={toggleTheme} />
                            </ProtectedRoute>
                        } />
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </AuthProvider>
            </BrowserRouter>
        </ThemeProvider>
    );
}
