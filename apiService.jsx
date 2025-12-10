import axios from 'axios';
import useAuthStore from '../store/useAuthStore'; // Import the store to trigger logout on 401

const API_BASE_URL = 'http://localhost:5000/api/';

// 1. Create an Axios instance for protected routes
const api = axios.create({
    baseURL: API_BASE_URL,
});

// 2. Request Interceptor: Inject JWT Token
api.interceptors.request.use(config => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, error => {
    return Promise.reject(error);
});

// 3. Response Interceptor: Handle Authentication Errors
api.interceptors.response.use(response => response, error => {
    if (error.response && error.response.status === 401) {
        // JWT expired or invalid. Force logout.
        useAuthStore.getState().logout();
        console.error('Session expired. Logging out.');
    }
    return Promise.reject(error);
});

// --- AUTH Service ---
export const login = async (userData) => {
    const response = await axios.post(API_BASE_URL + 'auth/login', userData);
    return response.data;
};

export const signup = async (userData) => {
    const response = await axios.post(API_BASE_URL + 'auth/signup', userData);
    return response.data;
};

// --- TASK Service (Uses protected 'api' instance) ---
export const getTasks = async () => {
    return (await api.get('tasks')).data;
};

export const updateTaskStatus = async (taskId, status) => {
    return (await api.put(`tasks/${taskId}/status`, { status })).data;
};

// ... export const createTask, editTask, deleteTask ...

export const getUsers = async () => {
    return (await api.get('users')).data;
};
export default useAuthStore;