import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api, message } from "../../Config";
import Header from "../Candidatepages/Header";
import SearchLandscape from "../Candidatepages/SearchLandscape";
import { Eye, EyeOff, MailCheck, ShieldCheck } from "lucide-react";

type Props = {
  admin?: boolean;
  mode: "signin" | "signup" | "forget-password" | "reset-password";
};
export default function AuthForm({ admin = false, mode }: Props) {
  const [visible, setVisible] = useState(false);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const reset = mode === "reset-password";
  const forgot = mode === "forget-password";
  const signup = mode === "signup";
  const signin = admin ? "/signin" : "/user-signin";
  const recover = admin ? "/adminfoget" : "/candidateforget";
  const title = reset
    ? "Set a new password"
    : forgot
      ? "Reset your password"
      : signup
        ? "Create your account"
        : "Welcome back";
  const action = reset
    ? "Update password"
    : forgot
      ? "Send reset link"
      : signup
        ? "Register"
        : "Sign in";
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const token = params.get("token");
    if (reset && !token) {
      setError("Open the link from your reset email.");
      return;
    }
    const body = reset
      ? { token, [admin ? "newPassword" : "password"]: fields.password }
      : fields;
    const base = admin ? "/adminauth/" : "/candidateauth/";
    const recovery = admin ? "forgetpassword/" : "forgotcandidatepassword/";
    setError("");
    setBusy(true);
    try {
      const { data } = await api.post(
        base + (reset || forgot ? recovery : "") + mode,
        body,
      );
      if (forgot)
        setDone("Check your email for a reset link. It expires in 15 minutes.");
      else if (reset || signup)
        setDone(
          reset
            ? "Your password has been updated."
            : "Your account is ready. Sign in to continue.",
        );
      else {
        if (!data.token) throw new Error();
        localStorage.setItem(admin ? "admintoken" : "token", data.token);
        navigate(admin ? "/aboutadmin" : "/createprofile", { replace: true });
      }
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Header />
      <main className="account">
        <section className="account-scene">
          <SearchLandscape />
          <div className="eyebrow">
            {admin ? "Hiring workspace" : "Candidate workspace"}
          </div>
          <h2>
            {forgot || reset
              ? "Get back to your account."
              : admin
                ? "Find the right person for your team."
                : "Your next role starts here."}
          </h2>
          <p>
            {forgot || reset
              ? "Use the email you registered with. Reset links expire after 15 minutes."
              : admin
                ? "Publish openings, review applicants and compare interest across roles."
                : "Save jobs, find roles that fit your skills and follow every application."}
          </p>
        </section>
        <section className="panel">
          {!reset && !forgot ? (
            <nav className="switcher">
              <Link
                className={!admin ? "selected" : ""}
                to={signup ? "/user-signup" : "/user-signin"}
              >
                Job seeker
              </Link>
              <Link
                className={admin ? "selected" : ""}
                to={signup ? "/signup" : "/signin"}
              >
                Employer
              </Link>
            </nav>
          ) : (
            <div className="eyebrow">
              <ShieldCheck size={18} />
              {admin ? "Employer" : "Job seeker"}
            </div>
          )}
          <h1>{title}</h1>
          {done ? (
            <>
              <p role="status" className="success">
                <MailCheck />
                {done}
              </p>
              <Link className="primary mt-5" to={signin}>
                Sign in
              </Link>
            </>
          ) : (
            <form onSubmit={submit} className="grid gap-5">
              {signup && (
                <label>
                  Full name
                  <input
                    autoComplete="name"
                    name="name"
                    required
                    pattern=".*\S.*"
                  />
                </label>
              )}
              {!reset && (
                <label>
                  Email address
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                  />
                </label>
              )}
              {!forgot && (
                <label>
                  {reset ? "New password" : "Password"}
                  <span className="secret">
                    <input
                      name="password"
                      type={visible ? "text" : "password"}
                      minLength={6}
                      placeholder="At least 6 characters"
                      autoComplete={
                        signup || reset ? "new-password" : "current-password"
                      }
                      required
                    />
                    <button
                      type="button"
                      aria-label={visible ? "Hide password" : "Show password"}
                      onClick={() => setVisible(!visible)}
                    >
                      {visible ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </span>
                </label>
              )}
              {mode === "signin" && (
                <Link className="link justify-self-end" to={recover}>
                  Forgot password?
                </Link>
              )}
              {error && <p role="alert">{error}</p>}
              <button className="primary" disabled={busy}>
                {busy ? "Please wait…" : action}
              </button>
              {mode === "signin" ? (
                <p>
                  New here?{" "}
                  <Link
                    className="link"
                    to={admin ? "/signup" : "/user-signup"}
                  >
                    Register
                  </Link>
                </p>
              ) : (
                <Link className="link" to={signin}>
                  Back to sign in
                </Link>
              )}
            </form>
          )}
        </section>
      </main>
    </>
  );
}
