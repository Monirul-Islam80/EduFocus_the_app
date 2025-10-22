import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAppContext } from "../hooks/useAppContext";
import { Assignment, Submission } from "../types";
import { API_URL, DEFAULT_AVATAR_URL } from "../constants";
import Spinner from "./ui/Spinner";

const AssignmentDetailScreen = () => {
  const { chatId, assignmentId } = useParams();

  console.log("====================================");
  console.log(chatId, useParams());
  console.log("====================================");
  const navigate = useNavigate();
  const { state } = useAppContext();
  const [assignment, setAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [marks, setMarks] = useState("");
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(true);
  const [isGrading, setIsGrading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!assignmentId || !state.user?.token) return;
      setLoading(true);
      try {
        const [assignmentRes, submissionsRes] = await Promise.all([
          fetch(`${API_URL}/api/assignment/details/${assignmentId}`, {
            headers: { Authorization: `Bearer ${state.user.token}` },
          }),
          fetch(`${API_URL}/api/assignment/${assignmentId}/all/submissions`, {
            headers: { Authorization: `Bearer ${state.user.token}` },
          }),
        ]);

        if (assignmentRes.ok) setAssignment(await assignmentRes.json());
        if (submissionsRes.ok) {
          const subs = await submissionsRes.json();
          setSubmissions(subs);
          if (subs.length > 0) {
            setSelectedSubmission(subs[0]);
          }
        }
      } catch (error) {
        console.error("Error fetching assignment details:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [assignmentId, state.user?.token]);

  useEffect(() => {
    if (selectedSubmission) {
      setMarks(selectedSubmission.marks?.toString() || "");
      setFeedback(selectedSubmission.feedback || "");
    }
  }, [selectedSubmission]);

  const handleMarkSubmission = async (e) => {
    e.preventDefault();
    if (!selectedSubmission || isGrading) return;
    setIsGrading(true);
    try {
      const response = await fetch(`${API_URL}/api/assignment/mark`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${state.user?.token}`,
        },
        body: JSON.stringify({
          submissionId: selectedSubmission.id,
          marks: parseInt(marks),
          feedback,
        }),
      });
      if (response.ok) {
        const updatedSubmission = await response.json();
        setSubmissions((subs) =>
          subs.map((s) =>
            s.id === updatedSubmission.id ? updatedSubmission : s
          )
        );
        setSelectedSubmission(updatedSubmission);
      }
    } catch (error) {
      console.error("Error marking submission:", error);
    } finally {
      setIsGrading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex justify-center items-center">
        <Spinner />
      </div>
    );
  }
  if (!assignment) {
    return (
      <div className="flex-1 flex justify-center items-center">
        Assignment not found.
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-gray-900 overflow-hidden">
      <header className="shrink-0 flex items-center justify-between p-4 bg-gray-800 border-b border-gray-700">
        <div className="flex items-center">
          <button
            onClick={() => navigate(`/assignments/${chatId}`)}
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
          <div>
            <h2 className="text-lg font-semibold">{assignment.title}</h2>
            <p className="text-xs text-gray-400">
              Deadline: {new Date(assignment.deadline).toLocaleString()}
            </p>
          </div>
        </div>
      </header>
      <div className="flex-1 flex overflow-hidden">
        <aside className="w-1/3 border-r border-gray-700 overflow-y-auto">
          <h3 className="p-4 font-semibold border-b border-gray-700 sticky top-0 bg-gray-800">
            {submissions.length} Submissions
          </h3>
          <ul>
            {submissions.map((sub) => (
              <li
                key={sub.id}
                onClick={() => setSelectedSubmission(sub)}
                className={`flex items-center p-3 cursor-pointer border-l-4 ${
                  selectedSubmission?.id === sub.id
                    ? "bg-gray-700/50 border-blue-500"
                    : "border-transparent hover:bg-gray-700/30"
                }`}
              >
                <img
                  src={sub.user?.avatar || DEFAULT_AVATAR_URL}
                  alt={sub.user.name}
                  className="w-10 h-10 rounded-full mr-3"
                />
                <div className="flex-1">
                  <p className="font-semibold">{sub.user.name}</p>
                  <p
                    className={`text-sm ${
                      sub.status === "Graded"
                        ? "text-green-400"
                        : "text-yellow-400"
                    }`}
                  >
                    {sub.status}
                  </p>
                </div>
                {sub.marks && (
                  <span className="font-bold text-lg">{sub.marks}</span>
                )}
              </li>
            ))}
          </ul>
        </aside>
        <section className="flex-1 flex flex-col overflow-y-auto">
          {selectedSubmission ? (
            <div className="flex-1 flex flex-col">
              <div className="p-6 border-b border-gray-700">
                <h3 className="text-xl font-bold mb-1">
                  {selectedSubmission.user.name}'s Submission
                </h3>
                <p className="text-sm text-gray-400">
                  Submitted at:{" "}
                  {new Date(selectedSubmission.submittedAt).toLocaleString()}
                </p>
              </div>
              <div className="p-6 flex-1 overflow-y-auto">
                {selectedSubmission.text && (
                  <p className="whitespace-pre-wrap bg-gray-800 p-4 rounded-md">
                    {selectedSubmission.text}
                  </p>
                )}
                {selectedSubmission.fileUrl && (
                  <a
                    href={selectedSubmission.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:underline"
                  >
                    View Attachment
                  </a>
                )}
                {!selectedSubmission.text && !selectedSubmission.fileUrl && (
                  <p className="text-gray-500">No content submitted.</p>
                )}
              </div>
              <form
                onSubmit={handleMarkSubmission}
                className="p-6 border-t border-gray-700 bg-gray-800 space-y-4"
              >
                <h3 className="font-semibold">Grade Submission</h3>
                <div className="flex items-center space-x-4">
                  <input
                    type="number"
                    placeholder="Marks"
                    value={marks}
                    onChange={(e) => setMarks(e.target.value)}
                    className="w-32 px-4 py-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <textarea
                    placeholder="Feedback"
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    className="flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={2}
                  ></textarea>
                </div>
                <button
                  type="submit"
                  disabled={isGrading}
                  className="w-full py-2 bg-blue-600 rounded-md hover:bg-blue-700 transition flex justify-center items-center"
                >
                  {isGrading ? <Spinner /> : "Save Grade"}
                </button>
              </form>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              <p>Select a submission to view details</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default AssignmentDetailScreen;
