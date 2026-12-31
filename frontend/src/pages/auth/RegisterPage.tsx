import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

export default function RegisterPage() {
  const [schoolName, setSchoolName] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { setSession } = useAuth();
  const navigate = useNavigate();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await apiRequest<{ token: string; user: Parameters<typeof setSession>[1] }>("/auth/register", {
        method: "POST",
        body: JSON.stringify({ schoolName, name, email, password })
      });
      setSession(result.token, result.user);
      navigate("/", { replace: true });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-brand">
        <div className="brand-mark">EA</div>
        <h1>EduManage AI</h1>
        <p>Create a secure, isolated workspace for your school.</p>
      </section>
      <section className="auth-card">
        <form onSubmit={submit}>
          <p className="eyebrow">Get started</p>
          <h2>Create school account</h2>
          {error && <div className="alert error">{error}</div>}
          <label>School name<input autoComplete="organization" value={schoolName} onChange={(event) => setSchoolName(event.target.value)} required /></label>
          <label>Administrator name<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required /></label>
          <label>Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>Password<input type="password" autoComplete="new-password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          <button className="primary-button" disabled={loading}>{loading ? "Creating account..." : "Create account"}</button>
          <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
        </form>
      </section>
    </main>
  );
}
