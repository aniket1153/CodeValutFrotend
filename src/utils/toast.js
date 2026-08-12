import { toast } from "react-toastify";

export function getErrorMessage(err, fallback = "Something went wrong") {
  return (
    err?.response?.data?.message ||
    err?.response?.data?.msg ||
    err?.message ||
    fallback
  );
}

export function toastSuccess(message) {
  if (!message) return;
  toast.success(message);
}

export function toastError(errOrMessage, fallback) {
  if (typeof errOrMessage === "string") {
    toast.error(errOrMessage || fallback || "Something went wrong");
    return;
  }
  toast.error(getErrorMessage(errOrMessage, fallback));
}

export function toastInfo(message) {
  if (!message) return;
  toast.info(message);
}
