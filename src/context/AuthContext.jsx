
import { createContext, useContext, useState } from "react";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext(null);

const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState("");
    const [conn, setConn] = useState(false);
    const [userLoading, setUserLoading] = useState(false);
    const [authError, setAuthError] = useState(null);

    // Login API request - will be implemented with backend
    // const login = async (userData) => {
    //   setUserLoading(true);
    //   setAuthError(null);
    //
    //   try {
    //     const response = await fetch("");
    //
    //     if (!response.ok) {
    //       throw new Error("Login failed");
    //     }
    //
    //     const data = await response.json();
    //
    //     setUser(data.user);
    //     setToken(data.token);
    //     setConn(true);
    //   } catch (err) {
    //     setAuthError(err.message);
    //     console.log(err);
    //   } finally {
    //     setUserLoading(false);
    //     }
    //   };

    // Register API request - will be implemented with backend
    // const register = async (userData) => {
    //   setUserLoading(true);
    //   setAuthError(null);
    //
    //   try {
    //     const response = await fetch("");
    //
    //     if (!response.ok) {
    //       throw new Error("Registration failed");
    //     }
    //
    //     const data = await response.json();
    //
    //     setUser(data.user);
    //     setToken(data.token);
    //     setConn(true);
    //   } catch (err) {
    //     setAuthError(err.message);
    //     console.log(err);
    //   } finally {
    //     setUserLoading(false);
    //     }
    //    };
    const navigate = useNavigate();

    // Demo Login
    const login = (userData) => {
        setUser(userData);
        setToken("demo-token");
        setConn(true);

        navigate("/member");
    };

    // Demo Register
    const register = (userData) => {
        setUser(userData);
        setToken("demo-token");
        setConn(true);

        navigate("/member");
    };
    // Logout
    const logout = () => {
        setUser(null);
        setToken("");
        setConn(false);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                setUser,
                token,
                setToken,
                conn,
                setConn,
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
