import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/authSlice";
import categoryReducer from "../features/categorySlice";
import transactionReducer from "../features/transactionSlice";
import budgetReducer from "../features/budgetSlice";
import reminderReducer from "../features/reminderSlice";
import reportReducer from "../features/reportSlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    category: categoryReducer,
    transaction: transactionReducer,
    budget: budgetReducer,
    reminder: reminderReducer,
    report: reportReducer,
  },
});

export default store;
