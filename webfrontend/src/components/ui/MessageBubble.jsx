import React from "react";
import { Message } from "../../types";
import { DEFAULT_AVATAR_URL } from "../../constants";

const MessageBubbleProps = {
  message: null,
  isCurrentUser: false,
};
const MessageBubble = ({ message, isCurrentUser }) => {
  const alignment = isCurrentUser ? "justify-end" : "justify-start";
  const bubbleColor = isCurrentUser ? "bg-blue-600" : "bg-gray-700";
  const time = new Date(message.createdAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className={`flex items-end gap-2 ${alignment}`}>
      {!isCurrentUser && (
        <img
          src={message.sender.avatar || DEFAULT_AVATAR_URL}
          alt={message.sender.name}
          className="w-8 h-8 rounded-full object-cover"
        />
      )}
      <div
        className={`flex flex-col max-w-xs md:max-w-md ${
          isCurrentUser ? "items-end" : "items-start"
        }`}
      >
        {!isCurrentUser && (
          <p className="text-xs text-gray-400 mb-1 ml-2">
            {message.sender.name}
          </p>
        )}
        <div
          className={`px-4 py-2 rounded-2xl ${bubbleColor} ${
            isCurrentUser ? "rounded-br-none" : "rounded-bl-none"
          }`}
        >
          <p className="text-white">{message.content}</p>
        </div>
        <span className="text-xs text-gray-500 mt-1 px-1">{time}</span>
      </div>
    </div>
  );
};

export default MessageBubble;
