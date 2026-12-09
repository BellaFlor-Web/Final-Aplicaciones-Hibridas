import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "react-router";
import { call } from "../services/api.service.js";
import { filtroEventosSchema } from "../schemas/evento.schema.js";
import { SECCIONES } from "../schemas/post.schema.js";
import EventoCard from "../components/EventoCard.jsx";
import { botonPrincipal, botonSecundario } from "../components/Campo.jsx";

// "/eventos" y "/eventos?section=jovenes". Lectura publica, sin token.
// La seccion vive en la URL, como en publicaciones, asi una lista filtrada se puede compartir.
// A diferencia de publicaciones va en la query y no en la ruta: no hace falta una ruta nueva.
export default function Eventos() {
  const [params, setParams] = useSearchParams();
  const valido = filtroEventosSchema.safeParse({ section: params.get("section") ?? "" });
  const section = valido.success ? valido.data.section : "";

  // Guarda de que seccion es la respuesta. Si no coincide con la URL, todavia esta cargando
  const [resultado, setResultado] = useState({ section: null, eventos: [], fallo: "" });
  // Sube con "Reintentar" para repetir el pedido
  const [intento, setIntento] = useState(0);
  const cargando = resultado.section !== section;
  const eventos = cargando ? [] : resultado.eventos;
  const fallo = cargando ? "" : resultado.fallo;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(filtroEventosSchema),
    values: { section }, // el select sigue a la URL
  });

  useEffect(() => {
    let vigente = true;
    call(section ? `/api/eventos?section=${section}` : "/api/eventos")
      .then((eventos) => vigente && setResultado({ section, eventos, fallo: "" }))
      .catch((error) => {
        if (!vigente) return;
        const fallo = `No se pudieron traer los eventos: ${error.message}`;
        setResultado({ section, eventos: [], fallo });
      });
    return () => {
      vigente = false;
    };
  }, [section, intento]);

  function reintentar() {
    setResultado((anterior) => ({ ...anterior, section: null }));
    setIntento((n) => n + 1);
  }

  // Sin seccion la URL queda limpia, en /eventos
  function filtrar(datos) {
    setParams(datos.section ? { section: datos.section } : {});
  }

  return (
    <>
      <title>{section ? `Eventos de ${section} | Encuentro Iglesia` : "Eventos | Encuentro Iglesia"}</title>
      <h1 className="text-h1 tracking-tight">Eventos</h1>

      <form onSubmit={handleSubmit(filtrar)} className="mt-8 flex flex-wrap items-end gap-4">
        <div>
          <label htmlFor="section" className="block text-small font-medium text-ink">
            Seccion
          </label>
          <select
            id="section"
            {...register("section")}
            className="mt-1 w-56 rounded-btn border border-line bg-bg px-3 py-2 text-body text-ink"
          >
            <option value="">todas</option>
            {SECCIONES.map((seccion) => (
              <option key={seccion} value={seccion}>
                {seccion}
              </option>
            ))}
          </select>
          {errors.section && (
            <p className="mt-1 text-small text-red-700">{errors.section.message}</p>
          )}
        </div>
        <button type="submit" className={botonPrincipal}>
          Ver eventos
        </button>
      </form>

      {fallo && (
        <div className="mt-8 max-w-reading">
          <p role="alert" className="text-small text-red-700">{fallo}</p>
          <button type="button" onClick={reintentar} className={`mt-3 ${botonSecundario}`}>
            Reintentar
          </button>
        </div>
      )}
      {cargando && <p className="mt-8 text-small text-muted">Cargando eventos</p>}
      {!cargando && !fallo && eventos.length === 0 && (
        <p className="mt-8 text-small text-muted">
          {section ? "No hay eventos en esta seccion." : "Todavia no hay eventos."}
        </p>
      )}

      <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {eventos.map((evento, i) => (
          <li key={evento._id}>
            <EventoCard evento={evento} prioridad={i === 0} />
          </li>
        ))}
      </ul>
    </>
  );
}
