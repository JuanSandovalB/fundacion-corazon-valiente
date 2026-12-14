"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { FiMenu, FiX } from "react-icons/fi";

const links = [
  { label: "Nosotros", href: "/#nosotros" },
  { label: "Eventos", href: "/eventos" },
  { label: "Formación", href: "/cursos" },
  { label: "Voluntariado", href: "/#voluntariado" },
  { label: "Contacto", href: "/#contacto" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  return (
    <header className="cv-editorial-header" onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}>
      <div className="cv-editorial-nav-inner">
        <Link href="/" className="cv-editorial-brand" aria-label="Fundación Corazón Valiente, inicio" onClick={() => setOpen(false)}>
          <Image src="/images/logo.png" alt="Fundación Corazón Valiente" width={112} height={76} className="cv-editorial-logo" priority />
        </Link>
        <Link href="/dona" className="cv-mobile-donate" onClick={() => setOpen(false)}>Dona</Link>
        <button className="cv-editorial-menu-toggle" type="button" aria-expanded={open} aria-controls="cv-editorial-navigation" aria-label={open ? "Cerrar menú" : "Abrir menú"} onClick={() => setOpen(!open)}>
          {open ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
        </button>
        <nav id="cv-editorial-navigation" className={`cv-editorial-navigation${open ? " is-open" : ""}`} aria-label="Navegación principal">
          {links.map(({ label, href }) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} onClick={() => setOpen(false)}>{label}</Link>)}
          <Link href="/dona" className="cv-editorial-donate" onClick={() => setOpen(false)}>Quiero ayudar <span aria-hidden="true">↗</span></Link>
        </nav>
      </div>
    </header>
  );
}
