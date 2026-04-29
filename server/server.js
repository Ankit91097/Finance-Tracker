const app = require("./src/app");
const config = require("./src/config/config");
const connectDB = require("./src/db/db");
const setupScheduledTasks = require("./src/utils/cronJob.js");

connectDB();

setupScheduledTasks();

app.listen(config.PORT, () => {
  console.log(`Server is running on port ${config.PORT}`);
});
