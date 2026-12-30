"use client";

import { ArrowUpRight, Instagram, Menu, X, Youtube } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { LoginDialog } from "@/components/auth/login-dialog";
import { getVisibleMobileNavItems, isNavItemCurrent } from "@/components/navbar/navbar-config";
import { ProfileSheet } from "@/components/profile/profile-sheet";
import type {
  CurrentUser,
  ProfileData,
} from "@/components/profile/profile-types";
import TransitionLink from "@/components/transition-link";

// Animacion radial del overlay para mantener el efecto actual del menu.
const overlayVariants = (originPx: string): Variants => ({
  initial: {
    clipPath: `circle(0px at ${originPx})`,
  },
  animate: {
    clipPath: `circle(200vmax at ${originPx})`,
    transition: {
      duration: 0.5,
      ease: [0.42, 0, 0.58, 1],
    },
  },
  exit: {
    clipPath: `circle(0px at ${originPx})`,
    transition: {
      duration: 0.4,
      ease: [0.42, 0, 0.58, 1],
    },
  },
});

const listVariants: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.15,
    },
  },
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 8,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
      ease: [0.42, 0, 0.58, 1],
    },
  },
};

type ItemsMenuMobileProps = {
  scrolled: boolean;
  onLogout?: () => void;
};

export default function ItemsMenuMobile({ scrolled, onLogout }: ItemsMenuMobileProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [originPx, setOriginPx] = useState("100% 0%");
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loadingUser, setLoadingUser] = useState(false);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const profileTriggerRef = useRef<HTMLButtonElement | null>(null);

  // Calculamos el origen del clipPath para que la apertura nazca desde el boton.
  const computeOrigin = () => {
    if (!btnRef.current) return;

    const rect = btnRef.current.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    setOriginPx(`${x}px ${y}px`);
  };

  const fetchUser = async () => {
    setLoadingUser(true);

    try {
      const res = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      if (!res.ok) {
        setUser(null);
        setProfile(null);
        return;
      }

      const data = await res.json();
      setUser(data.user ?? null);
      setProfile(data.profile ?? null);
    } catch {
      setUser(null);
      setProfile(null);
    } finally {
      setLoadingUser(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    computeOrigin();
    fetchUser();
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    computeOrigin();
    const onResize = () => computeOrigin();
    window.addEventListener("resize", onResize);

    return () => window.removeEventListener("resize", onResize);
  }, [isOpen]);

  // Bloqueamos el scroll del documento mientras el menu overlay esta abierto.
  useEffect(() => {
    if (isOpen) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overscrollBehavior = "contain";
    } else {
      document.documentElement.style.overflow = "";
      document.body.style.overscrollBehavior = "";
    }

    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overscrollBehavior = "";
    };
  }, [isOpen]);

  const closeMenu = () => setIsOpen(false);
  const primaryNavItems = getVisibleMobileNavItems();
  const visibleNavItems = [
    ...primaryNavItems,
    {
      href: "/loved-product",
      label: "Favoritos",
      mobileNumber: String(primaryNavItems.length + 1).padStart(2, "0"),
      matches: (currentPath: string) => currentPath.startsWith("/loved-product"),
    },
  ];
  const hasCurrentItem = visibleNavItems.some((item) => isNavItemCurrent(pathname, item));

  const handleToggle = () => {
    const next = !isOpen;
    setIsOpen(next);

    if (next) {
      fetchUser();
    }
  };

  const overlay = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="overlay"
          className="fixed inset-0 z-[3000] isolate bg-black tracking-[-0.07em]"
          variants={overlayVariants(originPx)}
          initial="initial"
          animate="animate"
          exit="exit"
          onClick={closeMenu}
        >
          <div
            className="relative h-full w-full"
            onClick={(event) => event.stopPropagation()}
          >
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: "easeInOut" }}
              className="absolute top-4 left-0 right-0 flex items-center
              justify-between px-5 pt-5"
            >
              <motion.button
                onClick={closeMenu}
                aria-label="Cerrar menu"
                initial={{ opacity: 0, scale: 0.95, rotate: -10 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.95, rotate: -10 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                className="absolute top-4 left-5 cursor-pointer rounded-md p-2 text-white"
              >
                <X className="h-6 w-6" />
              </motion.button>
            </motion.div>

            <motion.div
              className="flex h-full w-full flex-col overflow-y-auto px-5 pt-24 pb-8"
              variants={listVariants}
              initial="hidden"
              animate="show"
            >
              {/* Conservamos todas las secciones visibles y destacamos la ruta actual. */}
              <div className="flex-1">
                <motion.div variants={itemVariants} className="space-y-10">
                  {visibleNavItems.map((item, index) => (
                    <div
                      key={item.href}
                      className={index === 0 ? "relative pt-10" : "relative"}
                    >
                      <span className={`absolute -top-4 right-0 text-xs font-semibold text-[#ADFE00] ${hasCurrentItem && !isNavItemCurrent(pathname, item) ? "opacity-50" : ""}`}>
                        {item.mobileNumber}
                      </span>
                      <TransitionLink
                        href={item.href}
                        aria-current={isNavItemCurrent(pathname, item) ? "page" : undefined}
                        className={`block text-[clamp(3rem,10vw,4.5rem)] font-semibold leading-none tracking-[-0.07em] ${hasCurrentItem && !isNavItemCurrent(pathname, item) ? "text-white/50" : "text-white"}`}
                        onClick={closeMenu}
                      >
                        {item.label}
                      </TransitionLink>
                    </div>
                  ))}

                  <div>
                    {loadingUser ? (
                      <span role="status" className="block text-3xl font-semibold text-white/50">Cargando...</span>
                    ) : user ? (
                      <button
                        className={`block text-[clamp(2.5rem,10vw,4.5rem)] font-semibold leading-none tracking-[-0.07em] ${hasCurrentItem ? "text-white/50" : "text-white"}`}
                        type="button"
                        onClick={() => {
                          closeMenu();
                          profileTriggerRef.current?.click();
                        }}
                      >
                        Mi cuenta
                      </button>
                    ) : (
                      <LoginDialog>
                        <button
                          className={`block text-[clamp(2.5rem,10vw,4.5rem)] font-semibold leading-none tracking-[-0.07em] ${hasCurrentItem ? "text-white/50" : "text-white"}`}
                          type="button"
                          onClick={closeMenu}
                        >
                          Ingresar
                        </button>
                      </LoginDialog>
                    )}
                  </div>
                </motion.div>
              </div>

              {/* Footer del overlay con links externos. */}
              <motion.div variants={itemVariants} className="pb-10">
                <div className="mb-4 pl-3 text-xs text-white/50">(Redes)</div>

                <div className="flex items-center justify-between gap-4 px-3 text-xl">
                  <TransitionLink
                    href="https://www.instagram.com/eden.3d_/"
                    target="_blank"
                    className="inline-flex items-center gap-2 font-bold tracking-[-0.07em] text-white/90"
                  >
                    <Instagram className="h-4 w-4" />
                    Instagram
                    <ArrowUpRight className="h-4 w-4 text-white/60" />
                  </TransitionLink>

                  <TransitionLink
                    href="https://youtube.com"
                    target="_blank"
                    className="inline-flex items-center gap-2 font-bold tracking-[-0.07em] text-white/90"
                  >
                    <Youtube className="h-5 w-5" />
                    YouTube
                    <ArrowUpRight className="h-4 w-4 text-white/90" />
                  </TransitionLink>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <button
        ref={btnRef}
        onClick={handleToggle}
        aria-label={isOpen ? "Cerrar menu" : "Abrir menu"}
        aria-expanded={isOpen}
        className={`
          relative z-[2100]
          shrink-0 rounded-md bg-none p-1.5 duration-300 sm:p-2
          ${scrolled ? "text-black" : "text-white"}
        `}
      >
        <motion.div
          initial={false}
          animate={{ rotate: isOpen ? 90 : 0, scale: isOpen ? 1.05 : 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 22 }}
        >
          {isOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-6 w-6" strokeWidth={2.5} />
          )}
        </motion.div>
      </button>

      {mounted ? createPortal(overlay, document.body) : null}
      {user && (
        <ProfileSheet
          user={user}
          profile={profile ?? undefined}
          onLogout={() => {
            setUser(null);
            setProfile(null);
            onLogout?.();
          }}
        >
          <button ref={profileTriggerRef} type="button" className="hidden" tabIndex={-1} aria-label="Abrir mi cuenta" />
        </ProfileSheet>
      )}
    </>
  );
}
