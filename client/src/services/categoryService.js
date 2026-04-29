import axiosInstance from "../api/axios";

const getCategories = async () => {
  const res = await axiosInstance.get("/category");
  return res.data;
};

const createCategory = async (data) => {
  const res = await axiosInstance.post("/category", data);
  return res.data;
};

const updateCategory = async (id, data) => {
  const res = await axiosInstance.put(`/category/${id}`, data);
  return res.data;
};

const deleteCategory = async (id) => {
  const res = await axiosInstance.delete(`/category/${id}`);
  return res.data;
};

export default { getCategories, createCategory, updateCategory, deleteCategory };
