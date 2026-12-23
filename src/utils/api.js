import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
});

// Attach JWT on every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('yp_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && err.config?.headers?.Authorization && err.config.headers.Authorization === 'Bearer ' + localStorage.getItem('yp_token')) {
      localStorage.removeItem('yp_token');
      localStorage.removeItem('yp_user');
      window.location.href = '/';
    }
    return Promise.reject(err);
  }
);

// Auth
export const registerUser  = (data)         => API.post('/auth/register', data);
export const sendOtp       = (email)        => API.post('/auth/send-otp', { email });
export const verifyOtp     = (email, otp)   => API.post('/auth/verify-otp', { email, otp });
export const loginUser = (data) => API.post('/auth/login', data);
export const googleAuth       = (credential) => API.post('/auth/google', { credential });
export const googleSignup     = (credential) => API.post('/auth/google-signup', { credential });
export const getMe = () => API.get('/auth/me');
export const getUsers = () => API.get('/auth/users');
export const getFollowing = () => API.get('/auth/following');
export const toggleFollow = (userId) => API.put(`/auth/follow/${userId}`);
export const getUserProfile = (userId) => API.get(`/auth/profile/${userId}`);
export const updateProfile = (data) => API.put('/auth/profile', data);
export const forgotPassword = (email) => API.post('/auth/forgot-password', { email });
export const resetPassword = (token, password) => API.put(`/auth/reset-password/${token}`, { password });
export const changePassword = (data) => API.put('/auth/change-password', data);

// Feed
export const getFeed = (page = 1) => API.get('/feed', { params: { page, limit: 10 } });

// Posts
export const createTextPost = (data) => API.post('/posts/text', data);
export const uploadPDF = (formData) => API.post('/posts/pdf', formData);
export const uploadImage = (formData) => API.post('/posts/image', formData);
export const getAllPosts = (params) => API.get('/posts', { params });
export const getMyPosts = (params) => API.get('/posts/my', { params });
export const getPost = (id) => API.get(`/posts/${id}`);
export const updatePost = (id, data) => API.put(`/posts/${id}`, data);
export const deletePost = (id, pageIds) => API.delete(`/posts/${id}`, pageIds ? { data: { pageIds } } : {});
export const togglePostLike = (id) => API.put(`/posts/${id}/like`);

// Videos
export const uploadVideo = (formData) => API.post('/videos', formData);
export const getAllVideos = (params) => API.get('/videos', { params });
export const getMyVideos = () => API.get('/videos/my');
export const getVideo = (id) => API.get(`/videos/${id}`);
export const deleteVideo = (id) => API.delete(`/videos/${id}`);
export const toggleVideoLike = (id) => API.put(`/videos/${id}/like`);

// Messages
export const getInbox          = ()             => API.get('/messages');
export const getConversation   = (userId, before) => API.get(`/messages/${userId}`, {params:{before}});
export const sendMessage       = (userId, text) => API.post(`/messages/${userId}`, { text });
export const submitFeedback = (data) => API.post('/feedback', data);
export const submitReport = (data) => API.post('/report', data);
export const sendChatMessage = (message) => API.post('/chatbot', { message });

export default API;
