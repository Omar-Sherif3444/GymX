import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { apiRequest } from "./AnnouncementsContext";

export const toStaffMember = (s) => ({
  id: s._id,
  name: s.name,
  role: s.role
    ? s.role.charAt(0).toUpperCase() + s.role.slice(1)
    : "—",
  phone: s.phone || "—",
  email: s.email || "—",
  permissions: "—",
  status: s.isActive ? "Active" : "Inactive",
  lastActive: "—",
  photo: s.photo?.url || "",
});

const StaffDataContext = createContext();

const StaffContext = ({ children }) => {
  const [staff, setStaff] = useState([]);
  const [staffLoading, setStaffLoading] = useState(true);
  const [staffError, setStaffError] = useState("");

  const loadStaff = useCallback(async () => {
    try {
      const json = await apiRequest("/api/staff");

      if (!Array.isArray(json.data)) {
        throw new Error("Invalid staff data received from server.");
      }

      setStaff(json.data.map(toStaffMember));
      setStaffError("");
    } catch (err) {
      setStaffError(err.message);
      console.error("GET /api/staff failed:", err);
    } finally {
      setStaffLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStaff();
  }, [loadStaff]);

  const retryStaff = () => {
    setStaffLoading(true);
    loadStaff();
  };

  return (
    <StaffDataContext.Provider
      value={{
        staff,
        setStaff,
        staffLoading,
        staffError,
        retryStaff,
      }}
    >
      {children}
    </StaffDataContext.Provider>
  );
};

export const useStaffData = () => useContext(StaffDataContext);

export default StaffContext;
