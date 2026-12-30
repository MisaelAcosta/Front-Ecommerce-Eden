"use client";

import { Slot } from "@radix-ui/react-slot";
import { useNavigationTransition } from "@/components/navigation-transition-provider";

// Keeps the existing entry points (including the quote flow) working.
export function LoginDialog({ children }: { children: React.ReactNode }) {
  const { navigateWithTransition } = useNavigationTransition();
  return (
    <Slot onClick={() => {
      if (window.location.pathname === "/auth/login") return;
      const returnTo = window.location.pathname + window.location.search;
      navigateWithTransition(`/auth/login?returnTo=${encodeURIComponent(returnTo)}`);
    }}>
      {children}
    </Slot>
  );
}
