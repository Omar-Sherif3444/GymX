import { useCallback, useState } from "react";
import { useAnnouncementsData, apiRequest } from "../../context/AnnouncementsContext";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import AnnouncementsToolbar from "./announcements/AnnouncementsToolbar";
import AnnouncementsTable from "./announcements/AnnouncementsTable";
import LoadState from "./members/LoadState";
import Toast from "./members/Toast";

const Announcements = () => {
  const {
    announcements,
    setAnnouncements,
    announcementsLoading,
    announcementsError,
    retryAnnouncements,
  } = useAnnouncementsData();
  const [status, setStatus] = useState("All");
  const [audience, setAudience] = useState("All");
  const [deleting, setDeleting] = useState(null);
  const [toast, setToast] = useState("");

  const closeToast = useCallback(() => setToast(""), []);

  const handleDelete = async () => {
    const { id, title } = deleting;
    await apiRequest(`/api/announcements/${id}`, { method: "DELETE" });
    setAnnouncements((current) => current.filter((a) => a.id !== id));
    setDeleting(null);
    setToast(`"${title}" was deleted.`);
  };

  const filtered = announcements.filter(
    (a) =>
      (status === "All" || a.status === status) &&
      (audience === "All" || a.audience === audience),
  );

  return (
    <div className="md:p-8">
      <h1 className="mb-6 font-[Anton] text-3xl uppercase sm:text-4xl">
        Announcements
      </h1>
      <AnnouncementsToolbar
        status={status}
        setStatus={setStatus}
        audience={audience}
        setAudience={setAudience}
      />
      {announcementsLoading || announcementsError ? (
        <LoadState
          error={announcementsLoading ? null : `Couldn't load announcements: ${announcementsError}`}
          onRetry={retryAnnouncements}
        />
      ) : (
        <AnnouncementsTable
          announcements={filtered}
          emptyText={announcements.length > 0 ? "No announcements match these filters." : "No announcements yet."}
          onDelete={setDeleting}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete announcement"
          confirmLabel="Delete"
          onConfirm={handleDelete}
          onClose={() => setDeleting(null)}
        >
          Delete <b className="text-(--gym-text)">{deleting.title}</b>? This can't be undone.
        </ConfirmDialog>
      )}
      <Toast message={toast} onClose={closeToast} />
    </div>
  );
};

export default Announcements;
