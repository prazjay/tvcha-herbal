import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api, AUTH_CUSTOMER_LOGIN } from "../api";
import { useCustomerAuth } from "../contexts/CustomerAuthContext";
import type { CustomerLoginRequest } from "../types/api";
import { ROUTES } from "../constants/routes";
import { getApiErrorMessage } from "../utils/apiError";
import TvachaLogo from "../components/TvachaLogo";
import {
  validateMobile,
  validatePassword,
  normalizeMobileInput,
} from "../utils/authValidation";

interface CustomerLoginData {
  token: string;
  user: { _id: string; name: string; email: string; createdAt: string; updatedAt: string };
}

function isCustomerLoginData(d: unknown): d is CustomerLoginData {
  return (
    d != null &&
    typeof d === "object" &&
    typeof (d as CustomerLoginData).token === "string" &&
    (d as CustomerLoginData).user != null &&
    typeof (d as CustomerLoginData).user._id === "string" &&
    typeof (d as CustomerLoginData).user.email === "string"
  );
}

const VALID_REDIRECT_PATHS = [ROUTES.CART, ROUTES.CHECKOUT, ROUTES.MY_ORDERS, ROUTES.BULK_ORDER, ROUTES.CUSTOMER_PROFILE];

export default function CustomerLogin() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, isCustomerLoggedIn } = useCustomerAuth();
  const redirectTo = searchParams.get("redirect");
  const safeRedirect = redirectTo && VALID_REDIRECT_PATHS.some((p) => redirectTo === p || redirectTo.startsWith(p + "?"));
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mobileError, setMobileError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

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

    setLoading(true);
    try {
      const body: CustomerLoginRequest = { mobile: mobile.trim(), password };
      const { data } = await api.post<unknown>(AUTH_CUSTOMER_LOGIN, body);
      if (!isCustomerLoginData(data)) {
        setError("Invalid response from server.");
        return;
      }
      login(data.token, data.user);
      navigate(safeRedirect ? redirectTo! : ROUTES.CUSTOMER_PROFILE, { replace: true });
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Invalid mobile or password. Try again."));
    } finally {
      setLoading(false);
    }
  };

  if (isCustomerLoggedIn) {
    navigate(safeRedirect ? redirectTo! : ROUTES.CUSTOMER_PROFILE, { replace: true });
    return null;
  }

  return (
    <div className="login-page customer-login-page" data-page="customer-login">
      <div className="customer-login-card">
        <div className="customer-login-logo" aria-hidden>
          <TvachaLogo width={92} height="auto" />
        </div>
        <h1 className="customer-login-title">Customer login</h1>
        <p className="customer-login-subtitle">Sign in to view cart and place orders</p>
        <form onSubmit={handleSubmit} className="login-form">
          {error != null && (
            <div className="customer-login-error" role="alert">
              {error}
            </div>
          )}
          <div className="login-field">
            <label htmlFor="cust-mobile">Mobile number</label>
            <input
              id="cust-mobile"
              type="tel"
              inputMode="numeric"
              pattern="[6-9][0-9]{9}"
              title="10-digit Indian mobile number (e.g. 9876543210)"
              value={mobile}
              onChange={handleMobileChange}
              placeholder="9876543210"
              required
              disabled={loading}
              autoComplete="tel"
              maxLength={10}
              aria-invalid={!!mobileError}
              aria-describedby={mobileError ? "cust-mobile-err" : undefined}
            />
            {mobileError != null && (
              <span id="cust-mobile-err" className="customer-login-field-error" role="alert">
                {mobileError}
              </span>
            )}
          </div>
          <div className="login-field">
            <label htmlFor="cust-password">Password</label>
            <input
              id="cust-password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value); setPasswordError(null); setError(null); }}
              required
              disabled={loading}
              autoComplete="current-password"
              aria-invalid={!!passwordError}
              aria-describedby={passwordError ? "cust-password-err" : undefined}
            />
            {passwordError != null && (
              <span id="cust-password-err" className="customer-login-field-error" role="alert">
                {passwordError}
              </span>
            )}
            <Link to={ROUTES.CUSTOMER_FORGOT_PASSWORD} className="customer-login-forgot">
              Forgot password?
            </Link>
          </div>
          <button type="submit" className="customer-login-submit" disabled={loading}>
            {loading ? "Logging in…" : "Log in"}
          </button>
        </form>
        <p className="customer-login-footer">
          <span className="customer-login-footer-muted">New? </span>
          <Link to={ROUTES.REGISTER}>Register</Link>
          {" · "}
          <Link to={ROUTES.STORE}>Store</Link>
        </p>
      </div>
    </div>
  );
}
