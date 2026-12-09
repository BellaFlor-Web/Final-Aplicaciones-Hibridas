import { useId, useState } from "react";
import { useErrorProtegido } from "../hooks/useErrorProtegido.js";
import { botonSecundario } from "./Campo.jsx";

// Botones de una publicacion o un evento en una ficha: el panel del usuario (/panel) y el backoffice (/admin),
// y de una cuenta en /admin/usuarios y en la baja de /perfil.
// acciones: [{ clave, etiqueta, pedido(id), confirmacion?: { pregunta, detalle, boton } }].
// Una accion con confirmacion la pide en la misma tarjeta, en el lugar de los botones.
// Cuando el pedido sale bien, llama a alTerminar(id) para sacar la tarjeta de la lista.
// children va antes de los botones, por ejemplo el enlace Editar.
// textos: los mensajes de 403 y 404 de useErrorProtegido. Por defecto, los de una publicacion.
export default function AccionesPost({ id, acciones, alTerminar, textos, children }) {
  const mensajeDeError = useErrorProtegido(textos);
  const [pendiente, setPendiente] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  // Al cancelar, el foco vuelve al boton que abrio la confirmacion
  const [volverA, setVolverA] = useState(null);
  const idConfirmacion = useId();

  async function ejecutar(accion) {
    setEnviando(true);
    setError("");
    try {
      await accion.pedido(id);
      alTerminar(id);
      // Una accion puede dejar la ficha en la lista, por ejemplo cambiar un rol.
      // Si desaparece, estos dos setState no hacen nada
      setPendiente(null);
      setEnviando(false);
    } catch (e) {
      const mensaje = mensajeDeError(e);
      if (mensaje !== null) setError(mensaje);
      setEnviando(false);
    }
  }

  const mensajeError = error && (
    <p role="alert" className="mt-2 text-small text-red-700">
      {error}
    </p>
  );

  if (pendiente) {
    const { pregunta, detalle, boton } = pendiente.confirmacion;
    return (
      <div
        role="alertdialog"
        aria-labelledby={`${idConfirmacion}-pregunta`}
        aria-describedby={`${idConfirmacion}-detalle`}
        className="rounded-card border border-line p-4"
      >
        <p id={`${idConfirmacion}-pregunta`} className="text-small font-medium text-ink">
          {pregunta}
        </p>
        <p id={`${idConfirmacion}-detalle`} className="mt-1 text-small text-muted">
          {detalle}
        </p>
        {mensajeError}
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => ejecutar(pendiente)} disabled={enviando} className={botonSecundario}>
            {enviando ? "Un momento" : boton}
          </button>
          <button
            type="button"
            // El foco entra a la confirmacion por la opcion segura
            autoFocus
            onClick={() => {
              setVolverA(pendiente.clave);
              setPendiente(null);
              setError("");
            }}
            disabled={enviando}
            className={botonSecundario}
          >
            Cancelar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {children}
        {acciones.map((accion) => (
          <button
            key={accion.clave}
            type="button"
            disabled={enviando}
            autoFocus={accion.clave === volverA}
            onClick={() => (accion.confirmacion ? setPendiente(accion) : ejecutar(accion))}
            className={botonSecundario}
          >
            {accion.etiqueta}
          </button>
        ))}
      </div>
      {mensajeError}
    </div>
  );
}

// Grilla de tarjetas con acciones. Cada li ocupa dos filas de la grilla con subgrid: la tarjeta
// y las acciones. Asi las tarjetas de una fila miden lo mismo aunque una abra su confirmacion.
export const grillaFichas = "mt-8 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3";
export const celdaFicha = "row-span-2 mb-8 grid grid-rows-subgrid gap-y-3";
