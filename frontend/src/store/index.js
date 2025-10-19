import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import chatReducer from "./slices/chatSlice";
import routineReducer from "./slices/routineSlice";
export const store = configureStore({
  reducer: {
    auth: authReducer,
    chat: chatReducer,
    routine: routineReducer,
  },
});
