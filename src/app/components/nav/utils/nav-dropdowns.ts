import { getNavigationItemsFromSiteData } from "./nav-utils";

export type NavDropdownConfig = {
  label: string;
  useDropdown?: boolean;
  items: Array<{ label: string; href: string; description?: string }>;
};

function readDropdown(
  siteData: unknown,
  key: "servicesDropdown" | "contactDropdown"
): NavDropdownConfig | undefined {
  const raw = (siteData as Record<string, unknown>)?.[key];
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const row = raw as NavDropdownConfig;
  if (!row.label || !Array.isArray(row.items) || row.items.length === 0) return undefined;
  if (row.useDropdown === false) return undefined;
  return row;
}

/** Fallback when import missed contact submenu (e.g. useful-information). */
function synthesizeContactDropdown(siteData: unknown): NavDropdownConfig | undefined {
  const pages = (siteData as { pages?: Array<{ path?: string; title?: string }> })?.pages;
  if (!Array.isArray(pages)) return undefined;

  const useful = pages.find((p) =>
    String(p.path || "").toLowerCase().includes("useful-information")
  );
  if (!useful?.path) return undefined;

  const navItems = getNavigationItemsFromSiteData(siteData);
  const contact = navItems.find((i) => /contact/i.test(i.label));
  const parentLabel = contact?.label || "Contact Us";
  const parentHref = contact?.href || "/contact";

  const usefulHref = useful.path.startsWith("/") ? useful.path : `/${useful.path}`;
  const usefulLabel =
    useful.title?.trim() ||
    "Useful Information";

  const items = [
    { label: parentLabel, href: parentHref, description: parentLabel },
    { label: usefulLabel, href: usefulHref, description: usefulLabel },
  ];

  return { label: parentLabel, useDropdown: true, items };
}

export function getServicesDropdownConfig(siteData: unknown): NavDropdownConfig | undefined {
  const fromFooter = (siteData as { footerLinks?: { services?: NavDropdownConfig["items"] } })
    ?.footerLinks?.services;
  const direct = readDropdown(siteData, "servicesDropdown");
  if (direct) return direct;
  if (fromFooter?.length) {
    return { label: "Services", useDropdown: true, items: fromFooter };
  }
  return undefined;
}

export function getContactDropdownConfig(siteData: unknown): NavDropdownConfig | undefined {
  const direct = readDropdown(siteData, "contactDropdown");
  if (direct && direct.items.length >= 2) return direct;
  return synthesizeContactDropdown(siteData);
}

export function isNavDropdownTrigger(
  linkLabel: string,
  config: NavDropdownConfig | undefined
): boolean {
  return (
    !!config &&
    config.useDropdown !== false &&
    Array.isArray(config.items) &&
    config.items.length > 0 &&
    linkLabel === config.label
  );
}
