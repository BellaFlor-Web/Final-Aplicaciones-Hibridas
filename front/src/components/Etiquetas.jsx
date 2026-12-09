// Lista de etiquetas de una publicacion. En la base, tags a veces es un texto suelto
// y no un array, asi que se normaliza aca.
export default function Etiquetas({ tags, className = "" }) {
  const lista = (Array.isArray(tags) ? tags : [tags]).filter(Boolean);
  if (lista.length === 0) return null;

  return (
    <ul className={`flex flex-wrap gap-2 ${className}`} aria-label="Etiquetas">
      {lista.map((tag) => (
        <li key={tag} className="rounded-btn border border-line px-2 text-label uppercase text-accent">
          {tag}
        </li>
      ))}
    </ul>
  );
}
