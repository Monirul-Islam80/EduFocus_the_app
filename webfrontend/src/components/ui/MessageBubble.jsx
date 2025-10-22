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

  const isImage = message.fileType?.startsWith("image/");
  const formatFileSize = (bytes) => {
    if (!bytes) return "";
    if (bytes < 1024) return bytes + " Bytes";
    if (bytes < 1048576) return (bytes / 1024).toFixed(2) + " KB";
    return (bytes / 1048576).toFixed(2) + " MB";
  };

  return (
    <div className={`flex items-end gap-2 ${alignment}`}>
      {!isCurrentUser && (
        <img
          src={message.sender.avatar || DEFAULT_AVATAR_URL}
          alt={message.sender.name}
          className="w-8 h-8 rounded-full object-cover self-start"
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
          {isImage && message.fileUrl && (
            <a href={message.fileUrl} target="_blank" rel="noopener noreferrer">
              <img
                src={message.fileUrl}
                alt={message.fileName || "attachment"}
                className="rounded-lg my-1 max-w-full h-auto"
              />
            </a>
          )}
          {!isImage && message.fileUrl && (
            <div className="my-1 p-2 bg-black/20 rounded-lg flex items-center gap-3">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-8 w-8 text-gray-300 shrink-0"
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
              <div className="flex-1 overflow-hidden">
                <a
                  href={message.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium hover:underline break-words"
                >
                  {message.fileName}
                </a>
                <p className="text-xs text-gray-300">
                  {formatFileSize(message.fileSize)}
                </p>
              </div>
            </div>
          )}
          {message.content && <p className="text-white">{message.content}</p>}
        </div>
        <span className="text-xs text-gray-500 mt-1 px-1">{time}</span>
      </div>
    </div>
  );
};

export default MessageBubble;
