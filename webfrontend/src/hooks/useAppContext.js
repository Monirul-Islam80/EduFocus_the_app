import { useContext } from "react";

import { AppContextType } from "../types";
import { AppContext } from "../context/CreateContext";

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
};
