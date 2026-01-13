import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "./create_Client";
import "./SignupDesign.css";

export default function Signup() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const { data: newUser, error } = await supabase
      .from("accounts")
      .insert([
        {
          first_name: firstName,
          last_name: lastName,
          email: email,
          password: password,
        },
      ])
      .select()
      .single(); 

    if (error || !newUser) {
      alert("Signup failed: " + (error?.message || ""));
      return;
    }

    
    localStorage.setItem("loggedIn", "true");
    localStorage.setItem("userId", newUser.id);
    localStorage.setItem("firstName", newUser.first_name);
    localStorage.setItem("lastName", newUser.last_name);

    navigate("/dashboard"); 
  };

  return (
    <div className="WholeSignup">
      <form className="signup-form" onSubmit={handleSubmit}>
        <h2>Signup</h2>

        <label>First Name</label>
        <input
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          required
        />

        <label>Last Name</label>
        <input
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          required
        />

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

        <button type="submit">Signup</button>
      </form>

      <div className="signup-container">
        <span>If you already have an account, </span>
        <Link to="/" className="signup-link">
          Log In
        </Link>
      </div>
    </div>
  );
}
