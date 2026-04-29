require("dotenv").config();
const express = require("express");
const app = express();
const authRoutes = require("./routes/auth.routes.js");
const categoryRoutes = require("./routes/category.routes.js");
const transactionRoutes = require("./routes/transaction.routes.js");
const budgetRoutes = require("./routes/budget.routes.js");
const reportRoutes = require("./routes/report.routes.js");
const reminderRoutes = require("./routes/reminder.routes.js");
const notificationRoutes = require("./routes/notification.routes.js");
const downloadRoutes = require("./routes/download.routes.js");
const cookieParser = require("cookie-parser");
const cors = require("cors");

//middlewares
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

//routes
app.use("/api/auth", authRoutes);
app.use("/api/category", categoryRoutes);
app.use("/api/transaction", transactionRoutes);
app.use("/api/budget", budgetRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/reminders", reminderRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/download", downloadRoutes);

module.exports = app;
