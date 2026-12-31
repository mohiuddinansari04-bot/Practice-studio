import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { setSession } = useAuth();
  const navigate = useNavigate();

  async function submit(event: FormEvent) {
    event.preventDefault();
    // setLoading(true);
    //    setError("");
    try {
      const result = await apiRequest<{ token: string; user: Parameters<typeof setSession>[1] }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      setSession(result.token, result.user);
      navigate("/", { replace: true });
    } catch (caught) {
      // setError(caught instanceof Error ? caught.message : "Login failed");
    } finally {
        // setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-brand">
        <div className="brand-mark">EA</div>
        <h1>EduManage AI</h1>
        <p>School and business administration in one secure workspace.</p>
      </section>
      <section className="auth-card">
        <form onSubmit={submit}>
          <p className="eyebrow">Welcome back</p>
          <h2>Sign in to your account</h2>
          {/* {error && <div className="alert error">{error}</div>} */}
          <label>Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
           <button className="primary-button" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
          <p className="auth-switch">New school? <Link to="/register">Create an account</Link></p>
        </form>
      </section>
    </main>
  );
}
//nothing here
