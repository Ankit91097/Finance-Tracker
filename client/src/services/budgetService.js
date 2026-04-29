import axiosInstance from "../api/axios";

const getBudgets = async () => {
  const res = await axiosInstance.get("/budget");
  return res.data;
};

const createBudget = async (data) => {
  const res = await axiosInstance.post("/budget", data);
  return res.data;
};

const updateBudget = async (id, data) => {
  const res = await axiosInstance.put(`/budget/${id}`, data);
  return res.data;
};

const deleteBudget = async (id) => {
  const res = await axiosInstance.delete(`/budget/${id}`);
  return res.data;
};

export default { getBudgets, createBudget, updateBudget, deleteBudget };
