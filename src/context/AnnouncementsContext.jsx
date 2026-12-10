import { createContext, useContext, useEffect, useState } from "react";

const base = import.meta.env.VITE_API.replace(/\/+$/, "");
export const API = base.startsWith("http") ? base : `https://${base}`;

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

  useEffect(() => {
    fetch(`${API}/api/announcements`)
      .then((res) => res.json())
      .then((json) => {
        if (!json.data) throw new Error(json.message);
        setAnnouncements(json.data.map(toAnnouncement));
      })
      .catch((err) =>
        console.error("GET /api/announcements failed:", err.message),
      )
      .finally(() => setAnnouncementsLoading(false));
  }, []);

  return (
    <AnnouncementsDataContext.Provider
      value={{ announcements, setAnnouncements, announcementsLoading }}
    >
      {children}
    </AnnouncementsDataContext.Provider>
  );
};

export const useAnnouncementsData = () => useContext(AnnouncementsDataContext);
export default AnnouncementsContext;
