import axiosInstance from "../api/axios";

const getTransactions = async (params = {}) => {
  const res = await axiosInstance.get("/transaction", { params });
  return res.data;
};

const createTransaction = async (data) => {
  const res = await axiosInstance.post("/transaction", data);
  return res.data;
};

const updateTransaction = async (id, data) => {
  const res = await axiosInstance.put(`/transaction/${id}`, data);
  return res.data;
};

const deleteTransaction = async (id) => {
  const res = await axiosInstance.delete(`/transaction/${id}`);
  return res.data;
};

export default { getTransactions, createTransaction, updateTransaction, deleteTransaction };
