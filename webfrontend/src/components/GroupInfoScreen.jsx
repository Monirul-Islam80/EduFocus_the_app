import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAppContext } from "../hooks/useAppContext";
import { Chat, User } from "../types";
import Spinner from "./ui/Spinner";
import {
  API_URL,
  DEFAULT_AVATAR_URL,
  DEFAULT_GROUP_AVATAR_URL,
} from "../constants";

const GroupInfoScreen = () => {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const { state, dispatch } = useAppContext();
  const { user, selectedChat } = state;
  const [isEditing, setIsEditing] = useState(false);
  const [groupName, setGroupName] = useState(selectedChat?.name || "");
  const [members, setMembers] = useState(selectedChat?.users || []);

  const isGroupAdmin =
    selectedChat?.isGroupChat &&
    selectedChat.users.find((u) => u.id === user?.id)?.role === "admin";

  useEffect(() => {
    if (selectedChat) {
      setGroupName(selectedChat.name);
      setMembers(selectedChat.users);
    } else {
      // In case of page refresh, fetch chat details
      const fetchChatDetails = async () => {
        // This is a placeholder for fetching chat details.
        // In a real app, you would have an endpoint like /api/chat/:chatId
        const chatFromList = state.chats.find((c) => c.id === chatId);
        if (chatFromList) {
          dispatch({ type: "SELECT_CHAT", payload: chatFromList });
        }
      };
      fetchChatDetails();
    }
  }, [selectedChat, state.chats, chatId, dispatch]);

  const handleUpdateGroup = async () => {
    if (!isGroupAdmin || !chatId) return;
    // API call to update group info
    console.log(`Updating group ${chatId} with name: ${groupName}`);
    setIsEditing(false);
    // On success, update context
    if (selectedChat) {
      const updatedChat = { ...selectedChat, name: groupName };
      dispatch({ type: "UPDATE_CHAT", payload: updatedChat });
    }
  };

  const handleRemoveUser = (memberId) => {
    if (!isGroupAdmin || !chatId) return;
    if (confirm("Are you sure you want to remove this member?")) {
      console.log(`Removing user ${memberId} from chat ${chatId}`);
      // API Call logic here
      // On success, update state
      setMembers((prev) => prev.filter((m) => m.id !== memberId));
    }
  };

  if (!selectedChat) {
    return (
      <div className="flex-1 flex justify-center items-center">
        <Spinner />
      </div>
    );
  }

  const chatPartner = !selectedChat.isGroupChat
    ? selectedChat.users.find((u) => u.id !== user?.id)
    : null;

  return (
    <div className="flex-1 flex flex-col bg-gray-900 overflow-y-auto">
      <header className="flex items-center p-4 bg-gray-800 border-b border-gray-700">
        <button
          onClick={() => navigate(-1)}
          className="mr-4 text-gray-300 hover:text-white"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>
        <h2 className="text-lg font-semibold">Details</h2>
      </header>

      <div className="p-6 flex flex-col items-center border-b border-gray-700">
        <img
          src={
            chatPartner?.avatar ||
            selectedChat.avatar ||
            DEFAULT_GROUP_AVATAR_URL
          }
          alt="avatar"
          className="w-32 h-32 rounded-full object-cover mb-4"
        />
        {isEditing && isGroupAdmin ? (
          <input
            type="text"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            className="text-2xl font-bold bg-gray-700 text-center rounded-md p-1"
          />
        ) : (
          <h1 className="text-2xl font-bold">
            {chatPartner?.name || groupName}
          </h1>
        )}
        {selectedChat.isGroupChat && (
          <p className="text-gray-400">{members.length} members</p>
        )}

        {isGroupAdmin && (
          <div className="mt-4">
            {isEditing ? (
              <div className="flex space-x-2">
                <button
                  onClick={handleUpdateGroup}
                  className="px-4 py-2 bg-blue-600 rounded-md text-sm"
                >
                  Save
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 bg-gray-600 rounded-md text-sm"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 bg-gray-700 rounded-md text-sm"
              >
                Edit Group
              </button>
            )}
          </div>
        )}
      </div>

      {selectedChat.isGroupChat && (
        <div className="p-6">
          <h3 className="text-lg font-semibold mb-4">Members</h3>
          <ul className="space-y-4">
            {members.map((member) => (
              <li key={member.id} className="flex items-center justify-between">
                <div className="flex items-center">
                  <img
                    src={member.avatar || DEFAULT_AVATAR_URL}
                    alt={member.name}
                    className="w-10 h-10 rounded-full object-cover mr-3"
                  />
                  <div>
                    <p className="font-semibold">{member.name}</p>
                    <p className="text-sm text-gray-400 capitalize">
                      {member.role}
                    </p>
                  </div>
                </div>
                {isGroupAdmin && user?.id !== member.id && (
                  <button
                    onClick={() => handleRemoveUser(member.id)}
                    className="text-red-500 hover:text-red-400 text-sm"
                  >
                    Remove
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default GroupInfoScreen;
