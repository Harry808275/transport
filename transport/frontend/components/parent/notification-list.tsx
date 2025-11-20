type Notification = {
  id: number;
  message: string;
  created_at: string;
};

export function NotificationList({ items }: { items: Notification[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li
          key={item.id}
          className="rounded-lg border border-border bg-white p-3 shadow-sm"
        >
          <p className="text-sm font-medium">{item.message}</p>
          <p className="text-xs text-muted-foreground">
            {new Date(item.created_at).toLocaleString()}
          </p>
        </li>
      ))}
    </ul>
  );
}

