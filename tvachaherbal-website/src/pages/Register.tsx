import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, AUTH_REGISTER } from "../api";
import { useCustomerAuth } from "../contexts/CustomerAuthContext";
import type { RegisterRequest } from "../types/api";
import { ROUTES } from "../constants/routes";
import { getApiErrorMessage } from "../utils/apiError";
import TvachaLogo from "../components/TvachaLogo";
import {
  validateMobile,
  validatePassword,
  normalizeMobileInput,
  AUTH_VALIDATION,
} from "../utils/authValidation";

interface RegisterData {
  token: string;
  user: { _id: string; name: string; email: string; createdAt: string; updatedAt: string };
}

function isRegisterData(d: unknown): d is RegisterData {
  return (
    d != null &&
    typeof d === "object" &&
    typeof (d as RegisterData).token === "string" &&
    (d as RegisterData).user != null &&
    typeof (d as RegisterData).user._id === "string" &&
    typeof (d as RegisterData).user.name === "string" &&
    typeof (d as RegisterData).user.email === "string"
  );
}

export default function Register() {
  const navigate = useNavigate();
  const { login, isCustomerLoggedIn } = useCustomerAuth();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mobileError, setMobileError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | null>(null);

  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMobile(normalizeMobileInput(e.target.value));
    setMobileError(null);
    setError(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setMobileError(null);
    setPasswordError(null);
    setConfirmPasswordError(null);

    if (!name.trim()) {
      setError(AUTH_VALIDATION.nameRequired);
      return;
    }
    const mobileErr = validateMobile(mobile);
    if (mobileErr) {
      setMobileError(mobileErr);
      return;
    }
    const passwordErr = validatePassword(password);
    if (passwordErr) {
      setPasswordError(passwordErr);
      return;
    }
    if (password !== confirmPassword) {
      setConfirmPasswordError(AUTH_VALIDATION.confirmPasswordMismatch);
      return;
    }

    setLoading(true);
    try {
      const body: RegisterRequest = { name: name.trim(), mobile: mobile.trim(), password };
      const { data } = await api.post<unknown>(AUTH_REGISTER, body);
      if (!isRegisterData(data)) {
        setError("Invalid response from server.");
        return;
      }
      login(data.token, data.user);
      navigate(ROUTES.CUSTOMER_PROFILE, { replace: true });
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Registration failed. Try again."));
    } finally {
      setLoading(false);
    }
  };

  if (isCustomerLoggedIn) {
    navigate(ROUTES.STORE, { replace: true });
    return null;
  }

  return (
    <div className="login-page customer-login-page" data-page="register">
      <div className="customer-login-card">
        <div className="customer-login-logo" aria-hidden>
          <TvachaLogo width={92} height="auto" />
        </div>
        <h1 className="customer-login-title">Create account</h1>
        <p className="customer-login-subtitle">Register to shop and place orders</p>
        <form onSubmit={handleSubmit} className="login-form">
          {error != null && (
            <div className="customer-login-error" role="alert">
              {error}
            </div>
          )}
          <div className="login-field">
            <label htmlFor="reg-name">Name</label>
            <input
              id="reg-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={loading}
              maxLength={100}
              autoComplete="name"
            />
          </div>
          <div className="login-field">
            <label htmlFor="reg-mobile">Mobile number</label>
            <input
              id="reg-mobile"
              type="tel"
              inputMode="numeric"
              pattern="[6-9][0-9]{9}"
              title="10-digit Indian mobile number (e.g. 9876543210)"
              value={mobile}
              onChange={handleMobileChange}
              placeholder="9876543210"
              required
              disabled={loading}
              maxLength={10}
              autoComplete="tel"
              aria-invalid={!!mobileError}
              aria-describedby={mobileError ? "reg-mobile-err" : undefined}
            />
            {mobileError != null && (
              <span id="reg-mobile-err" className="customer-login-field-error" role="alert">
                {mobileError}
              </span>
            )}
          </div>
          <div className="login-field">
            <label htmlFor="reg-password">Password</label>
            <input
              id="reg-password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setPasswordError(null);
                setConfirmPasswordError(null);
                setError(null);
              }}
              required
              disabled={loading}
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              aria-invalid={!!passwordError}
              aria-describedby={passwordError ? "reg-password-err" : undefined}
            />
            <p className="customer-login-optional" aria-live="polite">
              Min 8 characters, 1 uppercase, 1 number, 1 special character
            </p>
            {passwordError != null && (
              <span id="reg-password-err" className="customer-login-field-error" role="alert">
                {passwordError}
              </span>
            )}
          </div>
          <div className="login-field">
            <label htmlFor="reg-confirm-password">Confirm password</label>
            <input
              id="reg-confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setConfirmPasswordError(null);
                setError(null);
              }}
              required
              disabled={loading}
              maxLength={128}
              autoComplete="new-password"
              aria-invalid={!!confirmPasswordError}
              aria-describedby={confirmPasswordError ? "reg-confirm-password-err" : undefined}
            />
            {confirmPasswordError != null && (
              <span id="reg-confirm-password-err" className="customer-login-field-error" role="alert">
                {confirmPasswordError}
              </span>
            )}
          </div>
          <button type="submit" className="customer-login-submit" disabled={loading}>
            {loading ? "Creating account…" : "Register"}
          </button>
        </form>
        <p className="customer-login-footer">
          <span className="customer-login-footer-muted">Already have an account? </span>
          <Link to={ROUTES.CUSTOMER_LOGIN}>Log in</Link>
          {" · "}
          <Link to={ROUTES.STORE}>Store</Link>
        </p>
      </div>
    </div>
  );
}
