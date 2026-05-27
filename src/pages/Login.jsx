import { useState } from "react";

import {
  signInWithEmailAndPassword
} from "firebase/auth";

import { auth, db } from "../firebase";

import {
  ref,
  update
} from "firebase/database";

import {
  useNavigate,
  Link
} from "react-router-dom";

export default function Login() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleLogin = async () => {

    try {

    const userCredential =
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      await update(
         ref(db, `users/${userCredential.user.uid}`),
         {
            isOnline: true
        }
    );

      alert("Login berhasil");

      navigate("/chat");

    } catch (error) {
      alert(error.message);
    }
  };

  const handleLogout = async () => {

  await update(
    ref(
      db,
      `users/${auth.currentUser.uid}`
    ),
    {
      isOnline: false
    }
  );

  await signOut(auth);

  window.location.href = "/";
};

  return (
  <div className="container">

    <div className="card">

      <h1 className="title">
        Login
      </h1>

      <input
        className="input"
        type="email"
        placeholder="Email"
        onChange={(e) =>
          setEmail(e.target.value)
        }
      />

      <input
        className="input"
        type="password"
        placeholder="Password"
        onChange={(e) =>
          setPassword(e.target.value)
        }
      />

      <button
        className="button"
        style={{ width: "100%" }}
        onClick={handleLogin}
      >
        Login
      </button>

      <p className="link">

        Belum punya akun?

        <Link to="/register">
          Register
        </Link>

      </p>

    </div>

  </div>
);

}