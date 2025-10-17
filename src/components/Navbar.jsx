import { Cloud, Moon, SunMedium, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useRef, useState } from "react";

export default function Navbar({ isDark, onToggleTheme }) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <nav className="relative flex justify-between items-center mb-8">
      <div className="text-2xl font-semibold tracking-wide flex items-center gap-2">
        <Cloud className="w-6 h-6" /> <span className="bg-gradient-to-r from-sky-500 to-emerald-400 bg-clip-text text-transparent">Nimbus</span>
      </div>

      {/* Desktop links (lg and up) */}
      <div className="hidden lg:flex items-center gap-4 text-sm">
        <a href="#" className="hover:text-sky-700 text-slate-700 dark:text-white/90 dark:hover:text-sky-300">Home</a>
        <a href="#" className="hover:text-sky-700 text-slate-700 dark:text-white/90 dark:hover:text-sky-300">Forecast</a>
        <a href="#" className="hover:text-sky-700 text-slate-700 dark:text-white/90 dark:hover:text-sky-300">Settings</a>
        <Button aria-label="Toggle theme" onClick={onToggleTheme} className="ml-2 rounded-full bg-white/80 px-3 py-2 text-slate-800 hover:bg-white shadow-sm dark:bg-slate-900/60 dark:text-white dark:hover:bg-slate-900/80 border border-transparent dark:border-white/10">
          {isDark ? <SunMedium className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </Button>
      </div>

      {/* Hamburger (md and smaller) */}
      <div className="lg:hidden flex items-center gap-2 z-10">
        <Button aria-label="Toggle theme" onClick={onToggleTheme} className="rounded-full bg-white/80 px-3 py-2 text-slate-800 hover:bg-white shadow-sm dark:bg-slate-900/60 dark:text-white dark:hover:bg-slate-900/80 border border-transparent dark:border-white/10">
          {isDark ? <SunMedium className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </Button>
        <button
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen(v => !v)}
          className="inline-flex items-center justify-center rounded-md p-2 text-slate-700 hover:bg-white/70 dark:text-white/90 dark:hover:bg-slate-900/60 border border-transparent dark:border-white/10"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden">
          <div
            className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div
            ref={panelRef}
            className="fixed right-0 top-0 z-50 h-full w-64 max-w-[80vw] border-l border-slate-200/80 bg-white/95 shadow-xl dark:bg-slate-900/95 dark:border-white/10"
            role="menu"
            aria-label="Mobile navigation"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200/80 dark:border-white/10">
              <div className="text-lg font-semibold">Menu</div>
              <button aria-label="Close menu" onClick={() => setOpen(false)} className="rounded-md p-2 text-slate-700 hover:bg-white/70 dark:text-white/90 dark:hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="p-2 text-sm">
              <a onClick={() => setOpen(false)} href="#" className="flex items-center justify-between px-3 py-3 rounded-md text-slate-800 hover:bg-slate-100 dark:text-white/90 dark:hover:bg-slate-800">Home</a>
              <a onClick={() => setOpen(false)} href="#" className="flex items-center justify-between px-3 py-3 rounded-md text-slate-800 hover:bg-slate-100 dark:text-white/90 dark:hover:bg-slate-800">Forecast</a>
              <a onClick={() => setOpen(false)} href="#" className="flex items-center justify-between px-3 py-3 rounded-md text-slate-800 hover:bg-slate-100 dark:text-white/90 dark:hover:bg-slate-800">Settings</a>
              <div className="mt-2 px-3">
                <Button aria-label="Toggle theme" onClick={onToggleTheme} className="w-full justify-center rounded-full bg-white/80 px-3 py-2 text-slate-800 hover:bg-white shadow-sm dark:bg-slate-900/60 dark:text-white dark:hover:bg-slate-900/80 border border-transparent dark:border-white/10">
                  {isDark ? <SunMedium className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </Button>
              </div>
            </nav>
          </div>
        </div>
      )}
    </nav>
  );
}


