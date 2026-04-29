import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import authService from "../services/authService";
import { getCurrentUser } from "../features/authSlice";

const Profile = () => {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((s) => s.auth);

  const [profileForm, setProfileForm] = useState({ fullName: user?.fullName || "", username: user?.username || "" });
  const [profilePicture, setProfilePicture] = useState(null);
  const [preview, setPreview] = useState(user?.profilePicture?.url || null);
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);

  const [pwForm, setPwForm] = useState({ password: "", confirmPassword: "" });
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) { setProfilePicture(file); setPreview(URL.createObjectURL(file)); }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!profileForm.fullName) { setProfileErr("Full name is required"); return; }
    setProfileErr(""); setProfileMsg(""); setProfileLoading(true);
    try {
      const fd = new FormData();
      fd.append("fullName", profileForm.fullName);
      if (profileForm.username) fd.append("username", profileForm.username);
      if (profilePicture) fd.append("profilePicture", profilePicture);
      await authService.updateProfile(null, fd);
      await dispatch(getCurrentUser());
      setProfileMsg("Profile updated successfully!");
      setProfilePicture(null);
    } catch (err) {
      setProfileErr(err.response?.data?.message || "Failed to update profile");
    } finally { setProfileLoading(false); }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!pwForm.password) { setPwErr("Password is required"); return; }
    if (pwForm.password !== pwForm.confirmPassword) { setPwErr("Passwords do not match"); return; }
    if (pwForm.password.length < 6) { setPwErr("Password must be at least 6 characters"); return; }
    setPwErr(""); setPwMsg(""); setPwLoading(true);
    try {
      await authService.resetPassword(null, { password: pwForm.password, confirmPassword: pwForm.confirmPassword });
      setPwMsg("Password changed successfully!");
      setPwForm({ password: "", confirmPassword: "" });
    } catch (err) {
      setPwErr(err.response?.data?.message || "Failed to change password");
    } finally { setPwLoading(false); }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Profile</h1>
        <p className="text-sm text-gray-500 mt-0.5">Manage your account details</p>
      </div>

      {/* Profile Info */}
      <div className="bg-white/80 backdrop-blur-lg rounded-2xl border border-gray-200 shadow-sm p-6 space-y-5">
        <h2 className="text-base font-semibold text-gray-700">Personal Information</h2>

        {/* Avatar */}
        <div className="flex items-center gap-5">
          <label htmlFor="avatarInput" className="cursor-pointer group relative">
            {preview ? (
              <img src={preview} alt="avatar" className="w-20 h-20 rounded-full object-cover border-4 border-indigo-100 shadow" />
            ) : (
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-200 to-blue-300 flex items-center justify-center text-3xl font-bold text-indigo-700 border-4 border-indigo-100 shadow">
                {user?.fullName?.charAt(0)?.toUpperCase() || "U"}
              </div>
            )}
            <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-xs font-medium">
              Change
            </div>
          </label>
          <input id="avatarInput" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          <div>
            <p className="text-sm font-semibold text-gray-700">{user?.fullName}</p>
            <p className="text-xs text-gray-400">{user?.email}</p>
            <p className="text-xs text-blue-500 mt-1 cursor-pointer" onClick={() => document.getElementById("avatarInput").click()}>
              Upload new photo
            </p>
          </div>
        </div>

        <form onSubmit={handleProfileSubmit} className="space-y-4">
          {profileErr && <div className="px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">{profileErr}</div>}
          {profileMsg && <div className="px-3 py-2 bg-green-50 border border-green-200 rounded-lg text-green-600 text-sm">{profileMsg}</div>}

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Full Name *</label>
            <input type="text" value={profileForm.fullName} onChange={e => setProfileForm({...profileForm, fullName:e.target.value})}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Username</label>
            <input type="text" value={profileForm.username} onChange={e => setProfileForm({...profileForm, username:e.target.value})}
              placeholder="optional"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Email Address</label>
            <input type="email" value={user?.email || ""} readOnly
              className="w-full px-4 py-2.5 border border-gray-100 rounded-xl text-sm bg-gray-50 text-gray-400 cursor-not-allowed" />
            <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
          </div>
          <button type="submit" disabled={profileLoading}
            className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold rounded-xl hover:opacity-90 transition disabled:opacity-60 text-sm">
            {profileLoading ? "Saving…" : "Save Changes"}
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="bg-white/80 backdrop-blur-lg rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
        <h2 className="text-base font-semibold text-gray-700">Change Password</h2>
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          {pwErr && <div className="px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">{pwErr}</div>}
          {pwMsg && <div className="px-3 py-2 bg-green-50 border border-green-200 rounded-lg text-green-600 text-sm">{pwMsg}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">New Password</label>
            <div className="relative">
              <input type={showPw ? "text" : "password"} value={pwForm.password}
                onChange={e => setPwForm({...pwForm, password:e.target.value})}
                placeholder="Min. 6 characters"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-400 pr-12" />
              <button type="button" onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm">
                {showPw ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Confirm Password</label>
            <input type={showPw ? "text" : "password"} value={pwForm.confirmPassword}
              onChange={e => setPwForm({...pwForm, confirmPassword:e.target.value})}
              placeholder="Repeat password"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-400" />
          </div>
          <button type="submit" disabled={pwLoading}
            className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold rounded-xl hover:opacity-90 transition disabled:opacity-60 text-sm">
            {pwLoading ? "Updating…" : "Change Password"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
