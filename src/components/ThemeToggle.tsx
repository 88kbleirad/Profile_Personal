import { useState, useRef, useEffect } from "react";
import { Sun, Moon, Laptop, Check, Palette } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";
import { CATPPUCCIN_FLAVORS, type CatppuccinFlavor } from "@/lib/theme-types";

export default function ThemeToggle() {
  const { mode, actualFlavor, setMode, setFlavor } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen]);

  const currentFlavorInfo = CATPPUCCIN_FLAVORS.find((f) => f.id === actualFlavor);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex min-h-11 items-center gap-2 border border-ctp-surface1 bg-ctp-surface0/80 px-3 py-1.5 text-xs font-medium text-ctp-text transition-all hover:border-ctp-lavender hover:bg-ctp-surface1 focus:outline-none focus-visible:outline-2 focus-visible:outline-ctp-lavender"
        aria-expanded={isOpen}
        aria-haspopup="true"
        title="Chuyển đổi theme Catppuccin & Chế độ Sáng/Tối"
      >
        {mode === "system" ? (
          <Laptop className="h-4 w-4 text-ctp-subtext0" />
        ) : actualFlavor === "latte" ? (
          <Sun className="h-4 w-4 text-ctp-yellow" />
        ) : (
          <Moon className="h-4 w-4 text-ctp-lavender" />
        )}

        <span className="hidden sm:inline capitalize">{currentFlavorInfo?.name || "Theme"}</span>

        {/* Small color dot indicator */}
        <span
          className="h-2 w-2 rounded-full border border-ctp-surface1"
          style={{ backgroundColor: currentFlavorInfo?.accent || "#89b4fa" }}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-64 border border-ctp-surface1 bg-ctp-mantle p-2 shadow-2xl backdrop-blur-md animate-in fade-in zoom-in-95 duration-100">
          {/* Section: Mode */}
          <div className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-ctp-subtext0">
            Chế độ
          </div>
          <div className="grid grid-cols-3 gap-1 p-1">
            <button
              type="button"
              onClick={() => {
                setMode("light");
                setIsOpen(false);
              }}
              className={`flex flex-col items-center justify-center gap-1 border p-2 text-xs transition-colors ${
                mode === "light"
                  ? "border-ctp-lavender bg-ctp-surface1 font-medium text-ctp-text"
                  : "border-ctp-surface0 bg-ctp-surface0/40 text-ctp-subtext0 hover:bg-ctp-surface0 hover:text-ctp-text"
              }`}
            >
              <Sun className="h-4 w-4 text-ctp-yellow" />
              Sáng
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("dark");
                setIsOpen(false);
              }}
              className={`flex flex-col items-center justify-center gap-1 border p-2 text-xs transition-colors ${
                mode === "dark"
                  ? "border-ctp-lavender bg-ctp-surface1 font-medium text-ctp-text"
                  : "border-ctp-surface0 bg-ctp-surface0/40 text-ctp-subtext0 hover:bg-ctp-surface0 hover:text-ctp-text"
              }`}
            >
              <Moon className="h-4 w-4 text-ctp-lavender" />
              Tối
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("system");
                setIsOpen(false);
              }}
              className={`flex flex-col items-center justify-center gap-1 border p-2 text-xs transition-colors ${
                mode === "system"
                  ? "border-ctp-lavender bg-ctp-surface1 font-medium text-ctp-text"
                  : "border-ctp-surface0 bg-ctp-surface0/40 text-ctp-subtext0 hover:bg-ctp-surface0 hover:text-ctp-text"
              }`}
            >
              <Laptop className="h-4 w-4 text-ctp-sapphire" />
              Hệ thống
            </button>
          </div>

          <div className="my-2 border-t border-ctp-surface0" />

          {/* Section: Catppuccin Flavors */}
          <div className="flex items-center gap-1.5 px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-ctp-subtext0">
            <Palette className="h-3 w-3 text-ctp-lavender" />
            Catppuccin Flavors
          </div>

          <div className="space-y-1 p-1">
            {CATPPUCCIN_FLAVORS.map((f) => {
              const isSelected = actualFlavor === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setFlavor(f.id as CatppuccinFlavor);
                    setIsOpen(false);
                  }}
                  className={`flex w-full items-center justify-between border px-2.5 py-1.5 text-xs transition-colors ${
                    isSelected
                      ? "border-ctp-lavender bg-ctp-surface1/70 font-medium text-ctp-text"
                      : "border-transparent text-ctp-subtext1 hover:border-ctp-surface1 hover:bg-ctp-surface0/80 hover:text-ctp-text"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {/* Visual Color Palette preview dots */}
                    <div className="flex items-center -space-x-1">
                      <span
                        className="h-3 w-3 rounded-full border border-ctp-surface1 shadow-sm"
                        style={{ backgroundColor: f.base }}
                      />
                      <span
                        className="h-3 w-3 rounded-full border border-ctp-surface1 shadow-sm"
                        style={{ backgroundColor: f.accent }}
                      />
                      <span
                        className="h-3 w-3 rounded-full border border-ctp-surface1 shadow-sm"
                        style={{ backgroundColor: f.text }}
                      />
                    </div>
                    <div className="text-left">
                      <div className="font-semibold text-ctp-text">{f.name}</div>
                      <div className="text-[10px] text-ctp-subtext0">{f.description}</div>
                    </div>
                  </div>

                  {isSelected && <Check className="h-4 w-4 text-ctp-lavender" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
