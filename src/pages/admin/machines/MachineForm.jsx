import { useState } from "react";
import { useMachinesData } from "../../../context/MachinesContext";

// Dropdown options (must match the filters in machineData.js)
const selectFields = [
  {
    name: "bodyType",
    label: "Body Type",
    options: ["upper body", "lower body", "core", "full body"],
  },
  {
    name: "categories",
    label: "Category",
    options: ["fit", "functional", "cardio"],
  },
  {
    name: "difficulty",
    label: "Difficulty",
    options: ["beginner", "intermediate", "advanced"],
  },
  {
    name: "state",
    label: "Machine State",
    options: ["working", "under maintenance", "in use"],
  },
];

const textFields = [
  { name: "id", label: "Machine ID", required: true },
  { name: "name", label: "Machine Name", required: true },
  { name: "muscle", label: "Muscle Groups", required: false },
];

const textAreas = [
  { name: "description", label: "Description", required: true },
  { name: "howToUse", label: "How To Use", required: true },
  { name: "safetyTips", label: "Safety Tips", required: false },
];

const MachineForm = ({ machine, onClose }) => {
  const isEditing = Boolean(machine);
  const { addMachine, editMachine } = useMachinesData();

  const [formData, setFormData] = useState({
    id: machine?.id ?? "",
    name: machine?.name ?? "",
    muscle: machine?.muscle?.join(", ") ?? "",
    bodyType: machine?.bodyType ?? "",
    categories: machine?.categories ?? "",
    difficulty: machine?.difficulty ?? "",
    state: machine?.state ?? "working",
    description: machine?.description ?? "",
    howToUse: machine?.howToUse ?? "",
    safetyTips: machine?.safetyTips ?? "",
  });

  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

      if (image) {
        data.append("image", image);
      }

      if (isEditing) {
        await editMachine(machine.id, data);
      } else {
        await addMachine(data);
      }

      onClose();
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-(--gym-line) bg-(--gym-surface) px-4 py-3 font-[Barlow] text-sm text-(--gym-text) placeholder:text-(--gym-subtext) outline-none transition-all duration-200 focus:border-[#FF5A1F] focus:ring-2 focus:ring-[#FF5A1F]/15";

  const labelClass =
    "mb-2 block font-[Barlow] text-xs font-bold uppercase tracking-wider text-(--gym-subtext)";

  const renderLabel = (label, required = false) => (
    <span className={labelClass}>
      {label}
      {required ? (
        <span className="ml-1 text-red-500">*</span>
      ) : (
        <span className="ml-2 text-(--gym-subtext) opacity-60">(Optional)</span>
      )}
    </span>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-(--gym-line) bg-(--gym-card) shadow-2xl shadow-black/40"
      >
        {/* Accent */}
        <div
          className="h-1.5 w-full"
          style={{
            background: "linear-gradient(90deg, #FF7A1A, #FF3D2E 55%, #E5214A)",
          }}
        />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-(--gym-line) px-6 py-5 sm:px-8">
          <div>
            <p className="mb-1 font-[Barlow] text-[10px] font-bold uppercase tracking-[0.25em] text-[#FF5A1F]">
              GymX / Equipment Management
            </p>

            <h2 className="font-[Big_Shoulders_Display] text-3xl font-bold uppercase tracking-wide text-(--gym-text) sm:text-4xl">
              {isEditing ? "Edit Machine" : "Add Machine"}
            </h2>

            <p className="mt-1 font-[Barlow] text-sm text-(--gym-subtext)">
              {isEditing
                ? "Update your equipment information."
                : "Add new equipment to your gym inventory."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-(--gym-line) bg-(--gym-surface) text-xl text-(--gym-subtext) transition-all hover:border-[#FF5A1F] hover:text-[#FF5A1F]"
          >
            ×
          </button>
        </div>

        {/* Form Body */}
        <div className="space-y-6 p-6 sm:p-8">
          {/* Basic Information */}
          <div>
            <h3 className="mb-4 font-[Big_Shoulders_Display] text-xl font-bold uppercase tracking-wide text-(--gym-text)">
              <span className="mr-2 text-[#FF5A1F]">01.</span>
              Basic Information
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              {/* Text inputs */}
              {textFields.map((field) => (
                <label key={field.name}>
                  {renderLabel(field.label, field.required)}

                  <input
                    type="text"
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder={`Enter ${field.label.toLowerCase()}...`}
                    required={field.required}
                    disabled={field.name === "id" && isEditing}
                  />
                </label>
              ))}

              {/* Dropdowns (required, so they can't be saved empty) */}
              {selectFields.map((field) => (
                <label key={field.name}>
                  {renderLabel(field.label, true)}

                  <select
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleChange}
                    className={`${inputClass} capitalize`}
                    required
                  >
                    <option value="">
                      Select {field.label.toLowerCase()}...
                    </option>
                    {field.options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>

            <p className="mt-3 font-[Barlow] text-xs text-(--gym-subtext)">
              For Muscle Groups, separate multiple muscles with commas. Example:
              chest, triceps, shoulders.
            </p>
          </div>

          <div className="h-px bg-(--gym-line)" />

          {/* Instructions */}
          <div>
            <h3 className="mb-4 font-[Big_Shoulders_Display] text-xl font-bold uppercase tracking-wide text-(--gym-text)">
              <span className="mr-2 text-[#FF5A1F]">02.</span>
              Machine Details
            </h3>

            <div className="space-y-4">
              {textAreas.map((field) => (
                <label key={field.name} className="block">
                  {renderLabel(field.label, field.required)}

                  <textarea
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleChange}
                    className={`${inputClass} min-h-24 resize-y`}
                    placeholder={`Enter ${field.label.toLowerCase()}...`}
                    required={field.required}
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="h-px bg-(--gym-line)" />

          {/* Image Upload */}
          <div>
            <h3 className="mb-4 font-[Big_Shoulders_Display] text-xl font-bold uppercase tracking-wide text-(--gym-text)">
              <span className="mr-2 text-[#FF5A1F]">03.</span>
              Equipment Image
              <span className="ml-1 text-red-500">*</span>
            </h3>

            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-(--gym-line) bg-(--gym-surface) px-5 py-8 text-center transition-all hover:border-[#FF5A1F] hover:bg-[#FF5A1F]/5">
              <span className="text-3xl text-[#FF5A1F]">↑</span>

              <span className="font-[Barlow] text-sm font-semibold text-(--gym-text)">
                {image ? image.name : "Upload Machine Image"}
              </span>

              <span className="font-[Barlow] text-xs text-(--gym-subtext)">
                {isEditing
                  ? "Choose a new image to replace the current one (optional)"
                  : "Select an image from your device"}
              </span>

              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImage(e.target.files[0] || null)}
                className="hidden"
                required={!isEditing}
              />
            </label>
          </div>

          <p className="font-[Barlow] text-xs text-(--gym-subtext)">
            <span className="text-red-500">*</span> Required fields
          </p>

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 font-[Barlow] text-sm text-red-500">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse gap-3 border-t border-(--gym-line) bg-(--gym-surface) px-6 py-5 sm:flex-row sm:justify-end sm:px-8">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-(--gym-line) px-6 py-3 font-[Barlow] text-sm font-semibold text-(--gym-subtext) transition-all hover:bg-(--gym-card) hover:text-(--gym-text)"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            style={{
              background:
                "linear-gradient(110deg, #FF7A1A, #FF3D2E 55%, #E5214A)",
            }}
            className="rounded-xl px-7 py-3 font-[Barlow] text-sm font-bold uppercase tracking-wider text-white shadow-lg shadow-[#FF5A1F]/20 transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Saving..." : isEditing ? "Save Changes" : "Add Machine"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default MachineForm;
