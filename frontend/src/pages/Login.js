import { useState } from "react";
import API from "../api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const login = async () => {
    const res = await API.post("/auth/login", { email, password });
    localStorage.setItem("token", res.data.token);

    // простая логика ролей
    if (email === "manager") {
      window.location.href = "/manager";
    } else {
      window.location.href = "/employee";
    }
  };

  const googleLogin = () => {
    window.location.href = "http://localhost:3000/auth/google";
  };

  return (
    <div>
      <h2>Login</h2>
      <input placeholder="email" onChange={(e) => setEmail(e.target.value)} />
      <input
        type="password"
        placeholder="password"
        onChange={(e) => setPassword(e.target.value)}
      />

      <button onClick={login}>Login</button>
      <button onClick={googleLogin}>Login with Google</button>

      <br />
      <a href="/register">Register</a>
    </div>
  );
}
