"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/navbar/navbar";
import Footer from "@/components/footer";

export function SiteHeader() {
  return <Navbar />;
}

export function SiteFooter() {
  return usePathname() === "/auth/login" ? null : <Footer />;
}
