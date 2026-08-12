import { IoClose } from "react-icons/io5";

function ModalCloseButton({ onClick, title = "Close" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--color-line)] text-[var(--color-muted)] transition hover:border-white/25 hover:text-white"
    >
      <IoClose size={18} />
    </button>
  );
}

export default ModalCloseButton;
