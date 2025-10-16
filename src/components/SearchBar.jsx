import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SearchBar({ value, onChange, onSubmit, loading }) {
  return (
    <div className="flex items-center gap-2 mb-8 rounded-2xl p-2 liquid-glass">
      <Search className="text-sky-700 w-5 h-5 ml-2 dark:text-sky-200" />
      <input
        type="text"
        placeholder="Search city..."
        className="bg-transparent outline-none w-full placeholder-slate-500 text-slate-800 dark:text-white dark:placeholder-sky-300"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') onSubmit(); }}
      />
      <Button onClick={onSubmit} className="bg-sky-600 hover:bg-sky-500 px-4 py-2 text-white rounded-xl shadow-sm focus:ring-2 focus:ring-sky-400">
        {loading ? 'Loading...' : 'Search'}
      </Button>
    </div>
  );
}


