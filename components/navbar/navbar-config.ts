export type NavbarItem = {
  href: string;
  label: string;
  mobileNumber: string;
  matches: (pathname: string) => boolean;
  hidden?: boolean;
};

// Agrupamos las reglas de rutas del navbar en un solo archivo para que
// escritorio y mobile compartan exactamente la misma logica.
export const PRIMARY_NAV_ITEMS: NavbarItem[] = [
  {
    href: "/",
    label: "Inicio",
    mobileNumber: "01",
    matches: (pathname) => pathname === "/",
  },
  {
    href: "/category/todos-los-productos",
    label: "Catálogo",
    mobileNumber: "02",
    matches: (pathname) =>
      pathname.startsWith("/category/") || pathname.startsWith("/product"),
  },
  {
    href: "/servicio",
    label: "Servicios",
    mobileNumber: "03",
    matches: (pathname) => pathname.startsWith("/servicio"),
  },
  {
    href: "/cotiza",
    label: "Imprime",
    mobileNumber: "04",
    matches: (pathname) => pathname.startsWith("/cotiza"),
    // Oculto temporalmente del navbar; la ruta sigue disponible para desarrollo.
    hidden: true,
  },
];

export function isNavItemCurrent(pathname: string, item: NavbarItem) {
  return item.matches(pathname);
}

export function getVisibleMobileNavItems(pathname: string) {
  const availableItems = PRIMARY_NAV_ITEMS.filter((item) => !item.hidden);
  const currentItem = availableItems.find((item) =>
    isNavItemCurrent(pathname, item)
  );

  // En rutas auxiliares (Favoritos, Checkout, Perfil), el logo ya permite volver
  // al inicio. Asi el overlay conserva tres enlaces y no se desborda en movil.
  if (!currentItem) {
    return availableItems.filter((item) => item.href !== "/");
  }

  return availableItems.filter((item) => item.href !== currentItem.href);
}
