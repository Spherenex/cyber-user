import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  createUserWithEmailAndPassword,
  updateProfile
} from "firebase/auth";
import { ref, set, serverTimestamp } from "firebase/database";
import { auth, db } from "../firebase";
import "../styles/auth.css";

const Register = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const { user } = await createUserWithEmailAndPassword(
        auth,
        form.email.trim(),
        form.password
      );
      // Optional displayName
      await updateProfile(user, { displayName: form.name });

      // Save profile to Realtime DB
      await set(ref(db, `users/${user.uid}`), {
        uid: user.uid,
        name: form.name || "",
        email: user.email,
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp()
      });

      navigate("/dashboard");
    } catch (e2) {
      setErr(e2.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={onSubmit}>
        <h2>Create Account</h2>
        {err && <div className="error">{err}</div>}

        <label htmlFor="name">Name</label>
        <input id="name" name="name" onChange={onChange} value={form.name} placeholder="Your name" />

        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" onChange={onChange} value={form.email} placeholder="you@example.com" required />

        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" onChange={onChange} value={form.password} placeholder="Min 6 characters" required />

        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Creating..." : "Register"}
        </button>

        <p className="switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
};

export default Register;
