import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppContext } from "../hooks/useAppContext";
import { Chat } from "../types";
import { API_URL, DEFAULT_GROUP_AVATAR_URL } from "../constants";
import Spinner from "./ui/Spinner";

const GroupsScreen = () => {
  const { state, dispatch } = useAppContext();
  const { user } = state;
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const location = useLocation();

  const isAssignmentsRoute = location.pathname.endsWith("/assignments");
  useEffect(() => {
    const fetchGroups = async () => {
      if (!user?.token) return;
      setLoading(true);
      try {
        const response = await fetch(`${API_URL}/api/chat/chatList`, {
          headers: { Authorization: `Bearer ${user.token}` },
        });
        if (response.ok) {
          const data = await response.json();
          dispatch({ type: "SET_CHATS", payload: data });
        } else {
          console.error("Failed to fetch groups");
        }
      } catch (error) {
        console.error("Error fetching groups:", error);
      } finally {
        setLoading(false);
      }
    };
    console.log(isAssignmentsRoute, "dkfjldjfljf");

    fetchGroups();
  }, []);

  const handleSelectChat = (chat) => {
    dispatch({ type: "SELECT_CHAT", payload: chat });
    if (isAssignmentsRoute) {
      navigate(`/assignments/${chat.id}`);
    } else {
      navigate(`/chats/${chat.id}`);
    }
  };

  const filteredChats = state.chats.filter((chat) => {
    const chatName = chat.isGroupChat
      ? chat.name
      : chat.users.find((u) => u.id !== user?.id)?.name || "";
    return chatName.toLowerCase().includes(searchText.toLowerCase());
  });

  const getChatPartner = (chat) => {
    return chat.users.find((u) => u.id !== user?.id);
  };

  return (
    <div className="w-full md:w-1/3 lg:w-1/4 h-full bg-gray-800 border-r border-gray-700 flex flex-col">
      <div className="p-4 border-b border-gray-700">
        <h2 className="text-lg font-semibold">Chats</h2>
        <div className="relative mt-2">
          <input
            type="text"
            placeholder="Search chats..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-gray-700 border border-gray-600 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <svg
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            ></path>
          </svg>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <Spinner />
          </div>
        ) : (
          filteredChats.map((chat) => {
            const partner = !chat.isGroupChat ? getChatPartner(chat) : null;
            const avatarUrl = chat.isGroupChat ? chat.avatar : partner?.avatar;
            const chatName = chat.isGroupChat ? chat.name : partner?.name;

            return (
              <div
                key={chat.id}
                onClick={() => handleSelectChat(chat)}
                className="flex items-center p-4 cursor-pointer hover:bg-gray-700/50 transition duration-150"
              >
                <img
                  src={avatarUrl || DEFAULT_GROUP_AVATAR_URL}
                  alt="avatar"
                  className="w-12 h-12 rounded-full object-cover mr-4"
                />
                <div className="flex-1">
                  <p className="font-semibold text-white">{chatName}</p>
                  <p className="text-sm text-gray-400 truncate">
                    {chat.latestMessage?.content || "No messages yet"}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default GroupsScreen;
