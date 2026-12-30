"use client";

import Image from "next/image";
import { ArrowRight, Plus } from "lucide-react";
import type { CurrentUser, ProfileData, ProfileView } from "./profile-types";

type ProfileMenuProps = {
  user: CurrentUser;
  profile?: ProfileData | null;
  onChangeView: (view: ProfileView) => void;
  onLogout: () => void;
};

export function ProfileMenu({ user, profile, onChangeView, onLogout }: ProfileMenuProps) {
  const hasAddress = !!(profile?.calle && profile?.region && profile?.comuna);
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain bg-white">
      <header className="relative flex min-h-[220px] flex-col justify-end overflow-hidden bg-[#004629] px-6 pb-8 text-white sm:px-8">
        <Image src="/profile-background.png" alt="" fill sizes="580px" className="object-cover" />
        <div className="relative">
          <h2 className="text-[32px] font-semibold leading-tight">Bienvenido</h2>
          <p className="mt-1 break-all text-base text-white/85">{user.email}</p>
        </div>
      </header>
      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <section className="rounded-[5px] bg-[#efefef] p-5">
          <h3 className="text-lg font-medium">Datos de envío</h3>
          <p className="mt-2 text-sm leading-snug text-[#666]">{hasAddress ? `${profile?.calle} ${profile?.numero ?? ""}, ${profile?.comuna}, ${profile?.region}` : "Aún no tienes una dirección registrada. Agrega una para facilitar tus próximos pedidos."}</p>
          <button type="button" onClick={() => onChangeView("info")} className="ml-auto mt-4 flex min-h-11 items-center gap-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-black">
            {hasAddress ? "Ver y editar" : "Agregar"} <span className="grid size-8 place-items-center rounded-[3px] bg-black text-white"><Plus size={17} /></span>
          </button>
        </section>
        <section className="flex min-h-[180px] flex-col rounded-[5px] bg-[#efefef] p-5">
          <h3 className="text-lg font-medium">Pedidos</h3>
          <p className="mt-2 max-w-[250px] text-sm leading-snug text-[#666]">Revisa tus pedidos y mantente al tanto de tus compras.</p>
          <button type="button" onClick={() => onChangeView("compras")} className="ml-auto mt-auto flex min-h-11 items-center gap-2 rounded-[5px] bg-black px-4 text-sm text-white hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">Ver pedidos <ArrowRight size={16} /></button>
        </section>
        <button type="button" onClick={onLogout} className="mx-auto mt-auto min-h-11 px-4 pt-3 text-sm text-[#666] underline-offset-4 hover:text-black hover:underline">Cerrar sesión</button>
      </div>
    </div>
  );
}
