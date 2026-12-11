import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import {
  useAnnouncementsData,
  apiRequest,
  toAnnouncement,
} from "../../context/AnnouncementsContext";
import { announcementAudiences } from "../../context/announcementsData";
import AnnouncementPreview from "./announcements/AnnouncementPreview";
import LoadState from "./members/LoadState";

const toInputDate = (text) => {
  const d = new Date(text);
  if (!text || isNaN(d)) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const fromInputDate = (value) =>
  new Date(`${value}T00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const inputClass =
  "h-12 w-full rounded-md border border-(--gym-line) bg-(--gym-card) px-4 text-sm text-(--gym-text) outline-none focus:border-[#FF542E]";

const Field = ({ label, error, children }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-semibold">{label}</span>
    {children}
    {error && <span className="mt-1 block text-xs text-red-500">{error}</span>}
  </label>
);

const AnnouncementEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    announcements,
    setAnnouncements,
    announcementsLoading,
    announcementsError,
    retryAnnouncements,
  } = useAnnouncementsData();

  const existing = id ? announcements.find((a) => a.id === id) : null;

  const toForm = (a) =>
    a
      ? {
          title: a.title,
          message: a.message || "",
          audience: a.audience,
          publishDate: toInputDate(a.publishDate),
          expiry: toInputDate(a.expiry),
        }
      : {
          title: "",
          message: "",
          audience: announcementAudiences[0],
          publishDate: toInputDate(new Date().toDateString()),
          expiry: "",
        };

  const [initial, setInitial] = useState(() => toForm(existing));
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(null);

  const [formFor, setFormFor] = useState(existing?.id);
  if (existing && formFor !== existing.id) {
    const loaded = toForm(existing);
    setFormFor(existing.id);
    setInitial(loaded);
    setForm(loaded);
  }

  if (id && !existing && (announcementsLoading || announcementsError)) {
    return (
      <div className="md:p-8">
        <LoadState
          error={
            announcementsLoading
              ? null
              : `Couldn't load the announcement: ${announcementsError}`
          }
          onRetry={retryAnnouncements}
        />
      </div>
    );
  }

  if (id && !existing) {
    return (
      <div className="md:p-8">
        <p className="mb-4 text-(--gym-subtext)">Announcement not found.</p>
        <Link to="/admin/announcements" className="text-[#FF542E]">
          Back to announcements
        </Link>
      </div>
    );
  }

  const isDirty = JSON.stringify(form) !== JSON.stringify(initial);
  const update = (field) => (e) =>
    setForm({ ...form, [field]: e.target.value });

  const validate = (status) => {
    const next = {};
    if (!form.title.trim()) next.title = "Title is required.";
    if (!form.message.trim()) next.message = "Message is required.";
    if (!form.publishDate) next.publishDate = "Publish date is required.";
    if (form.expiry && form.expiry <= form.publishDate)
      next.expiry = "Expiry must be after the publish date.";
    else if (
      status === "Published" &&
      form.expiry &&
      form.expiry <= toInputDate(new Date().toDateString())
    )
      next.expiry = "Expiry must be after today to publish.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const save = async (status) => {
    setSaveError("");
    if (!validate(status)) return;

    setSaving(status);
    try {
      const { data } = await apiRequest(
        existing ? `/api/announcements/${existing.id}` : "/api/announcements",
        {
          method: existing ? "PATCH" : "POST",
          body: {
            title: form.title.trim(),
            message: form.message.trim(),
            audience: form.audience,
            publishDate: form.publishDate,
            expiryDate: form.expiry || null,
            status,
          },
        },
      );
      const saved = toAnnouncement(data);
      setAnnouncements((current) =>
        existing
          ? current.map((a) => (a.id === saved.id ? saved : a))
          : [saved, ...current],
      );
      navigate("/admin/announcements");
    } catch (err) {
      // BLOCKED: the API requires `publishedBy` for new announcements, and the frontend has no real user id to send.
      setSaveError(
        err.message.includes("publishedBy")
          ? "New announcements can't be saved yet: the server requires the publisher's account (publishedBy), which isn't connected. Nothing was saved, and your text is still here."
          : `Couldn't save the announcement: ${err.message}`,
      );
      setSaving(null);
    }
  };

  return (
    <div className="md:p-8">
      <Link
        to="/admin/announcements"
        className="mb-4 inline-flex items-center gap-2 text-sm text-(--gym-subtext) hover:text-[#FF542E]"
      >
        <FiArrowLeft /> Announcements
      </Link>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="font-[Anton] text-3xl uppercase sm:text-4xl">
          {existing ? "Edit announcement" : "New announcement"}
        </h1>
        {existing && (
          <span className="rounded-full bg-(--gym-surface) px-3 py-1 text-xs font-semibold">
            {existing.status}
          </span>
        )}
        {isDirty && (
          <span className="text-xs text-amber-500">Unsaved changes</span>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <fieldset disabled={Boolean(saving)} className="min-w-0 space-y-4">
          <Field label="Title" error={errors.title}>
            <input
              value={form.title}
              onChange={update("title")}
              placeholder="e.g. New cardio machines arrived"
              className={inputClass}
            />
          </Field>

          <Field label="Message" error={errors.message}>
            <textarea
              value={form.message}
              onChange={update("message")}
              rows={7}
              placeholder="Write what members should know"
              className={`${inputClass} h-auto py-3`}
            />
          </Field>

          <Field label="Audience">
            <select
              value={form.audience}
              onChange={update("audience")}
              className={inputClass}
            >
              {announcementAudiences.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Publish date" error={errors.publishDate}>
              <input
                type="date"
                value={form.publishDate}
                onChange={update("publishDate")}
                className={inputClass}
              />
            </Field>
            <Field label="Expiry date" error={errors.expiry}>
              <input
                type="date"
                value={form.expiry}
                onChange={update("expiry")}
                className={inputClass}
              />
            </Field>
          </div>

          {saveError && (
            <p
              role="alert"
              className="rounded-md bg-red-500/10 p-3 text-sm text-red-500"
            >
              {saveError}
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => save("Draft")}
              className="h-12 rounded-md border border-(--gym-line) px-6 text-sm font-semibold hover:border-[#FF542E] disabled:opacity-50"
            >
              {saving === "Draft" ? "Saving…" : "Save draft"}
            </button>
            <button
              type="button"
              onClick={() => save("Published")}
              className="h-12 rounded-md bg-[#FF542E] px-6 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
            >
              {saving === "Published" ? "Publishing…" : "Publish"}
            </button>
          </div>
        </fieldset>

        <div className="lg:sticky lg:top-6 lg:self-start">
          <AnnouncementPreview
            form={{
              ...form,
              expiry: form.expiry ? fromInputDate(form.expiry) : "",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default AnnouncementEditor;
