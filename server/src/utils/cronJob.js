const cron = require("node-cron");
const Reminder = require("../models/reminder.model.js");
const Notification = require("../models/notification.model.js");

const setupScheduledTasks = () => {
  cron.schedule("* * * * *", async () => {
    try {
      const now = new Date();

      const reminders = await Reminder.find({
        dueDate: { $lte: now },
      });

      for (let reminder of reminders) {
        let shouldTrigger = false;

        if (reminder.frequency === "once" && !reminder.isTriggered) {
          shouldTrigger = true;
          reminder.isTriggered = true;
        }

        if (reminder.frequency === "daily") {
          const last = reminder.lastTriggeredAt;
          if (!last || now - last >= 24 * 60 * 60 * 1000) {
            shouldTrigger = true;
          }
        }

        if (reminder.frequency === "weekly") {
          const last = reminder.lastTriggeredAt;
          if (!last || now - last >= 7 * 24 * 60 * 60 * 1000) {
            shouldTrigger = true;
          }
        }

        if (reminder.frequency === "monthly") {
          const last = reminder.lastTriggeredAt;
          if (!last || now.getMonth() !== last.getMonth()) {
            shouldTrigger = true;
          }
        }

        if (shouldTrigger) {
          await Notification.create({
            user: reminder.user,
            title: "Reminder Alert",
            message: reminder.title,
          });

          reminder.lastTriggeredAt = now;
          await reminder.save();
        }
      }
    } catch (error) {
      console.error("Cron job error:", error.message);
    }
  });

  console.log("Scheduled tasks started");
};

module.exports = setupScheduledTasks;
