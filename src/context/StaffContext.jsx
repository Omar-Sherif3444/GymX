import { createContext, useContext, useEffect, useState } from "react";

const base = import.meta.env.VITE_API.replace(/\/+$/, "");
const API = base.startsWith("http") ? base : `https://${base}`;

const StaffDataContext = createContext();

const StaffContext = ({ children }) => {
  const [staff, setStaff] = useState([]);

  useEffect(() => {
    fetch(`${API}/api/staff`)
      .then((res) => res.json())
      .then((json) => {
        if (!json.data) throw new Error(json.message);
        setStaff(
          json.data.map((s) => ({
            id: s._id,
            name: s.name,
            role: s.role.charAt(0).toUpperCase() + s.role.slice(1),
            phone: s.phone,
            email: s.email,
            permissions: "—",
            status: s.isActive ? "Active" : "Inactive",
            lastActive: "—",
          })),
        );
      })
      .catch((err) => console.error("GET /api/staff failed:", err.message));
  }, []);

  return (
    <StaffDataContext.Provider value={{ staff, setStaff }}>
      {children}
    </StaffDataContext.Provider>
  );
};

export const useStaffData = () => useContext(StaffDataContext);
export default StaffContext;
