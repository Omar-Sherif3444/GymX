import Swal from "sweetalert2";

// read the current theme color (changes with light/dark mode)
const themeVar = (name, fallback) => {
  const root = document.querySelector('[style*="--gym-card"]');
  const value = root
    ? getComputedStyle(root).getPropertyValue(name).trim()
    : "";
  return value || fallback;
};

const baseOptions = () => ({
  background: themeVar("--gym-card", "#151821"),
  color: themeVar("--gym-text", "#F4EFEA"),
  buttonsStyling: false,
  customClass: {
    popup: "gymx-popup",
    title: "gymx-title",
    confirmButton: "gymx-confirm",
    cancelButton: "gymx-cancel",
  },
  didOpen: (popup) => {
    popup.style.border = `1px solid ${themeVar("--gym-line", "rgba(255,143,163,0.25)")}`;
    const text = popup.querySelector(".swal2-html-container");
    if (text) text.style.color = themeVar("--gym-subtext", "#C9C2BB");
  },
});

// Replaces alert(): shows an error popup
export const showError = (message, title = "Something went wrong") =>
  Swal.fire({
    ...baseOptions(),
    icon: "error",
    iconColor: "#ef4444",
    title,
    text: message,
    confirmButtonText: "OK",
  });

// Small success message in the corner
export const showSuccess = (message) =>
  Swal.fire({
    ...baseOptions(),
    toast: true,
    position: "top-end",
    icon: "success",
    iconColor: "#34d399",
    title: message,
    showConfirmButton: false,
    timer: 2500,
    timerProgressBar: true,
    customClass: { popup: "gymx-popup gymx-toast", title: "gymx-toast-title" },
  });

// Replaces confirm(): returns true if the user confirms
export const confirmDialog = async ({
  title = "Are you sure?",
  text = "",
  confirmText = "Yes",
  cancelText = "Cancel",
  danger = false,
} = {}) => {
  const base = baseOptions();
  const result = await Swal.fire({
    ...base,
    icon: "warning",
    iconColor: "#FF5A1F",
    title,
    text,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    reverseButtons: true,
    focusCancel: true,
    customClass: {
      ...base.customClass,
      confirmButton: danger ? "gymx-confirm gymx-danger" : "gymx-confirm",
    },
  });
  return result.isConfirmed;
};
