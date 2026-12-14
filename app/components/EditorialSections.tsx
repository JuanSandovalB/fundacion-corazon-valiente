import { FiHeart, FiUsers, FiSun, FiGlobe } from "react-icons/fi";

const areas = [
  { Icon: FiSun, title: "Niñez", detail: "Protección y oportunidades" },
  { Icon: FiHeart, title: "Familias", detail: "Acompañamiento y bienestar" },
  { Icon: FiUsers, title: "Voluntariado", detail: "Personas que se suman" },
  { Icon: FiGlobe, title: "Comunidades", detail: "Trabajo social en territorio" },
];

export function EditorialImpact() {
  return <div className="container cv-editorial-impact" aria-label="Nuestro compromiso social">
    {areas.map(({Icon, title, detail}) => <div key={title}><Icon aria-hidden="true"/><div><strong>{title}</strong><p>{detail}</p></div></div>)}
  </div>;
}

export function EditorialEventDate({ date }: { date: unknown }) {
  const raw = typeof date === "string" ? date : "";
  const day = raw.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
  if (!day) return <span>Fecha por confirmar</span>;
  const parsed = new Date(`${day}T12:00:00-05:00`);
  if (!Number.isFinite(parsed.getTime())) return <span>Fecha por confirmar</span>;
  const local = new Intl.DateTimeFormat("es-CO", { timeZone: "America/Bogota", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const today = ["year", "month", "day"].map(type => local.find(part => part.type === type)?.value).join("-");
  return <><time dateTime={day}>{parsed.toLocaleDateString("es-CO", { timeZone: "America/Bogota", day: "numeric", month: "long", year: "numeric" })}</time><span className="cv-event-status">{day < today ? "Fecha pasada" : "Próximo"}</span></>;
}
