"use client";

import { Slot } from "@radix-ui/react-slot";
import { useRouter } from "next/navigation";

// Keeps the existing entry points (including the quote flow) working.
export function LoginDialog({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  return (
    <Slot onClick={() => {
      if (window.location.pathname === "/auth/login") return;
      const returnTo = window.location.pathname + window.location.search;
      router.push(`/auth/login?returnTo=${encodeURIComponent(returnTo)}`);
    }}>
      {children}
    </Slot>
  );
}
