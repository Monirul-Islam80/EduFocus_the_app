import React, { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppContext } from "../hooks/useAppContext";
import {
  API_URL,
  CLOUDINARY_URL,
  CLOUDINARY_UPLOAD_PRESET,
} from "../constants";
import Spinner from "./ui/Spinner";
import defaultavatar from "../assets/default-avatar.webp";
const SignUpScreen = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cPassword, setCPassword] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(defaultavatar);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { dispatch } = useAppContext();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const postAvatar = async () => {
    if (!avatarFile) return null;

    const formData = new FormData();
    formData.append("file", avatarFile);
    formData.append("upload_preset", "edufocus_img");

    try {
      const response = await fetch(
        "https://api.cloudinary.com/v1_1/soumiks/image/upload",
        {
          method: "POST",
          body: formData,
        }
      );
      const data = await response.json();
      return data.secure_url || null;
    } catch (err) {
      console.error("Error uploading avatar:", err);
      return null;
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !cPassword) {
      setError("Please fill in all fields.");
      return;
    }
    if (password !== cPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    setIsLoading(true);

    try {
      let uploadedAvatarUrl = null;
      if (avatarFile) {
        uploadedAvatarUrl = await postAvatar();
        if (!uploadedAvatarUrl) {
          setError("Failed to upload avatar. Please try again.");
          setIsLoading(false);
          return;
        }
      }

      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          avatar: uploadedAvatarUrl,
        }),
      });
      const data = await response.json();

      if (response.ok) {
        alert(
          "Verification Required! Please check your email to verify your account."
        );
        dispatch({
          type: "SET_USER",
          payload: { ...data.user, token: data.token },
        });
        navigate("/");
      } else {
        setError(data.error || "Sign up failed. Please try again.");
      }
    } catch (err) {
      console.error("Sign up error:", err);
      setError("An unexpected error occurred. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900 px-4  w-[100vw]">
      <div className="w-full max-w-md p-8 space-y-6 bg-gray-800 rounded-2xl shadow-lg border border-gray-700">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white">Create Account</h1>
          <p className="text-gray-400">Join EduFocus today!</p>
        </div>

        <div className="flex flex-col items-center space-y-4">
          <img
            src={avatarPreview}
            alt="Avatar"
            className="w-24 h-24 rounded-full object-cover border-2 border-gray-600"
          />
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageChange}
            accept="image/*"
            className="hidden"
          />
          <div className="flex space-x-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 text-xs font-medium text-white bg-gray-700 border border-gray-600 rounded-md hover:bg-gray-600 transition"
            >
              Upload Photo
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageChange}
              accept="image/*"
              capture="user"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 text-xs font-medium text-white bg-gray-700 border border-gray-600 rounded-md hover:bg-gray-600 transition"
            >
              Take Photo
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 text-sm text-red-200 bg-red-800/50 border border-red-700 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSignUp} className="space-y-4">
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="password"
            placeholder="Confirm Password"
            value={cPassword}
            onChange={(e) => setCPassword(e.target.value)}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[#7a659dff] hover:bg-[#8971b1] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#d5bbff] focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? <Spinner /> : "Sign Up"}
          </button>
        </form>

        <p className="text-sm text-center text-gray-400">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-blue-500 hover:text-blue-400"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default SignUpScreen;
