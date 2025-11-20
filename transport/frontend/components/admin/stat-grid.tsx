type Stat = {
  label: string;
  value: string | number;
  subtext?: string;
};

export function StatGrid({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-xl border border-border bg-white p-4 shadow-sm"
        >
          <p className="text-sm text-muted-foreground">{stat.label}</p>
          <p className="text-2xl font-semibold">{stat.value}</p>
          {stat.subtext && (
            <p className="text-xs text-muted-foreground">{stat.subtext}</p>
          )}
        </div>
      ))}
    </div>
  );
}

