
import { Box, Typography, Stack } from '@mui/material';
import FileUpload from '../components/upload/FileUpload';

export default function UploadPage({ onResults }) {
    return (
        <Stack spacing={3}>
            <Box>
                <Typography variant="h3" sx={{ mb: 0.5 }}>Upload Bids</Typography>
                <Typography variant="body2" color="text.secondary">
                    Upload a JSON file containing tender bid data for AI-powered evaluation.
                </Typography>
            </Box>
            <FileUpload onResults={onResults} />
        </Stack>
    );
}
