
import { Box } from '@mui/material';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { tokens } from '../../theme';

export default function DashboardLayout({ children, mode, toggleTheme, role, onRoleChange, pageTitle, pageSubtitle }) {
    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
            <Sidebar role={role} />
            <Box
                component="main"
                sx={{
                    flex: 1,
                    ml: `${tokens.sidebar}px`,
                    display: 'flex',
                    flexDirection: 'column',
                    minHeight: '100vh',
                }}
            >
                <Topbar
                    mode={mode}
                    toggleTheme={toggleTheme}
                    title={pageTitle}
                    subtitle={pageSubtitle}
                />
                <Box sx={{ flex: 1, px: 3, py: 3, maxWidth: 1200 }}>
                    {children}
                </Box>
            </Box>
        </Box>
    );
}
