import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { db, auth } from "../firebase";
import { ref as dbRef, update } from "firebase/database";

export default function Profile() {
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  // HANDLE FILE
  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;

    // limit 2MB
    if (selected.size > 2 * 1024 * 1024) {
      alert("File terlalu besar! Max 2MB");
      return;
    }

    setFile(selected);

    const reader = new FileReader();
    reader.onload = (event) => {
      setPreview(event.target.result);
    };
    reader.readAsDataURL(selected);
  };

  // UPLOAD TO CLOUDINARY
  const uploadProfile = async () => {
    if (!file) return;

    setLoading(true);
    setProgress(10);

    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", "chat-profile"); // pastiin ini sama

    try {
      setProgress(30);

      const res = await fetch(
        "https://api.cloudinary.com/v1_1/de9bhugsj/image/upload",
        {
          method: "POST",
          body: data,
        }
      );

      setProgress(70);

      const result = await res.json();

      if (!res.ok || !result.secure_url) {
        throw new Error("Upload failed");
      }

      const url = result.secure_url;

      // save ke firebase realtime db
      await update(dbRef(db, "users/" + auth.currentUser.uid), {
        email: auth.currentUser.email,
        photoURL: url,
      });

      setProgress(100);
      setPreview(url);

      alert("Upload sukses!");

      // redirect ke chat (smooth)
      setTimeout(() => {
        navigate("/chat");
      }, 800);

    } catch (err) {
      console.log(err);
      alert("Upload gagal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ textAlign: "center" }}>

        <h1 className="title">Profile</h1>

        <p style={{ color: "#94a3b8", marginBottom: 15 }}>
          {auth.currentUser?.email}
        </p>

        {/* AVATAR PREVIEW */}
        <div style={{ marginBottom: 20 }}>
          <img
            src={
              preview ||
              "https://ui-avatars.com/api/?name=User&background=4f46e5&color=fff"
            }
            alt="profile"
            style={{
              width: 100,
              height: 100,
              borderRadius: "50%",
              objectFit: "cover",
              border: "3px solid #4f46e5",
            }}
          />
        </div>

        {/* FILE INPUT */}
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{
            width: "100%",
            marginBottom: 15,
            color: "white",
          }}
        />

        {/* UPLOAD BUTTON */}
        <button
          className="button"
          onClick={uploadProfile}
          disabled={loading}
          style={{
            width: "100%",
            opacity: loading ? 0.6 : 1,
          }}
        >
          {loading ? "Uploading..." : "Upload Photo"}
        </button>

        {/* BACK BUTTON */}
        <button
          onClick={() => navigate("/chat")}
          className="button"
          style={{
            width: "100%",
            marginTop: 10,
            background: "#64748b",
          }}
        >
          Back to Chat
        </button>

        {/* PROGRESS */}
        {loading && (
          <p style={{ color: "#94a3b8", marginTop: 10 }}>
            Uploading... {progress}%
          </p>
        )}

      </div>
    </div>
  );
}