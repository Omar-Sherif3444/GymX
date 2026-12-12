import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  apiFetch,
  clearToken,
  getToken,
  storeToken,
  UNAUTHORIZED_EVENT,
} from "../api/api";
const AuthContext = createContext(null);

const toUser = (u) => ({
  id: u._id || u.id,
  name: u.name,
  email: u.email,
  role: u.role,
  profileImage: u.profileImage?.url || "",
  isActive: u.isActive,
});

export const homeFor = (role) => (role === "admin" ? "/admin" : "/member");
const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(getToken());
  const [userLoading, setUserLoading] = useState(Boolean(getToken()));
  const [authError, setAuthError] = useState(null);

  const conn = Boolean(user);

  const logout = useCallback(() => {
    clearToken();
    setToken("");
    setUser(null);
    navigate("/login", { replace: true });
  }, [navigate]);

  // restore session after refresh: GET /api/member/me
  useEffect(() => {
    if (!getToken()) return;
    let cancelled = false;

    apiFetch("/api/member/me")
      .then((data) => !cancelled && setUser(toUser(data)))
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 401) {
          clearToken();
          setToken("");
          setUser(null);
        }
      })
      .finally(() => !cancelled && setUserLoading(false));

    return () => {
      cancelled = true;
    };
  }, []);

  // expired token -> logout
  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, logout);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, logout);
  }, [logout]);

  const login = async ({ email, password }) => {
    setUserLoading(true);
    setAuthError(null);
    try {
      const data = await apiFetch("/api/v1/auth/login", {
        method: "POST",
        auth: false,
        body: { email: email.trim(), password },
      });
      storeToken(data.token);
      setToken(data.token);
      const nextUser = toUser(data.user);
      setUser(nextUser);
      navigate(homeFor(nextUser.role), { replace: true });
    } catch (err) {
      setAuthError(err.message);
      throw err;
    } finally {
      setUserLoading(false);
    }
  };

  // register returns no token, so we log in right after
  const register = async ({ name, email, password }) => {
    setAuthError(null);
    try {
      await apiFetch("/api/v1/auth/register", {
        method: "POST",
        auth: false,
        body: { name, email, password },
      });
    } catch (err) {
      setAuthError(err.message);
      throw err;
    }
    await login({ email, password });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        token,
        conn,
        userLoading,
        authError,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

export default AuthProvider;
