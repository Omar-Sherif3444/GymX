import { useEffect, useRef, useState } from "react";
import { apiRequest } from "../../../context/AnnouncementsContext";
import { toStaffMember } from "../../../context/StaffContext";
import FormField from "../members/FormField";
import { inputClass, fieldBorder } from "../members/formStyles";
import { validateContact } from "../members/validation";
import { staffRoles } from "./StaffToolbar";

const validate = (form) => {
  const errors = validateContact(form);
  if (errors.name)
    errors.name = "Enter the staff member's full name (at least 3 characters).";
  if (!form.email.trim()) errors.email = "Enter an email address.";
  return errors;
};

const saveStaff = async (id, form, photo) => {
  let body = {
    name: form.name.trim(),
    email: form.email.trim(),
    phone: form.phone.replace(/\s/g, ""),
    role: form.role.toLowerCase(),
  };
  if (photo) {
    const data = new FormData();
    Object.entries({ ...body, photo }).forEach(([k, v]) => data.append(k, v));
    body = data;
  }
  const { data } = await apiRequest(id ? `/api/staff/${id}` : "/api/staff", {
    method: id ? "PATCH" : "POST",
    body,
  });
  return toStaffMember(data);
};

const AddStaffDialog = ({ member, onClose, onSaved }) => {
  const dialogRef = useRef(null);
  const [form, setForm] = useState({
    name: member?.name ?? "",
    email: member?.email ?? "",
    phone: member?.phone ?? "",
    role: member?.role ?? "Trainer",
  });
  const [photo, setPhoto] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const roles =
    member && !staffRoles.includes(member.role)
      ? [member.role, ...staffRoles]
      : staffRoles;

  useEffect(() => {
    dialogRef.current.showModal();
  }, []);

  const setField = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const problems = validate(form);
    setFieldErrors(problems);
    setError("");
    if (Object.keys(problems).length > 0) return;

    setBusy(true);
    try {
      onSaved(await saveStaff(member?.id, form, photo));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const inputProps = (key) => ({
    id: `staff-${key}`,
    value: form[key],
    onChange: setField(key),
    "aria-invalid": Boolean(fieldErrors[key]),
    "aria-describedby": fieldErrors[key] ? `staff-${key}-error` : undefined,
    className: `${inputClass} ${fieldBorder(fieldErrors[key])}`,
  });

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      onClose={onClose}
      onCancel={(e) => busy && e.preventDefault()}
      aria-labelledby="add-staff-title"
    >
      <form
        onSubmit={submit}
        noValidate
        className="modal-box border border-(--gym-line) bg-(--gym-card) text-(--gym-text)"
      >
        <h3 id="add-staff-title" className="font-[Anton] text-2xl uppercase">
          {member ? "Edit staff" : "Add staff"}
        </h3>

        <fieldset disabled={busy} className="mt-5 space-y-4 text-sm">
          <FormField
            label="Full name"
            htmlFor="staff-name"
            error={fieldErrors.name}
          >
            <input type="text" {...inputProps("name")} />
          </FormField>
          <FormField
            label="Email"
            htmlFor="staff-email"
            error={fieldErrors.email}
          >
            <input type="email" {...inputProps("email")} />
          </FormField>
          <FormField
            label="Phone"
            htmlFor="staff-phone"
            error={fieldErrors.phone}
          >
            <input
              type="tel"
              placeholder="01xxxxxxxxx"
              {...inputProps("phone")}
            />
          </FormField>
          <FormField label="Role" htmlFor="staff-role">
            <select {...inputProps("role")}>
              {roles.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </FormField>
          <FormField label="Photo" htmlFor="staff-photo" optional>
            <input
              id="staff-photo"
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={(e) => setPhoto(e.target.files[0])}
              className="file-input w-full bg-(--gym-surface)"
            />
          </FormField>
        </fieldset>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-md bg-red-500/10 p-3 text-sm text-red-500"
          >
            {error}
          </p>
        )}

        <div className="modal-action">
          <button
            type="button"
            onClick={() => dialogRef.current.close()}
            disabled={busy}
            className="h-11 rounded-md border border-(--gym-line) px-5 text-sm font-semibold hover:bg-(--gym-surface) disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="flex h-11 items-center gap-2 rounded-md bg-[#FF542E] px-5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
          >
            {busy && <span className="loading loading-spinner loading-xs" />}
            {member ? "Save changes" : "Submit"}
          </button>
        </div>
      </form>
      <form method="dialog" className="modal-backdrop">
        <button disabled={busy}>close</button>
      </form>
    </dialog>
  );
};

export default AddStaffDialog;
