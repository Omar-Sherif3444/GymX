import { useCallback, useState } from "react";
import { useStaffData, toStaffMember } from "../../context/StaffContext";
import { apiRequest } from "../../context/AnnouncementsContext";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import StaffToolbar from "./staff/StaffToolbar";
import StaffTable from "./staff/StaffTable";
import AddStaffDialog from "./staff/AddStaffDialog";
import Toast from "./members/Toast";

const Staff = () => {
  const { staff, setStaff } = useStaffData();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("All");
  const [dialog, setDialog] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const closeToast = useCallback(() => setToast(""), []);

  const closeDialog = () => setDialog(null);

  const openDialog = (type, member) => {
    setError("");
    setDialog({ type, member });
  };

  const replaceMember = (member) =>
    setStaff((current) =>
      current.map((s) => (s.id === member.id ? member : s)),
    );

  const handleAdded = (member) => {
    setStaff((current) => [member, ...current]);
    closeDialog();
    setToast(`${member.name} was added to staff.`);
  };

  const handleEdited = (member) => {
    replaceMember(member);
    closeDialog();
    setToast(`${member.name}'s details were updated.`);
  };

  const handleDelete = async () => {
    const { id, name } = dialog.member;
    await apiRequest(`/api/staff/${id}`, { method: "DELETE" });
    setStaff((current) => current.filter((s) => s.id !== id));
    closeDialog();
    setToast(`${name} was deleted.`);
  };

  const handleToggle = async (member) => {
    setTogglingId(member.id);
    setError("");
    try {
      const { data } = await apiRequest(
        `/api/staff/${member.id}/toggle-status`,
        { method: "PATCH" },
      );
      const updated = toStaffMember(data);
      replaceMember(updated);
      setToast(`${updated.name} is now ${updated.status.toLowerCase()}.`);
    } catch (err) {
      setError(`Couldn't change ${member.name}'s status: ${err.message}`);
    } finally {
      setTogglingId(null);
    }
  };

  const filtered = staff.filter((s) => {
    const matchesRole = role === "All" || s.role === role;
    const text = search.toLowerCase();
    const matchesSearch =
      s.name.toLowerCase().includes(text) ||
      s.email.toLowerCase().includes(text);
    return matchesRole && matchesSearch;
  });

  return (
    <div className="md:p-8">
      <h1 className="mb-6 font-[Anton] text-3xl uppercase sm:text-4xl">
        Staff
      </h1>
      <StaffToolbar
        search={search}
        setSearch={setSearch}
        role={role}
        setRole={setRole}
        onAdd={() => openDialog("add")}
      />
      {error && (
        <p
          role="alert"
          className="mb-4 rounded-md bg-red-500/10 p-3 text-sm text-red-500"
        >
          {error}
        </p>
      )}
      <StaffTable
        staff={filtered}
        togglingId={togglingId}
        onEdit={(member) => openDialog("edit", member)}
        onToggle={handleToggle}
        onDelete={(member) => openDialog("delete", member)}
      />
      {dialog?.type === "add" && (
        <AddStaffDialog onClose={closeDialog} onSaved={handleAdded} />
      )}
      {dialog?.type === "edit" && (
        <AddStaffDialog
          member={dialog.member}
          onClose={closeDialog}
          onSaved={handleEdited}
        />
      )}
      {dialog?.type === "delete" && (
        <ConfirmDialog
          title="Delete staff"
          confirmLabel="Delete"
          onConfirm={handleDelete}
          onClose={closeDialog}
        >
          Delete <b className="text-(--gym-text)">{dialog.member.name}</b>? This
          can't be undone.
        </ConfirmDialog>
      )}
      <Toast message={toast} onClose={closeToast} />
    </div>
  );
};

export default Staff;
