import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useAuth } from "./AuthContext";

const UserDataContext = createContext(null);

const UserContext = ({ children }) => {
  const api = import.meta.env.VITE_API;

  const { conn } = useAuth();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchUser = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("gymx_token");

      const response = await fetch(`${api}/api/member/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch user");
      }

      setUserData(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [api]);

  const editUser = async (formData) => {
    const token = localStorage.getItem("gymx_token");

    const response = await fetch(`${api}/api/member/edit`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to update user");
    }

    await fetchUser();
  };
  const removePhoto = async () => {
    const token = localStorage.getItem("gymx_token");

    const response = await fetch(`${api}/api/member/photo`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to remove photo");
    }

    await fetchUser();
  };

  useEffect(() => {
    if (conn) {
      fetchUser();
    } else {
      setUserData(null);
      setLoading(true);
    }
  }, [conn, fetchUser]);

  return (
    <UserDataContext.Provider
      value={{ userData, loading, error, fetchUser, editUser, removePhoto }}
    >
      {children}
    </UserDataContext.Provider>
  );
};

export const useUserData = () => useContext(UserDataContext);

export default UserContext;
