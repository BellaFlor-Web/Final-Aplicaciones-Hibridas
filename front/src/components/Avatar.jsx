// Circulo con la foto del usuario, o su inicial si no tiene. La foto sale de la sesion, que ya
// la trae del login, asi la barra no pide nada extra en cada pantalla.
// Es decorativo: quien lo usa pone el nombre accesible en el enlace que lo envuelve.
export default function Avatar({ nombre, foto, className = "size-8" }) {
  const base = `${className} shrink-0 rounded-full border border-inv-muted object-cover`;

  if (foto) return <img src={foto} alt="" aria-hidden="true" className={base} />;

  return (
    <span
      aria-hidden="true"
      className={`${base} flex items-center justify-center bg-inv-surface text-small text-inv-ink`}
    >
      {nombre?.charAt(0).toUpperCase()}
    </span>
  );
}
