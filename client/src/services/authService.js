import axiosInstance from "../api/axios";

const registerUser = async (userData) => {
  try {
    const response = await axiosInstance.post("/auth/register", userData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

const loginUser = async (userData) => {
  try {
    const response = await axiosInstance.post("/auth/login", userData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

const logoutUser = async () => {
  try {
    const response = await axiosInstance.post("/auth/logout");
    return response.data;
  } catch (error) {
    throw error;
  }
};

const getCurrentUser = async () => {
  try {
    const response = await axiosInstance.get("/auth/current-user");
    return response.data;
  } catch (error) {
    throw error;
  }
};

const updateProfile = async (_userId, userData) => {
  try {
    const response = await axiosInstance.put("/auth/update-profile", userData, {
      headers: userData instanceof FormData ? { "Content-Type": "multipart/form-data" } : {},
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

const resetPassword = async (_userId, userData) => {
  try {
    const response = await axiosInstance.post("/auth/reset-password", userData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export default {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  updateProfile,
  resetPassword,
};
