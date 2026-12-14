"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const links = [
  { href: "/admin", label: "Resumen" },
  { href: "/admin/voluntarios", label: "Gestión de voluntarios" },
  { href: "/admin/donaciones", label: "Donaciones" },
  { href: "/admin/eventos", label: "Eventos" },
  { href: "/admin/multimedia", label: "Multimedia" },
  { href: "/admin/contenido", label: "Textos de portada" },
];

export default function AdminSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function cerrarSesion() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/logout", { method: "POST" });
      if (!response.ok) throw new Error("No fue posible cerrar la sesión.");
      setOpen(false);
      router.push("/login");
      router.refresh();
    } catch {
      setError("No se pudo cerrar la sesión. Intenta de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside className="admin-sidebar cv-admin-sidebar">
      <div className="cv-admin-topbar">
        <div className="admin-logo cv-admin-brand">
          <Image src="/images/logo.png" alt="" width={54} height={46} className="cv-admin-logo" />
          <div><h2>Corazón Valiente</h2><span>Administración</span></div>
        </div>
        <button type="button" className="cv-admin-toggle" aria-label={open ? "Cerrar menú" : "Abrir menú"} aria-expanded={open} aria-controls="cv-admin-navigation" onClick={() => setOpen(value => !value)}>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>
      </div>
      <div id="cv-admin-navigation" className={`cv-admin-navigation${open ? " is-open" : ""}`} onKeyDown={event => { if (event.key === "Escape") setOpen(false); }}>
        <nav aria-label="Administración">
          {links.map(link => <Link key={link.href} href={link.href} aria-current={(link.href === "/admin" ? pathname === link.href : pathname === link.href || pathname.startsWith(link.href + "/")) ? "page" : undefined} onClick={() => setOpen(false)}>{link.label}</Link>)}
        </nav>
        <div className="cv-admin-sidebar-actions">
          <Link href="/" onClick={() => setOpen(false)}>Ver sitio web <span aria-hidden="true">↗</span></Link>
          <button type="button" className="cv-admin-logout" onClick={cerrarSesion} disabled={busy}>{busy ? "Cerrando sesión…" : "Cerrar sesión"}</button>
          {error && <p role="alert">{error}</p>}
        </div>
      </div>
    </aside>
  );
}
