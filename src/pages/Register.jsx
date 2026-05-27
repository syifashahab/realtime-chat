import { useState } from "react";

import {
  createUserWithEmailAndPassword
} from "firebase/auth";

import { auth } from "../firebase";

import {
  useNavigate,
  Link
} from "react-router-dom";

export default function Register() {

  const [email, setEmail] = useState("");

  const [password, setPassword] =
    useState("");

  const navigate = useNavigate();

  const handleRegister = async () => {

    try {

      await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      alert("Register berhasil");

      navigate("/");

    } catch (error) {

      alert(error.message);
    }
  };

  return (
  <div className="container">

  <div className="card">

      <h1 className="title">
        Register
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
        onClick={handleRegister}
      >
        Register
      </button>

      <p className="link">

        Sudah punya akun?

        <Link to="/">
          Login
        </Link>

      </p>

    </div>

  </div>
);

}