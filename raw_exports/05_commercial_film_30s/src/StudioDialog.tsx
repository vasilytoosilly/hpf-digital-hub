import { useLayoutEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

export default function StudioDialog({
  title,
  close,
  children,
}: {
  title: string;
  close?: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="studio-dialog"
      aria-labelledby="panel-title"
      onCancel={(e) => {
        e.preventDefault();
        close?.();
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close?.();
      }}
    >
      <div className="panel-body">
        <div className="panel-heading">
          <h2 id="panel-title">{title}</h2>
          {close && (
            <button aria-label="Close" onClick={close}>
              <X size={19} />
            </button>
          )}
        </div>
        {children}
      </div>
    </dialog>
  );
}
