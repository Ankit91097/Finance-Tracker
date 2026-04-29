import axiosInstance from "../api/axios";

const getSummary = async (params = {}) => {
  const res = await axiosInstance.get("/reports/summary", { params });
  return res.data;
};

const getCategoryReport = async (params = {}) => {
  const res = await axiosInstance.get("/reports/categories", { params });
  return res.data;
};

const getBudgetReport = async () => {
  const res = await axiosInstance.get("/reports/budgets");
  return res.data;
};

const getTrends = async () => {
  const res = await axiosInstance.get("/reports/trends");
  return res.data;
};

export default { getSummary, getCategoryReport, getBudgetReport, getTrends };
