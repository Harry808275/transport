import Echo from "laravel-echo";
import Pusher from "pusher-js";

declare global {
  interface Window {
    Pusher: typeof Pusher;
  }
}

if (typeof window !== "undefined") {
  window.Pusher = Pusher;
}

const pusherKey = process.env.NEXT_PUBLIC_PUSHER_KEY;

export const echo =
  typeof window === "undefined" || !pusherKey
    ? null
    : new Echo({
        broadcaster: "pusher",
        key: pusherKey,
        cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER || "mt1",
        wsHost: process.env.NEXT_PUBLIC_PUSHER_HOST ?? "127.0.0.1",
        wsPort: Number(process.env.NEXT_PUBLIC_PUSHER_PORT ?? 6001),
        forceTLS: false,
        disableStats: true,
      });

