"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "./login-form";
import { RegisterForm } from "./register-form";
import { RecoverForm } from "./recover-form";

export function AuthPage() {
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");

  return (
    <div className="min-h-dvh bg-white px-4 pb-4 pt-24 text-black tracking-[-0.07em] lg:px-6 lg:pb-6 lg:pt-28">
      <div className="mx-auto flex min-h-[calc(100dvh-7rem)] max-w-[1600px] flex-col lg:grid lg:grid-cols-2 lg:gap-6">
      <aside className="relative hidden min-h-[620px] overflow-hidden rounded-[15px] bg-[#174b2b] lg:block">
        <Image src="/profile-background.png" alt="" fill priority sizes="50vw" className="object-cover" />
        <Link href="/" className="absolute left-8 top-7 z-10 inline-flex min-h-11 items-center gap-2 text-[15px] font-medium text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
          <ArrowLeft size={16} aria-hidden="true" /> Volver a la tienda
        </Link>
        <div className="absolute bottom-12 left-6 right-6 text-white">
          <p className="text-4xl font-semibold leading-tight xl:text-5xl">Tu mundo, en 3D.</p>
          <p className="mt-3 text-base">Bienvenido a Eden.</p>
        </div>
      </aside>
      <div className="lg:hidden">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm text-[#444] hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black">
          <ArrowLeft size={16} aria-hidden="true" /> Volver a la tienda
        </Link>
        <div className="relative mt-2 h-[143px] overflow-hidden rounded-[5px] bg-[#174b2b]">
          <Image src="/profile-background.png" alt="" fill sizes="100vw" className="object-cover" />
        </div>
      </div>
      <div className="relative flex flex-1 flex-col lg:min-h-[700px]">
        <div className="flex flex-1 items-center py-14 lg:px-8 lg:py-12">
          <div className={`mx-auto w-full ${mode === "register" ? "max-w-[590px]" : "max-w-[440px]"}`}>
            {mode === "login" ? (
              <LoginForm onSwitchToRegister={() => setMode("register")} onSwitchToForgot={() => setMode("forgot")} />
            ) : mode === "register" ? (
              <RegisterForm onSwitchToLogin={() => setMode("login")} />
            ) : (
              <RecoverForm onSwitchToLogin={() => setMode("login")} />
            )}
          </div>
        </div>
        <div className="flex items-end justify-between gap-4 pb-2 lg:justify-end lg:pr-3">
          <Link href="/" aria-label="Eden 3D, ir al inicio" className="text-2xl font-bold">eden<span className="text-[#4caf50]">.</span></Link>
        </div>
      </div>
      </div>
    </div>
  );
}
