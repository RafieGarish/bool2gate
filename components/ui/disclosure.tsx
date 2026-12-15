"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

interface Props {
  trigger: ReactNode;
  label?: string;
  buttonClass?: string;
  panelClass?: string;
  disabled?: boolean;
  children: (close: () => void) => ReactNode;
}

export function Disclosure({ trigger, label, buttonClass = "button", panelClass = "", disabled, children }: Props) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const wrapper = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div className="disclosure" ref={wrapper} onBlur={(event) => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <button type="button" id={`${id}-trigger`} ref={button} className={buttonClass} aria-label={label} title={label}
        aria-expanded={open && !disabled} aria-controls={id} disabled={disabled} onClick={() => setOpen(!open)}>
        {trigger}
      </button>
      <div id={id} hidden={!open || disabled} className={`popover ${panelClass}`}>
        {open && !disabled && children(() => { setOpen(false); document.getElementById(`${id}-trigger`)?.focus(); })}
      </div>
    </div>
  );
}
