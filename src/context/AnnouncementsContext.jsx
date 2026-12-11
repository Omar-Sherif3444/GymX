import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const base = import.meta.env.VITE_API.replace(/\/+$/, "");
const API = base.startsWith("http") ? base : `https://${base}`;

export const apiRequest = async (path, { method = "GET", body } = {}) => {
  let res;
  try {
    res = await fetch(`${API}${path}`, {
      method,
      ...(body instanceof FormData
        ? { body }
        : body && {
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          }),
    });
  } catch {
    throw new Error(
      "Couldn't reach the server. Check your connection and try again.",
    );
  }

  const json = await res.json().catch(() => null);
  if (!res.ok || !json) {
    const error = new Error(
      json?.message || "Something went wrong on the server. Please try again.",
    );
    error.status = res.status;
    error.data = json?.data;
    throw error;
  }
  return json;
};

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "—";

export const toAnnouncement = (a) => ({
  id: a._id,
  title: a.title,
  message: a.message,
  audience: a.audience,
  author: "—",
  publishDate: formatDate(a.publishDate),
  expiry: formatDate(a.expiryDate),
  status: a.status,
});

const AnnouncementsDataContext = createContext();

const AnnouncementsContext = ({ children }) => {
  const [announcements, setAnnouncements] = useState([]);
  const [announcementsLoading, setAnnouncementsLoading] = useState(true);
  const [announcementsError, setAnnouncementsError] = useState("");

  const load = useCallback(
    () =>
      apiRequest("/api/announcements")
        .then((json) => {
          setAnnouncements(json.data.map(toAnnouncement));
          setAnnouncementsError("");
        })
        .catch((err) => setAnnouncementsError(err.message))
        .finally(() => setAnnouncementsLoading(false)),
    [],
  );

  useEffect(() => {
    load();
  }, [load]);

  const retryAnnouncements = () => {
    setAnnouncementsLoading(true);
    load();
  };

  return (
    <AnnouncementsDataContext.Provider
      value={{
        announcements,
        setAnnouncements,
        announcementsLoading,
        announcementsError,
        retryAnnouncements,
      }}
    >
      {children}
    </AnnouncementsDataContext.Provider>
  );
};

export const useAnnouncementsData = () => useContext(AnnouncementsDataContext);
export default AnnouncementsContext;
