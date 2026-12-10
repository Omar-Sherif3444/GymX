import { createContext, useContext, useEffect, useState } from "react";

const base = import.meta.env.VITE_API.replace(/\/+$/, "");
const API = base.startsWith("http") ? base : `https://${base}`;

const CheckInsDataContext = createContext();

const CheckInsContext = ({ children }) => {
  const [checkIns, setCheckIns] = useState([]);

  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    fetch(
      `${API}/api/attendance?from=${encodeURIComponent(today.toISOString())}`,
    )
      .then((res) => res.json())
      .then((json) => {
        if (!json.data) throw new Error(json.message);
        setCheckIns(
          json.data.map((a) => ({
            id: a._id,
            memberId: a.member,
            name: `Member #${String(a.member).slice(-6)}`,
            time: new Date(a.checkInTime).toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
            }),
            method: a.method === "qr" ? "QR" : "Manual",
            status: "Success",
            checkedOut: Boolean(a.checkOutTime),
          })),
        );
      })
      .catch((err) =>
        console.error("GET /api/attendance failed:", err.message),
      );
  }, []);

  return (
    <CheckInsDataContext.Provider value={{ checkIns, setCheckIns }}>
      {children}
    </CheckInsDataContext.Provider>
  );
};

export const useCheckInsData = () => useContext(CheckInsDataContext);
export default CheckInsContext;
