
import { Box, Typography, Stack } from '@mui/material';
import HistoryPanel from '../components/dashboard/HistoryPanel';

export default function HistoryPage({ onView }) {
    return (
        <Stack spacing={3}>
            <Box>
                <Typography variant="h3" sx={{ mb: 0.5 }}>History</Typography>
                <Typography variant="body2" color="text.secondary">
                    View and manage past evaluation records.
                </Typography>
            </Box>
            <HistoryPanel onView={onView} />
        </Stack>
    );
}
