import { Card, CardContent } from "@/components/ui/card";

export default function Daily({ items }) {
  return (
    <section>
      <h2 className="text-xl font-semibold mb-4 bg-gradient-to-r from-sky-600 to-emerald-500 bg-clip-text text-transparent dark:from-sky-300 dark:to-emerald-300">7-Day Forecast</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
        {items.map((d) => (
          <Card key={d.day} className="rounded-2xl text-center">
            <CardContent className="py-4">
              <p className="font-semibold">{d.day}</p>
              <p className="text-2xl my-1">{d.icon}</p>
              <p className="text-sm text-slate-600 dark:text-sky-200">{d.high} / {d.low}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}


