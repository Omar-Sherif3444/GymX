import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { apiRequest } from "./AnnouncementsContext";

const formatTime = (value) => {
  const date = new Date(value);
  const time = date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  if (date.toDateString() === new Date().toDateString()) return time;
  return `${date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}, ${time}`;
};

const toCheckIn = (a) => ({
  id: a._id,
  memberId: a.member,
  time: formatTime(a.checkInTime),
  method: a.method === "qr" ? "QR" : "Manual",
  status: "Success",
  checkedOut: Boolean(a.checkOutTime),
  checkOutTime: a.checkOutTime ? formatTime(a.checkOutTime) : null,
  saved: true,
});

const CheckInsDataContext = createContext();

const CheckInsContext = ({ children }) => {
  const [records, setCheckIns] = useState([]);
  const [checkInsLoading, setCheckInsLoading] = useState(true);
  const [checkInsError, setCheckInsError] = useState("");
  const [members, setMembers] = useState([]);
  const [membersLoading, setMembersLoading] = useState(true);
  const [membersError, setMembersError] = useState("");

  const loadCheckIns = useCallback(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return apiRequest(
      `/api/attendance?from=${encodeURIComponent(today.toISOString())}`,
    )
      .then((json) => {
        setCheckIns(json.data.map(toCheckIn));
        setCheckInsError("");
      })
      .catch((err) => setCheckInsError(err.message))
      .finally(() => setCheckInsLoading(false));
  }, []);

  const loadMembers = useCallback(
    () =>
      apiRequest("/api/members")
        .then((json) => {
          setMembers(json.data);
          setMembersError("");
        })
        .catch((err) => setMembersError(err.message))
        .finally(() => setMembersLoading(false)),
    [],
  );

  useEffect(() => {
    loadCheckIns();
    loadMembers();
  }, [loadCheckIns, loadMembers]);

  const retryCheckIns = () => {
    setCheckInsLoading(true);
    loadCheckIns();
  };

  const retryMembers = () => {
    setMembersLoading(true);
    loadMembers();
  };

  const checkIns = useMemo(() => {
    const names = new Map(members.map((m) => [m._id, m.name]));
    return records.map((r) => ({
      ...r,
      name:
        names.get(r.memberId) ??
        r.name ??
        `Member #${String(r.memberId).slice(-6)}`,
    }));
  }, [records, members]);

  const saveRecord = (data) => {
    const record = toCheckIn(data);
    setCheckIns((current) =>
      current.some((r) => r.id === record.id)
        ? current.map((r) => (r.id === record.id ? record : r))
        : [record, ...current],
    );
  };

  const checkInMember = async (memberId) => {
    try {
      const { data } = await apiRequest("/api/attendance/check-in", {
        method: "POST",
        body: { memberId, method: "manual" },
      });
      saveRecord(data);
    } catch (err) {
      if (err.status === 400 && err.data) {
        saveRecord(err.data);
        err.alreadyInside = true;
      }
      throw err;
    }
  };

  const checkOutMember = async (memberId) => {
    try {
      const { data } = await apiRequest("/api/attendance/check-out", {
        method: "POST",
        body: { memberId },
      });
      saveRecord(data);
    } catch (err) {
      if (err.status === 404) loadCheckIns();
      throw err;
    }
  };

  return (
    <CheckInsDataContext.Provider
      value={{
        checkIns,
        setCheckIns,
        checkInsLoading,
        checkInsError,
        retryCheckIns,
        members,
        membersLoading,
        membersError,
        retryMembers,
        checkInMember,
        checkOutMember,
      }}
    >
      {children}
    </CheckInsDataContext.Provider>
  );
};

export const useCheckInsData = () => useContext(CheckInsDataContext);
export default CheckInsContext;
