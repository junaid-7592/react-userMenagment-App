import React, { useEffect, useState } from "react";
import Navbar from "./Navbar";
import defaultAvatar from "../assets/default-avatar.png";
import { logout, setCredentials } from "../features/authSlice";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import "./Profile.css";
import { showSuccess, showError } from "../utils/toast";
import api from "../utils/api";

// Allowed image MIME types
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

function Profile() {
  const [user, setUser]         = useState(null);
  const [image, setImage]       = useState(null);
  const [preview, setPreview]   = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", email: "" });
  const [loading, setLoading]   = useState(false);

  const dispatch  = useDispatch();
  const navigate  = useNavigate();

  const fetchProfile = async () => {
    try {
      const res = await api.get("/api/users/profile");
      setUser(res.data);
      setEditForm({ name: res.data.name, email: res.data.email });
    } catch (error) {
      // If it's a 401, the api.js interceptor will handle redirecting and showing the message via Login page
      if (error.response?.status !== 401) {
        const msg = error.response?.data?.message || "Failed to load profile";
        showError(msg);
      }
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // ── Image validation ─────────────────────────────────────────────────────
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Reset preview if choosing a new file
    setPreview(null);
    setImage(file);

    // Only set preview if it's a valid image type
    if (ALLOWED_TYPES.includes(file.type)) {
      setPreview(URL.createObjectURL(file));
    }
  };

  // ── Image upload ─────────────────────────────────────────────────────────
  const handleUpload = async () => {
    if (!image) {
      showError("Please select an image first.");
      return;
    }

    // Validate type on upload click as requested
    if (!ALLOWED_TYPES.includes(image.type)) {
      showError(`Only image formats are allowed (JPEG, PNG, GIF, or WebP). Please choose a valid image file.`);
      return;
    }

    // Validate size
    const maxMB = 5;
    if (image.size > maxMB * 1024 * 1024) {
      showError(`File is too large. "${image.name}" exceeds the ${maxMB}MB limit.`);
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("profileImage", image);

      await api.put("/api/users/profile/upload", formData);

      showSuccess("Profile image updated successfully!");
      setPreview(null);
      setImage(null);
      fetchProfile();
    } catch (error) {
      if (error.response?.status !== 401) {
        const msg = error.response?.data?.message || "Image upload failed. Please try again.";
        showError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  // ── Profile info editing ─────────────────────────────────────────────────
  const handleEditSubmit = async (e) => {
    e.preventDefault();

    if (!editForm.name.trim()) {
      showError("Name field cannot be left blank.");
      return;
    }

    // Validate that the name contains at least some alphabetic characters (not just numbers)
    const nameHasLetters = /[a-zA-Z]/.test(editForm.name);
    if (!nameHasLetters) {
      showError("Please enter a valid name. Names must contain at least some letters, not just numbers.");
      return;
    }

    if (!editForm.email.trim()) {
      showError("Please provide a valid email address.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(editForm.email)) {
      showError("The email format is invalid. Please double-check your email.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.put("/api/users/profile", {
        name: editForm.name,
        email: editForm.email
      });

      // Update Redux store so Navbar/elsewhere reflects new name
      const token = localStorage.getItem("token");
      dispatch(setCredentials({ token, user: res.data.user }));

      showSuccess("Profile updated successfully!");
      setIsEditing(false);
      fetchProfile();
    } catch (error) {
      if (error.response?.status !== 401) {
        const code = error.response?.data?.code;
        const msg  = error.response?.data?.message;

        if (code === "EMAIL_TAKEN") {
          showError("That email is already in use by another account.");
        } else {
          showError(msg || "Profile update failed. Please try again.");
        }
      }
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <div className="loading-text">Loading profile…</div>;

  const imageUrl =
    preview ||
    (user.profileImage
      ? `http://localhost:5000/uploads/${user.profileImage}`
      : defaultAvatar);

  return (
    <>
      <div className="home-container">
        <Navbar />

        <div className="profile-container">
          <div className="profile-card">
            <h2>My Profile</h2>

            {/* ── Avatar ─────────────────────────────────────── */}
            <img src={imageUrl} alt="Profile" className="profile-image" />

            {/* ── Image upload ────────────────────────────────── */}
            <div className="upload-section">
              <label className="upload-label">
                <span>Choose Photo</span>
                <input
                  type="file"
                  onChange={handleImageChange}
                  style={{ display: "none" }}
                />
              </label>

              {image && !preview && (
                <div className="selected-file-name">
                  📄 {image.name}
                </div>
              )}

              {image && (
                <div className="upload-actions">
                  <button
                    className="upload-btn"
                    onClick={handleUpload}
                    disabled={loading}
                  >
                    {loading ? "Uploading…" : "Upload Photo"}
                  </button>
                  <button
                    className="cancel-btn"
                    onClick={() => { setPreview(null); setImage(null); }}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            <hr />

            {/* ── User info / edit form ────────────────────────── */}
            {isEditing ? (
              <form className="edit-form" onSubmit={handleEditSubmit}>
                <div className="form-group">
                  <label>Name</label>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    placeholder="Enter your name"
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    placeholder="Enter your email"
                  />
                </div>
                <div className="edit-actions">
                  <button type="submit" className="save-btn" disabled={loading}>
                    {loading ? "Saving…" : "Save Changes"}
                  </button>
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => {
                      setIsEditing(false);
                      setEditForm({ name: user.name, email: user.email });
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="user-info">
                <p><strong>Name:</strong> {user.name}</p>
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Role:</strong> {user.role}</p>
                <button
                  className="edit-btn"
                  onClick={() => setIsEditing(true)}
                >
                  ✏️ Edit Profile
                </button>
              </div>
            )}

            <hr />

            <button
              className="logout-btn"
              onClick={() => {
                dispatch(logout());
                navigate("/");
              }}
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default Profile;
