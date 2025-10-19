import React from "react";
import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginScreen from "./components/LoginScreen";
import SignUpScreen from "./components/SignUpScreen";
import ChatLayout from "./components/ChatLayout";
import GroupsScreen from "./components/GroupsScreen";
import ChatScreen from "./components/ChatScreen";
import GroupInfoScreen from "./components/GroupInfoScreen";
import { useAppContext } from "./hooks/useAppContext";
import AssignmentListScreen from "./components/AssignmentListScreen";
import AssignmentDetailScreen from "./components/AssignmentsDetailScreen";
import ProfileScreen from "./components/ProfileScreen";
AssignmentDetailScreen;
const App = () => {
  const {
    state: { user },
  } = useAppContext();

  return (
    <div className="bg-gray-900 text-white min-h-screen">
      <HashRouter>
        <Routes>
          <Route
            path="/login"
            element={!user ? <LoginScreen /> : <Navigate to="/chats" />}
          />
          <Route
            path="/signup"
            element={!user ? <SignUpScreen /> : <Navigate to="/chats" />}
          />
          <Route
            path="/*"
            element={user ? <ChatLayout /> : <Navigate to="/login" />}
          >
            <Route index element={<Navigate to="/chats" replace />} />
            <Route path="chats" element={<GroupsScreen />} />
            <Route path="chats/:chatId" element={<ChatScreen />} />
            <Route path="info/:chatId" element={<GroupInfoScreen />} />

            <Route path="assignments" element={<GroupsScreen />} />
            <Route
              path="assignments/:chatId"
              element={<AssignmentListScreen />}
            />
            <Route
              path="assignments/:chatId/:assignmentId"
              element={<AssignmentDetailScreen />}
            />

            <Route path="profile" element={<ProfileScreen />} />
          </Route>
        </Routes>
      </HashRouter>
    </div>
  );
};

export default App;
