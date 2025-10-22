import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAppContext } from "../hooks/useAppContext";
import { Message } from "../types";
import { API_URL } from "../constants";
import Spinner from "./ui/Spinner";
import MessageBubble from "./ui/MessageBubble";
import { io } from "socket.io-client";

const ChatScreen = () => {
  const socketRef = useRef(null);

  const { chatId } = useParams();
  const navigate = useNavigate();
  const { state, dispatch } = useAppContext();
  const { user, selectedChat } = state;

  const [messages, setMessages] = useState([]);
  const [userInput, setUserInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isSending, setIsSending] = useState(false);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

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

    socketRef.current = io(API_URL);
    socketRef.current.emit("setup", user);
    socketRef.current.emit("join chat", chatId);

    // const messageHandler = (newMessage) => {
    //   console.log("====================================");
    //   console.log(newMessage);
    //   console.log("====================================");
    //   if (newMessage.chatModel.id === chatId) {
    //     setMessages((prev) => [...prev, newMessage]);
    //   }
    // };
  }, [chatId, user]);

  useEffect(() => {
    const messageHandler = (newMessageRecived) => {
      setMessages((prev) => [...prev, newMessageRecived]);
    };

    socketRef.current.on("message recieved", messageHandler);

    const currentSocket = socketRef.current;

    return () => {
      currentSocket.off("message recieved", messageHandler);
      currentSocket.disconnect();
    };
  }, []);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (
      (!userInput.trim() && !selectedFile) ||
      !user?.token ||
      !chatId ||
      !userInput ||
      !socketRef.current
    )
      return;
    setIsSending(true);

    try {
      if (selectedFile) {
        const cloudinaryFormData = new FormData();
        cloudinaryFormData.append("file", selectedFile);
        cloudinaryFormData.append("upload_preset", "edufocus_img");

        const cloudinaryRes = await fetch(
          "https://api.cloudinary.com/v1_1/soumiks/auto/upload",
          {
            method: "POST",
            body: cloudinaryFormData,
          }
        );
        const cloudinaryData = await cloudinaryRes.json();

        if (!cloudinaryData.secure_url) {
          throw new Error("Cloudinary upload failed");
        }

        const backendFormData = new FormData();
        backendFormData.append("fileUrl", cloudinaryData.secure_url);
        backendFormData.append("fileType", selectedFile.type);
        backendFormData.append("fileName", selectedFile.name);
        backendFormData.append("fileSize", selectedFile.size.toString());
        backendFormData.append("chatId", chatId);
        if (userInput.trim()) {
          backendFormData.append("content", userInput);
        }

        const response = await fetch(`${API_URL}/api/message/file`, {
          method: "POST",
          headers: { Authorization: `Bearer ${user.token}` },
          body: backendFormData,
        });

        if (response.ok) {
          const newMessage = await response.json();
          setMessages((prev) => [...prev, newMessage]);
          socketRef.current.emit("new message", newMessage);
          setUserInput("");
          setSelectedFile(null);
        } else {
          throw new Error("Failed to send file message");
        }
      } else {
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
          setMessages((prev) => [...prev, newMessage]);
          socketRef.current.emit("new message", newMessage);
          setUserInput("");
        } else {
          throw new Error("Failed to send text message");
        }
      }
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setIsSending(false);
      setLoading(false);
      setSelectedFile("");
      setUserInput("");
    }
  };
  const handleCommandTemplate = (type) => {
    switch (type) {
      case "#todo":
        setUserInput("#todo#title#description#priority#time");
        break;

      case "#resource":
        setUserInput("#resource#folder/subfolder#description");
        break;

      case "#homework":
        setUserInput("#todo#homework#topic#priority#deadline");
        break;

      case "#schedule":
        setUserInput(
          "#schedule#class name#cancel/confirm#today/tomorrow/dateAndTime"
        );
        break;

      default:
        break;
    }
  };
  if (!selectedChat) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-900">
        <p>Select a chat to start messaging</p>
      </div>
    );
  }
  const isCurrentUserAdmin =
    (selectedChat.isGroupChat &&
      selectedChat.users.find((u) => u.id === user?.id)?.role === "admin") ||
    selectedChat.users.find((u) => u.id === user?.id)?.role === "teacher";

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
        {isCurrentUserAdmin && (
          <div className="mb-2 pb-2 overflow-x-auto">
            <div className="flex items-center space-x-2 whitespace-nowrap">
              <button
                onClick={() => handleCommandTemplate("#todo")}
                className="px-3 py-1 text-xs font-medium text-gray-300 bg-gray-700 rounded-full hover:bg-gray-600 transition"
              >
                #todo
              </button>
              <button
                onClick={() => handleCommandTemplate("#resource")}
                className="px-3 py-1 text-xs font-medium text-gray-300 bg-gray-700 rounded-full hover:bg-gray-600 transition"
              >
                #resource
              </button>
              <button
                onClick={() => handleCommandTemplate("#homework")}
                className="px-3 py-1 text-xs font-medium text-gray-300 bg-gray-700 rounded-full hover:bg-gray-600 transition"
              >
                #homework
              </button>
              <button
                onClick={() => handleCommandTemplate("#schedule")}
                className="px-3 py-1 text-xs font-medium text-gray-300 bg-gray-700 rounded-full hover:bg-gray-600 transition"
              >
                #schedule
              </button>
            </div>
          </div>
        )}
        {selectedFile && (
          <div className="mb-2 p-2 bg-gray-700/50 rounded-lg flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2 overflow-hidden">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-gray-400 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <p className="text-gray-300 truncate">{selectedFile.name}</p>
            </div>
            <button
              onClick={() => setSelectedFile(null)}
              className="p-1 rounded-full hover:bg-gray-600 transition-colors shrink-0"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        )}
        <form
          onSubmit={handleSendMessage}
          className="flex items-center space-x-2"
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-gray-400 hover:text-white transition"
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
                d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
              />
            </svg>
          </button>
          <input
            type="text"
            placeholder="Type a message..."
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            className="flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            disabled={isSending}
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
