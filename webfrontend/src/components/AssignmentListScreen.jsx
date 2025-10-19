import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAppContext } from "../hooks/useAppContext";
import { Assignment } from "../types";
import { API_URL } from "../constants";
import Spinner from "./ui/Spinner";

const CreateAssignmentModal = ({
  isOpen,
  onClose,
  chatId,
  onAssignmentCreated,
}) => {
  const { state } = useAppContext();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !deadline) {
      setError("Title and Deadline are required.");
      return;
    }
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/assignment/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${state.user?.token}`,
        },
        body: JSON.stringify({
          chatId,
          title,
          description,
          deadline,
          type: "standard",
        }),
      });

      if (response.ok) {
        const newAssignment = await response.json();
        onAssignmentCreated(newAssignment);
        onClose();
      } else {
        const data = await response.json();
        setError(data.error || "Failed to create assignment");
      }
    } catch (err) {
      setError("An unexpected error occurred.");
      console.log(err);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md border border-gray-700">
        <h2 className="text-xl font-bold mb-4">Create New Assignment</h2>
        {error && <p className="text-red-400 mb-4">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <textarea
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={4}
          ></textarea>
          <input
            type="datetime-local"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 rounded-md"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 bg-blue-600 rounded-md flex items-center"
            >
              {isLoading ? <Spinner /> : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const AssignmentListScreen = () => {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const { state } = useAppContext();
  const { user, chats } = state;
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const currentChat = chats.find((c) => c.id === chatId);

  useEffect(() => {
    const fetchAssignments = async () => {
      if (!chatId || !user?.token) return;
      setLoading(true);
      try {
        const response = await fetch(`${API_URL}/api/assignment/${chatId}`, {
          headers: { Authorization: `Bearer ${user.token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setAssignments(data);
        }
      } catch (error) {
        console.error("Error fetching assignments:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAssignments();
  }, [chatId, user?.token]);

  const handleAssignmentCreated = (newAssignment) => {
    setAssignments((prev) => [newAssignment, ...prev]);
  };

  return (
    <div className="flex-1 flex flex-col bg-gray-900">
      <header className="flex items-center justify-between p-4 bg-gray-800 border-b border-gray-700">
        <div className="flex items-center">
          <button
            onClick={() => navigate("/assignments")}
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
          <h2 className="text-lg font-semibold">
            Assignments for {currentChat?.name}
          </h2>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
        >
          Create Assignment
        </button>
      </header>
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <Spinner />
          </div>
        ) : assignments.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {assignments.map((assignment) => (
              <Link
                to={`/assignments/${chatId}/${assignment.id}`}
                key={assignment.id}
                className="block bg-gray-800 p-4 rounded-lg border border-gray-700 hover:border-blue-500 transition"
              >
                <h3 className="font-bold text-lg mb-2">{assignment.title}</h3>
                <p className="text-sm text-gray-400 mb-4 line-clamp-2">
                  {assignment.description}
                </p>
                <p className="text-xs text-gray-500">
                  Deadline: {new Date(assignment.deadline).toLocaleString()}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-500 mt-10">
            No assignments found for this group.
          </div>
        )}
      </div>
      <CreateAssignmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        chatId={chatId}
        onAssignmentCreated={handleAssignmentCreated}
      />
    </div>
  );
};

export default AssignmentListScreen;
