import axios from 'axios';

// Create an Axios instance with base URL pointing to the Node.js backend
const apiClient = axios.create({
    baseURL: 'http://localhost:8000',
    headers: {
        'Content-Type': 'application/json'
    }
});

export const submitLocation = async (payload) => {
    // payload: { user_id, latitude, longitude, ip_address, etc. }
    const response = await apiClient.post('/telemetry/location', payload);
    return response.data;
};

export const getTrustScore = async (userId) => {
    const response = await apiClient.get(`/telemetry/trust-score/${userId}`);
    return response.data;
};

export const getValidationStatus = async (userId) => {
    const response = await apiClient.get(`/telemetry/validate-location/${userId}`);
    return response.data;
};

export const getFraudAlerts = async () => {
    const response = await apiClient.get('/admin/anomalies');
    return response.data;
};

export const checkGeoFence = async (payload) => {
    // payload: { user_id, latitude, longitude }
    const response = await apiClient.post('/telemetry/geo-fence-check', payload);
    return response.data;
};

export default apiClient;
