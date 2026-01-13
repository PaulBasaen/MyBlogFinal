import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "./create_Client";
import "./LoginDesign.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const { data: user, error } = await supabase
      .from("accounts")
      .select("*")
      .eq("email", email)
      .single();

    if (error || !user) {
      alert("Account not found");
      return;
    }

    if (user.password !== password) {
      alert("Wrong password");
      return;
    }

    localStorage.setItem("loggedIn", "true");
    localStorage.setItem("userId", user.id);
    localStorage.setItem("firstName", user.first_name);
    localStorage.setItem("lastName", user.last_name);

    navigate("/dashboard");
  };

  return (
    <div className="WholeLogin">
      <form className="login-form" onSubmit={handleSubmit}>
        <h2>Login</h2>

        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit">Login</button>

        <div className="login-footer">
          <span>Don't have an account? </span>
          <Link to="/signup" className="login-link">
            Signup
          </Link>
        </div>
      </form>
    </div>
  );
}
