"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ProfileMenu } from "./profile-menu";
import { ProfileOrdersView } from "./profile-orders-view";
import { ProfileInfoForm } from "./profile-info-form";
import type { CurrentUser, ProfileData, ProfileView } from "./profile-types";

type ProfileSheetProps = {
  user: CurrentUser;
  profile?: ProfileData | null;
  onLogout?: () => void;
  children?: React.ReactNode;
};

export function ProfileSheet({
  user,
  profile,
  onLogout,
  children,
}: ProfileSheetProps) {
  // ESTADO DE NAVEGACION INTERNA
  // Decide que vista se muestra dentro del mismo panel lateral: menu, pedidos o info.
  const [view, setView] = useState<ProfileView>("menu");
  const [savedProfile, setSavedProfile] = useState<ProfileData | null>(profile ?? null);
  const [open, setOpen] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const router = useRouter();

  // ACCION VOLVER
  // La usan Info y Pedidos para regresar a la portada del perfil sin cerrar el Sheet.
  const handleBackToMenu = () => setView("menu");

  // ACCION CERRAR SESION
  // Cierra la cookie de autenticacion, actualiza el icono de navegacion y refresca la pagina.
  const handleLogout = async () => {
    setLogoutError(null);
    try {
      const res = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      if (!res.ok) {
        setLogoutError("No se pudo cerrar sesión. Inténtalo nuevamente en un momento.");
        return;
      }

      onLogout?.();
      setOpen(false);
      router.refresh();
    } catch (err) {
      console.error("Error al cerrar sesion:", err);
      setLogoutError("No se pudo cerrar sesión. Revisa tu conexión e inténtalo otra vez.");
    }
  };

  return (
    // CONTENEDOR SHEET
    // Al cerrar el panel, siempre reinicia en el menu para no abrir directamente una vista anterior.
    <Sheet
      open={open}
      onOpenChange={(open) => {
        setOpen(open);
        if (!open) { setView("menu"); setLogoutError(null); }
      }}
    >
      {/* DISPARADOR DEL PERFIL: normalmente es el icono del usuario del navbar. */}
      <SheetTrigger asChild>
        {children ? (
          children
        ) : (
          <button
            className="
              hidden cursor-pointer rounded-2xl border border-black px-4 py-1
              font-bold transition duration-200 ease-in-out hover:bg-[#1B2C1C]
               hover:text-white
              md:flex
            "
          >
            Perfil
          </button>
        )}
      </SheetTrigger>

      {/* PANEL LATERAL: ancho total en movil y 380px desde tablet/escritorio. */}
      <SheetContent
        side="right"
        data-lenis-prevent
        className="w-full gap-0 border-l-0 bg-white p-0 text-black tracking-[-0.07em] sm:w-[min(580px,100vw)] sm:max-w-[580px] [&>button]:z-10 [&>button]:rounded-full [&>button]:bg-[#f2f2f2] [&>button]:p-2"
      >
        <SheetTitle className="sr-only">Mi cuenta</SheetTitle>
        {logoutError && <p role="alert" className="mx-6 mt-6 text-sm text-red-700">{logoutError}</p>}
        {/* VISTA 01: portada con enlaces a Pedidos e Info. */}
        {view === "menu" && (
          <ProfileMenu
            user={user}
            profile={savedProfile}
            onChangeView={setView}
            onLogout={handleLogout}
          />
        )}

        {/* VISTA 02: historial y estado de las compras del usuario. */}
        {view === "compras" && (
          <ProfileOrdersView onBack={handleBackToMenu} />
        )}

        {/* VISTA 03: formulario de datos personales y direccion de despacho. */}
        {view === "info" && (
          <ProfileInfoForm
            onBack={handleBackToMenu}
            userId={user.id}
            initialProfile={savedProfile}
            onSaved={setSavedProfile}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}
