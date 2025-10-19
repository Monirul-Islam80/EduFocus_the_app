import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAppContext } from "../hooks/useAppContext";
import { Message } from "../types";
import { API_URL } from "../constants";
import Spinner from "./ui/Spinner";
import MessageBubble from "./ui/MessageBubble";
const io = () => ({ on: () => {}, emit: () => {}, off: () => {} });
let socket;

const ChatScreen = () => {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const { state, dispatch } = useAppContext();
  const { user, selectedChat } = state;

  const [messages, setMessages] = useState([]);
  const [userInput, setUserInput] = useState("");
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!selectedChat || selectedChat.id !== chatId) {
      const chatFromList = state.chats.find((c) => c.id === chatId);
      if (chatFromList) {
        dispatch({ type: "SELECT_CHAT", payload: chatFromList });
      } else {
        console.log("Chat not found, navigating away.");
      }
    }
  }, [chatId, selectedChat, state.chats, dispatch, navigate]);

  useEffect(() => {
    const fetchMessages = async () => {
      if (!chatId || !user?.token) return;
      setLoading(true);
      try {
        const response = await fetch(`${API_URL}/api/message/${chatId}`, {
          headers: { Authorization: `Bearer ${user.token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setMessages(data);
        }
      } catch (error) {
        console.error("Error fetching messages:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
    socket = io(API_URL);
    socket.emit("setup", user);
    socket.emit("join chat", chatId);

    const messageHandler = (newMessage) => {
      if (newMessage.chat.id === chatId) {
        setMessages((prev) => [...prev, newMessage]);
      }
    };

    socket.on("message recieved", messageHandler);

    return () => {
      socket.off("message recieved", messageHandler);
    };
  }, [chatId, user?.token, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!userInput.trim() || !user?.token || !chatId) return;

    try {
      const response = await fetch(`${API_URL}/api/message/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ content: userInput, chatId }),
      });

      if (response.ok) {
        const newMessage = await response.json();
        console.log("Sent message:", newMessage);
        setMessages((prev) => [...prev, newMessage]);
        socket.emit("new message", newMessage);
        setUserInput("");
      }
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  if (!selectedChat) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-900">
        <p>Select a chat to start messaging</p>
      </div>
    );
  }

  const chatName = selectedChat.isGroupChat
    ? selectedChat.name
    : selectedChat.users.find((u) => u.id !== user?.id)?.name;

  return (
    <div className="flex-1 flex flex-col bg-gray-900">
      <header className="flex items-center justify-between p-4 bg-gray-800 border-b border-gray-700">
        <div className="flex items-center">
          <button
            onClick={() => navigate("/")}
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
          <h2 className="text-lg font-semibold">{chatName}</h2>
        </div>
        <button
          onClick={() => navigate(`/info/${chatId}`)}
          className="text-gray-300 hover:text-white"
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
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </button>
      </header>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <Spinner />
          </div>
        ) : (
          messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isCurrentUser={msg.sender.id === user?.id}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 bg-gray-800 border-t border-gray-700">
        <form
          onSubmit={handleSendMessage}
          className="flex items-center space-x-2"
        >
          <input
            type="text"
            placeholder="Type a message..."
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            className="flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="p-2 bg-blue-600 rounded-full text-white hover:bg-blue-700 transition"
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
                d="M5 13l4 4L19 7"
              />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatScreen;
