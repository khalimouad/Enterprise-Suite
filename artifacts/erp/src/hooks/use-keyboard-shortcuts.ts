import { useEffect } from "react";

interface ShortcutConfig {
  onNewRecord?: () => void;
  onEscape?: () => void;
}

export function useKeyboardShortcuts({ onNewRecord, onEscape }: ShortcutConfig = {}) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "n" && (e.metaKey || e.ctrlKey) && onNewRecord) {
        e.preventDefault();
        onNewRecord();
      }

      if (e.key === "Escape" && onEscape) {
        onEscape();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onNewRecord, onEscape]);
}
