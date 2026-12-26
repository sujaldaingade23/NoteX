import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import toast from "react-hot-toast";
import {
  EyeIcon,
  EyeOffIcon,
  LoaderIcon,
  LockIcon,
  MailIcon,
  UserIcon,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_BASE =
  import.meta.env.MODE === "development" ? "http://localhost:5001/api" : "/api";

const AuthPage = () => {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState(() => {
    const oauthError = new URLSearchParams(window.location.search).get("error");
    return oauthError ? "Social sign-in failed. Please try again." : "";
  });
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === "register";

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("error")) {
      toast.error("Social sign-in failed");
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMsg("");
    setShowPassword(false);
  };

  const handleOAuth = (provider) => {
    window.location.href = `${API_BASE}/auth/${provider}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    if (isRegister && cleanName.length < 2) {
      setErrorMsg("Name must be at least 2 characters.");
      return;
    }
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      if (isRegister) {
        await register(cleanName, cleanEmail, password);
        toast.success("Account created! Welcome to NoteX");
      } else {
        await login(cleanEmail, password);
        toast.success("Welcome back!");
      }
      navigate("/", { replace: true });
    } catch (error) {
      const serverMsg =
        error.response?.data?.message ||
        (error.response?.status === 429
          ? "Too many attempts. Please wait a moment and try again."
          : "Unable to connect to server. Please check that the backend is running.");
      setErrorMsg(serverMsg);
      toast.error(serverMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="card w-full max-w-md bg-base-100/95 border border-success/25 shadow-2xl"
      >
        <div className="card-body p-6 sm:p-8">
          <div className="flex flex-col items-center text-center mb-4">
            <div className="flex items-center gap-2.5 mb-1">
              <img src="/logo.svg" alt="NoteX logo" className="w-9 h-9 rounded-lg" />
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-wide bg-gradient-to-r from-emerald-500 via-green-500 to-teal-400 bg-clip-text text-transparent">
                NoteX
              </h1>
            </div>
            <p className="text-sm text-base-content/70">
              {isRegister ? "Create your NoteX account" : "Sign in to your notes"}
            </p>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-base-200 mb-4">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`btn btn-sm border-0 outline-none ${
                !isRegister ? "btn-success" : "btn-ghost"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`btn btn-sm border-0 outline-none ${
                isRegister ? "btn-success" : "btn-ghost"
              }`}
            >
              Register
            </button>
          </div>

          {errorMsg && (
            <div className="alert alert-error py-2.5 px-3 text-sm mb-3">
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence initial={false}>
              {isRegister && (
                <motion.div
                  key="name-field"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <label className="label pb-1">
                    <span className="label-text text-sm">Full Name</span>
                  </label>
                  <div className="flex items-center gap-2.5 input input-bordered w-full focus-within:outline-none focus-within:border-success">
                    <UserIcon className="size-4 text-base-content/50 shrink-0" />
                    <input
                      type="text"
                      placeholder="Your name"
                      autoComplete="name"
                      className="w-full bg-transparent outline-none focus:outline-none"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required={isRegister}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label className="label pb-1">
                <span className="label-text text-sm">Email</span>
              </label>
              <div className="flex items-center gap-2.5 input input-bordered w-full focus-within:outline-none focus-within:border-success">
                <MailIcon className="size-4 text-base-content/50 shrink-0" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full bg-transparent outline-none focus:outline-none"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className="label pb-1">
                <span className="label-text text-sm">Password</span>
              </label>
              <div className="flex items-center gap-2.5 input input-bordered w-full focus-within:outline-none focus-within:border-success">
                <LockIcon className="size-4 text-base-content/50 shrink-0" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  className="w-full bg-transparent outline-none focus:outline-none"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-base-content/50 hover:text-base-content outline-none"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOffIcon className="size-4" />
                  ) : (
                    <EyeIcon className="size-4" />
                  )}
                </button>
              </div>
            </div>

            <motion.button
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={submitting}
              className="btn btn-success w-full mt-2 gap-2 outline-none"
            >
              {submitting && <LoaderIcon className="size-4 animate-spin" />}
              <span>
                {submitting
                  ? isRegister
                    ? "Creating account..."
                    : "Signing in..."
                  : isRegister
                  ? "Create Account"
                  : "Sign In"}
              </span>
            </motion.button>
          </form>

          {/* Divider */}
          <div className="divider text-xs text-base-content/50 my-5">
            OR CONTINUE WITH
          </div>

          {/* Google & GitHub Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleOAuth("google")}
              className="btn btn-outline btn-sm sm:btn-md gap-2 outline-none"
            >
              <svg className="size-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              <span>Google</span>
            </button>

            <button
              type="button"
              onClick={() => handleOAuth("github")}
              className="btn btn-outline btn-sm sm:btn-md gap-2 outline-none"
            >
              <svg className="size-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
                />
              </svg>
              <span>GitHub</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AuthPage;