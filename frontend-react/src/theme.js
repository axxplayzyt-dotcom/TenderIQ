import { createTheme } from '@mui/material/styles';

/* ── Design Tokens ──────────────────────────────────────────────── */
const tokens = {
    radius: 8,
    sidebar: 256,
    topbar: 56,
    font: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
};

const palette = {
    dark: {
        bg: '#09090b',
        surface: '#131316',
        surfaceAlt: '#1a1a1f',
        border: '#27272a',
        borderSub: '#1f1f23',
        text: '#fafafa',
        textSec: '#a1a1aa',
        textMute: '#71717a',
        primary: '#6366f1',
        primaryHover: '#818cf8',
        accent: '#8b5cf6',
        success: '#22c55e',
        warning: '#eab308',
        error: '#ef4444',
        info: '#3b82f6',
    },
    light: {
        bg: '#fafafa',
        surface: '#ffffff',
        surfaceAlt: '#f4f4f5',
        border: '#e4e4e7',
        borderSub: '#f4f4f5',
        text: '#09090b',
        textSec: '#52525b',
        textMute: '#a1a1aa',
        primary: '#4f46e5',
        primaryHover: '#6366f1',
        accent: '#7c3aed',
        success: '#16a34a',
        warning: '#ca8a04',
        error: '#dc2626',
        info: '#2563eb',
    },
};

/* ── Chart Colors (muted professional) ─────────────────────────── */
export const chartColors = {
    indigo: { bg: 'rgba(99,102,241,0.15)', border: '#6366f1' },
    violet: { bg: 'rgba(139,92,246,0.15)', border: '#8b5cf6' },
    emerald: { bg: 'rgba(34,197,94,0.15)', border: '#22c55e' },
    amber: { bg: 'rgba(234,179,8,0.15)', border: '#eab308' },
    sky: { bg: 'rgba(56,189,248,0.15)', border: '#38bdf8' },
    rose: { bg: 'rgba(244,63,94,0.15)', border: '#f43f5e' },
    slate: { bg: 'rgba(100,116,139,0.15)', border: '#64748b' },
    cyan: { bg: 'rgba(6,182,212,0.15)', border: '#06b6d4' },
};

export const chartColorList = Object.values(chartColors);

/* ── MUI Theme Factory ─────────────────────────────────────────── */
export const getTheme = (mode) => {
    const p = palette[mode] || palette.dark;

    return createTheme({
        palette: {
            mode,
            background: { default: p.bg, paper: p.surface },
            primary: { main: p.primary },
            secondary: { main: p.accent },
            success: { main: p.success },
            warning: { main: p.warning },
            error: { main: p.error },
            info: { main: p.info },
            text: { primary: p.text, secondary: p.textSec },
            divider: p.border,
        },
        typography: {
            fontFamily: tokens.font,
            fontSize: 14,
            h1: { fontSize: '2rem', fontWeight: 700, letterSpacing: '-0.025em', lineHeight: 1.2 },
            h2: { fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.3 },
            h3: { fontSize: '1.25rem', fontWeight: 600, letterSpacing: '-0.015em' },
            h4: { fontSize: '1.125rem', fontWeight: 600 },
            h5: { fontSize: '1rem', fontWeight: 600 },
            h6: { fontSize: '0.875rem', fontWeight: 600 },
            body1: { fontSize: '0.875rem', lineHeight: 1.6 },
            body2: { fontSize: '0.8125rem', lineHeight: 1.5 },
            caption: { fontSize: '0.75rem', lineHeight: 1.4, color: p.textMute },
            subtitle1: { fontSize: '0.875rem', fontWeight: 500 },
            subtitle2: { fontSize: '0.8125rem', fontWeight: 500 },
            button: { fontWeight: 500, letterSpacing: '0.01em' },
        },
        shape: { borderRadius: tokens.radius },
        shadows: [
            'none',
            `0 1px 2px 0 rgba(0,0,0,${mode === 'dark' ? 0.3 : 0.05})`,
            `0 1px 3px 0 rgba(0,0,0,${mode === 'dark' ? 0.35 : 0.08})`,
            `0 4px 6px -1px rgba(0,0,0,${mode === 'dark' ? 0.35 : 0.08})`,
            ...Array(21).fill(`0 4px 6px -1px rgba(0,0,0,${mode === 'dark' ? 0.3 : 0.06})`),
        ],
        components: {
            MuiCssBaseline: {
                styleOverrides: {
                    body: { WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' },
                },
            },
            MuiPaper: {
                defaultProps: { elevation: 0 },
                styleOverrides: {
                    root: {
                        backgroundImage: 'none',
                        border: `1px solid ${p.border}`,
                        borderRadius: tokens.radius,
                    },
                },
            },
            MuiButton: {
                defaultProps: { disableElevation: true },
                styleOverrides: {
                    root: {
                        textTransform: 'none',
                        fontWeight: 500,
                        borderRadius: tokens.radius,
                        fontSize: '0.8125rem',
                        padding: '6px 16px',
                        transition: 'all 150ms ease',
                        '&:hover': { transform: 'translateY(-1px)' },
                    },
                    contained: {
                        '&:hover': { boxShadow: `0 4px 12px ${p.primary}33` },
                    },
                    outlined: {
                        borderColor: p.border,
                        '&:hover': { borderColor: p.primary, backgroundColor: `${p.primary}08` },
                    },
                },
            },
            MuiTextField: {
                defaultProps: { size: 'small', variant: 'outlined' },
                styleOverrides: {
                    root: {
                        '& .MuiOutlinedInput-root': {
                            borderRadius: tokens.radius,
                            fontSize: '0.8125rem',
                            '& fieldset': { borderColor: p.border },
                            '&:hover fieldset': { borderColor: p.textMute },
                            '&.Mui-focused fieldset': { borderColor: p.primary, borderWidth: 1.5 },
                        },
                    },
                },
            },
            MuiChip: {
                styleOverrides: {
                    root: { fontWeight: 500, borderRadius: 6, fontSize: '0.75rem' },
                },
            },
            MuiTableCell: {
                styleOverrides: {
                    root: { borderColor: p.borderSub, fontSize: '0.8125rem', padding: '10px 16px' },
                    head: { fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: p.textMute },
                },
            },
            MuiTooltip: {
                styleOverrides: {
                    tooltip: { fontSize: '0.75rem', borderRadius: 6, padding: '6px 10px' },
                },
            },
            MuiTab: {
                styleOverrides: {
                    root: { textTransform: 'none', fontWeight: 500, minHeight: 44, fontSize: '0.8125rem' },
                },
            },
        },
    });
};

export { tokens, palette };
