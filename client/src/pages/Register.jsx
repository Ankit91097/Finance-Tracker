import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { registerUser } from "../features/authSlice";
import { useNavigate, Link } from "react-router";

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
    profilePicture: null,
  });

  const [preview, setPreview] = useState(null);
  const [formError, setFormError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "profilePicture") {
      const file = files[0];
      setForm({ ...form, profilePicture: file });

      if (file) {
        setPreview(URL.createObjectURL(file));
      }
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const validate = () => {
    if (!form.fullName || !form.email || !form.password) {
      return "All required fields must be filled";
    }
    if (form.password.length < 6) {
      return "Password must be at least 6 characters";
    }
    if (form.username && form.username.length < 3) {
      return "Username must be at least 3 characters";
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validate();
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setFormError("");

    const formData = new FormData();
    Object.keys(form).forEach((key) => {
      if (form[key]) formData.append(key, form[key]);
    });

    const res = await dispatch(registerUser(formData));

    if (res.meta.requestStatus === "fulfilled") {
      navigate("/");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-blue-100 to-purple-200 px-4">
      <div className="w-full max-w-md bg-white/80 backdrop-blur-lg border border-gray-200 rounded-3xl shadow-2xl p-8">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">
          Create Account
        </h2>

        {(error || formError) && (
          <div className="mb-4 text-red-500 text-sm text-center">
            {error || formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Profile Image */}
          <div className="flex flex-col items-center">
            {preview ? (
              <img
                src={preview}
                alt="preview"
                className="w-24 h-24 rounded-full object-cover mb-2 border-4 border-white shadow"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center mb-2 text-xl">
                👤
              </div>
            )}

            <label className="cursor-pointer text-sm text-blue-600 hover:underline">
              Upload Photo
              <input
                type="file"
                name="profilePicture"
                accept="image/*"
                onChange={handleChange}
                className="hidden"
              />
            </label>
          </div>

          {/* Inputs */}
          {[
            { name: "fullName", label: "Full Name *", type: "text" },
            { name: "username", label: "Username", type: "text" },
            { name: "email", label: "Email *", type: "email" },
          ].map((field) => (
            <div key={field.name}>
              <label className="block text-sm text-gray-600 mb-1">
                {field.label}
              </label>
              <input
                type={field.type}
                name={field.name}
                value={form[field.name]}
                onChange={handleChange}
                placeholder={`Enter ${field.name}`}
                className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-400 outline-none transition"
              />
            </div>
          ))}

          {/* Password */}
          <div className="relative">
            <label className="block text-sm text-gray-600 mb-1">
              Password *
            </label>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter password"
              className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-400 outline-none pr-16"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-[38px] text-sm text-blue-500"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          {/* Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-2.5 rounded-xl font-medium hover:opacity-90 transition"
          >
            {loading ? "Creating..." : "Register"}
          </button>
        </form>

        <p className="text-sm text-center text-gray-600 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-600 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;