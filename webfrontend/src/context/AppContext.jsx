import React, { useReducer, useEffect } from "react";
import { AppState, AppAction, AppContextType, User } from "../types";
import { AppContext } from "./CreateContext";

const initialState = {
  user: null,
  chats: [],
  selectedChat: null,
};

const AppReducer = (state, action) => {
  switch (action.type) {
    case "SET_USER":
      return { ...state, user: action.payload };
    case "SET_CHATS":
      return { ...state, chats: action.payload };
    case "SELECT_CHAT":
      return { ...state, selectedChat: action.payload };
    case "UPDATE_CHAT": {
      const updatedChats = state.chats.map((chat) =>
        chat.id === action.payload.id ? action.payload : chat
      );
      return {
        ...state,
        chats: updatedChats,
        selectedChat:
          state.selectedChat?.id === action.payload.id
            ? action.payload
            : state.selectedChat,
      };
    }
    default:
      return state;
  }
};

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(AppReducer, initialState);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      const storedToken = localStorage.getItem("token");
      if (storedUser && storedToken) {
        const user = JSON.parse(storedUser);
        user.token = JSON.parse(storedToken);
        dispatch({ type: "SET_USER", payload: user });
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.clear();
    }
  }, []);

  const enhancedDispatch = (action) => {
    if (action.type === "SET_USER") {
      if (action.payload) {
        localStorage.setItem("user", JSON.stringify(action.payload));
        localStorage.setItem("token", JSON.stringify(action.payload.token));
      } else {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
      }
    }
    dispatch(action);
  };

  return (
    <AppContext.Provider value={{ state, dispatch: enhancedDispatch }}>
      {children}
    </AppContext.Provider>
  );
};
