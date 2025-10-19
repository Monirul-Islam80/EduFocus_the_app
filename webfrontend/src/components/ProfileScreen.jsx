import React from "react";
import { useAppContext } from "../hooks/useAppContext";
import { DEFAULT_AVATAR_URL } from "../constants";

const ProfileScreen = () => {
  const { state } = useAppContext();
  const { user } = state;

  if (!user) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-900">
        <p>User not found.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-gray-900 p-6">
      <div className="w-full max-w-sm bg-gray-800 rounded-2xl shadow-lg border border-gray-700 p-8 text-center">
        <img
          src={user.avatar || DEFAULT_AVATAR_URL}
          alt="Profile Avatar"
          className="w-32 h-32 rounded-full object-cover mx-auto mb-6 border-4 border-gray-600"
        />
        <h1 className="text-3xl font-bold text-white mb-2">{user.name}</h1>
        <p className="text-md text-gray-400 mb-6">{user.email}</p>

        <div className="space-y-4 text-left">
          <div>
            <label className="text-sm font-medium text-gray-500">Role</label>
            <p className="text-lg text-white capitalize">
              {user.role || "Teacher"}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">User ID</label>
            <p className="text-lg text-white break-all">{user.id}</p>
          </div>
        </div>

        <button className="mt-8 w-full py-3 px-4 border border-gray-600 rounded-lg text-sm font-medium text-white bg-gray-700 hover:bg-gray-600 transition-colors">
          Edit Profile
        </button>
      </div>
    </div>
  );
};

export default ProfileScreen;
