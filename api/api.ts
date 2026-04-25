import axios, { AxiosError } from "axios";
import { toast } from 'react-toastify';

// Create axios instance with base URL
const API = axios.create({
  // baseURL: "https://assignmentbacend.onrender.com/api/auth",
  baseURL: "http://localhost:5004/api/auth",

  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include the token in all requests
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle 401 errors
API.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token is invalid or expired
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Redirect to login page
      window.location.href = '/login';
      toast.error('Your session has expired. Please log in again.');
    }
    return Promise.reject(error);
  }
);

export const sendOtp = (data: { fullName: string; email: string; password: string }) =>
  API.post("/send-otp", data);

export const verifyOtp = (data: { fullName: string; email: string; password: string; otp: string }) =>
  API.post("/verify-otp", data);

export const loginUser = (data: { email: string; password: string }) =>
  API.post("/login", data);

export const getUserInfo = () => {
  return API.get("/user");
};

// Task API instance
const TASK_API = axios.create({
  // baseURL: "https://assignmentbacend.onrender.com/api/task",
  baseURL: "http://localhost:5004/api/task",
  headers: { 'Content-Type': 'application/json' },
});

TASK_API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}, (error) => Promise.reject(error));

TASK_API.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
      toast.error('Session expired. Please log in again.');
    }
    return Promise.reject(error);
  }
);

export const createTask = (data: { title: string; description?: string; priority?: string; dueDate?: string }) =>
  TASK_API.post("/", data);

export const getTasks = () => TASK_API.get("/");

export const updateTask = (id: string, data: Partial<{ title: string; description: string; priority: string; status: string; dueDate: string }>) =>
  TASK_API.put(`/${id}`, data);

export const deleteTask = (id: string) => TASK_API.delete(`/${id}`);