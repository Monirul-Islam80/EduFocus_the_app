import React, { useEffect } from "react";
import { Outlet, useNavigate, NavLink, Link } from "react-router-dom";
import { useAppContext } from "../hooks/useAppContext";
import DEFAULT_AVATAR_URL from "../assets/default-avatar.webp";
const ChatLayout = () => {
  const { state, dispatch } = useAppContext();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch({ type: "SET_USER", payload: null });
    navigate("/login");
  };
  useEffect(() => {
    console.log("User in ChatLayout:", state.user);
  }, [state.user]);
  return (
    <div className="flex h-screen ntialiased text-gray-200 bg-gray-900 overflow-hidden w-[100vw]">
      <div className="flex-1 flex flex-col">
        <header className="w-full bg-gray-800/50 border-b border-gray-700 p-4 flex justify-between items-center z-10 shrink-0">
          <div className="flex items-center space-x-8">
            <h1 className="text-xl font-bold">EduFocus</h1>
            <nav className="flex items-center space-x-2">
              <NavLink
                to="/chats"
                className={({ isActive }) =>
                  `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-gray-700 text-white"
                      : "text-gray-300 hover:bg-gray-700/50 hover:text-white"
                  }`
                }
              >
                Chats
              </NavLink>
              <NavLink
                to="/assignments"
                className={({ isActive }) =>
                  `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-gray-700 text-white"
                      : "text-gray-300 hover:bg-gray-700/50 hover:text-white"
                  }`
                }
              >
                Assignments
              </NavLink>
            </nav>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm hidden sm:block">
              Welcome, {state.user?.name}
            </span>
            <Link to="/profile" aria-label="View Profile">
              <img
                src={state.user?.avatar || DEFAULT_AVATAR_URL}
                alt="profile"
                className="w-9 h-9 rounded-full cursor-pointer border-2 border-gray-600 hover:border-blue-500 transition"
              />
            </Link>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 transition"
            >
              Logout
            </button>
          </div>
        </header>
        <main className="flex-1 flex overflow-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default ChatLayout;
