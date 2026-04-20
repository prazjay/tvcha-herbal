import { useState, useEffect, useCallback, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, AUTH_CUSTOMER_FORGOT_PASSWORD, AUTH_CUSTOMER_RESET_PASSWORD } from "../api";
import { ROUTES } from "../constants/routes";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { getApiErrorMessage } from "../utils/apiError";

const RESEND_COOLDOWN_SEC = 30;

export default function ForgotPasswordCustomer() {
  useDocumentTitle("Forgot Password");
  const navigate = useNavigate();
  const [step, setStep] = useState<"email" | "reset">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setInterval(() => setResendCooldown((c) => (c <= 1 ? 0 : c - 1)), 1000);
    return () => clearInterval(t);
  }, [resendCooldown]);

  const sendOtpRequest = useCallback(async () => {
    const trimmed = email.trim();
    if (!trimmed) return;
    setError(null);
    setLoading(true);
    try {
      await api.post(AUTH_CUSTOMER_FORGOT_PASSWORD, { email: trimmed });
      setSuccess("OTP sent to your email. Check your inbox.");
      setResendCooldown(RESEND_COOLDOWN_SEC);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Could not send OTP. Check the email or try again."));
    } finally {
      setLoading(false);
    }
  }, [email]);

  const handleSendOtp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const trimmed = email.trim();
    if (!trimmed) {
      setError("Please enter your email.");
      return;
    }
    setLoading(true);
    try {
      await api.post(AUTH_CUSTOMER_FORGOT_PASSWORD, { email: trimmed });
      setSuccess("OTP sent to your email. Check your inbox.");
      setStep("reset");
      setResendCooldown(RESEND_COOLDOWN_SEC);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Could not send OTP. Check the email or try again."));
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    setSuccess(null);
    await sendOtpRequest();
  };

  const handleResetPassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!otp.trim()) {
      setError("Please enter the OTP.");
      return;
    }
    setLoading(true);
    try {
      await api.post(AUTH_CUSTOMER_RESET_PASSWORD, {
        email: email.trim(),
        otp: otp.trim(),
        newPassword: password,
      });
      setSuccess("Password reset successfully. Redirecting to login…");
      setTimeout(() => navigate(ROUTES.CUSTOMER_LOGIN, { replace: true }), 1500);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Invalid OTP or something went wrong. Try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h1 className="login-title">Forgot password</h1>
        <p className="login-subtitle text-muted">We’ll send an OTP to your email</p>

        {step === "email" ? (
          <form onSubmit={handleSendOtp} className="login-form">
            {error != null && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}
            {success != null && (
              <div className="login-success" role="status">
                {success}
              </div>
            )}
            <div className="login-field">
              <label htmlFor="cust-forgot-email">Email</label>
              <input
                id="cust-forgot-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                disabled={loading}
                autoComplete="email"
              />
            </div>
            <button type="submit" className="login-submit" disabled={loading}>
              {loading ? "Sending…" : "Send OTP"}
            </button>
            <p className="login-footer">
              <span className="text-muted">Remember it? </span>
              <Link to={ROUTES.CUSTOMER_LOGIN} className="login-footer-link">
                Back to login
              </Link>
              {" · "}
              <Link to={ROUTES.REGISTER}>Register</Link>
              {" · "}
              <Link to={ROUTES.STORE}>Store</Link>
            </p>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="login-form">
            {error != null && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}
            {success != null && (
              <div className="login-success" role="status">
                {success}
              </div>
            )}
            <div className="login-field">
              <label htmlFor="cust-forgot-otp">OTP (check your email)</label>
              <input
                id="cust-forgot-otp"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={8}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit OTP"
                required
                disabled={loading}
                autoComplete="one-time-code"
              />
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={loading || resendCooldown > 0}
                className="login-forgot-link mt-1 login-resend-otp"
              >
                {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : "Resend OTP"}
              </button>
            </div>
            <div className="login-field">
              <label htmlFor="cust-forgot-password">New password</label>
              <input
                id="cust-forgot-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters"
                required
                disabled={loading}
                minLength={6}
                autoComplete="new-password"
              />
            </div>
            <div className="login-field">
              <label htmlFor="cust-forgot-confirm">Confirm password</label>
              <input
                id="cust-forgot-confirm"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                required
                disabled={loading}
                minLength={6}
                autoComplete="new-password"
              />
            </div>
            <button type="submit" className="login-submit" disabled={loading}>
              {loading ? "Resetting…" : "Reset password"}
            </button>
            <p className="login-footer">
              <button
                type="button"
                onClick={() => setStep("email")}
                className="login-footer-link login-footer-btn"
              >
                Use different email
              </button>
              {" · "}
              <Link to={ROUTES.CUSTOMER_LOGIN} className="login-footer-link">
                Back to login
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
