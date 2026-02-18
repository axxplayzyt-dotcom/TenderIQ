import axios from 'axios';

const api = axios.create({
    baseURL: '/',
    timeout: 30000,
});

/** POST /upload — upload a JSON file, returns ranked bid results */
export const uploadBidsFile = (file, onUploadProgress) => {
    const form = new FormData();
    form.append('file', file);
    return api.post('/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress,
    });
};

/** POST /evaluate — evaluate a single bid */
export const evaluateBid = (bidData) => api.post('/evaluate', bidData);

/** POST /explain — compare two bids */
export const explainBids = (bidA, bidB) =>
    api.post('/explain', { bid_a: bidA, bid_b: bidB });

/** GET /health */
export const healthCheck = () => api.get('/health');

export default api;
