import { Card, CardContent } from "@/components/ui/card";

export default function Hourly({ items }) {
  return (
    <section className="mb-10">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="text-xl font-semibold bg-gradient-to-r from-sky-600 to-emerald-500 bg-clip-text text-transparent dark:from-sky-300 dark:to-emerald-300">Hourly Forecast</h2>
        <span className="text-xs text-slate-600 dark:text-sky-200">Next 12 hours</span>
      </div>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {items.map((h) => (
          <Card key={h.time} className="min-w-[110px] rounded-2xl">
            <CardContent className="py-4 text-center">
              <p className="text-xs text-slate-600 dark:text-sky-200">{h.time}</p>
              <p className="text-2xl my-1">{h.icon}</p>
              <p className="font-semibold">{h.temp}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}


