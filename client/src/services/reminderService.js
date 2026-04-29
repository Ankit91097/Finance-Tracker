import axiosInstance from "../api/axios";

const getReminders = async () => {
  const res = await axiosInstance.get("/reminders");
  return res.data;
};

const createReminder = async (data) => {
  const res = await axiosInstance.post("/reminders", data);
  return res.data;
};

const deleteReminder = async (id) => {
  const res = await axiosInstance.delete(`/reminders/${id}`);
  return res.data;
};

export default { getReminders, createReminder, deleteReminder };
