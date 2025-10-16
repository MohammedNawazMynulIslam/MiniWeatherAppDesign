import { Cloud, Moon, SunMedium } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Navbar({ isDark, onToggleTheme }) {
  return (
    <nav className="flex justify-between items-center mb-8">
      <div className="text-2xl font-semibold tracking-wide flex items-center gap-2">
        <Cloud className="w-6 h-6" /> <span className="bg-gradient-to-r from-sky-500 to-emerald-400 bg-clip-text text-transparent">Nimbus</span>
      </div>
      <div className="flex items-center gap-4 text-sm">
        <a href="#" className="hover:text-sky-700 text-slate-700 dark:text-white/90 dark:hover:text-sky-300">Home</a>
        <a href="#" className="hover:text-sky-700 text-slate-700 dark:text-white/90 dark:hover:text-sky-300">Forecast</a>
        <a href="#" className="hover:text-sky-700 text-slate-700 dark:text-white/90 dark:hover:text-sky-300">Settings</a>
        <Button aria-label="Toggle theme" onClick={onToggleTheme} className="ml-2 rounded-full bg-white/80 px-3 py-2 text-slate-800 hover:bg-white shadow-sm dark:bg-slate-900/60 dark:text-white dark:hover:bg-slate-900/80 border border-transparent dark:border-white/10">
          {isDark ? <SunMedium className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </Button>
      </div>
    </nav>
  );
}


