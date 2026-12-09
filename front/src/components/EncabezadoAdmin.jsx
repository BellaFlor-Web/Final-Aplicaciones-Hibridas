import { Link } from "react-router";
import { ALTAS } from "./altaAdmin.js";
import { botonPrincipal } from "./Campo.jsx";

// Titulo de una lista del backoffice con su boton de alta a la derecha, en la misma linea.
// En pantalla angosta el boton baja debajo del titulo en vez de encogerlo.
// Solo lo usan las tres listas: en un detalle el titulo es el nombre del elemento, y un boton
// de alta ahi no viene al caso.
export default function EncabezadoAdmin({ titulo, seccion }) {
  const alta = ALTAS[seccion];
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <h1 className="text-h1 tracking-tight">{titulo}</h1>
      {alta && (
        <Link to={alta.to} className={botonPrincipal}>
          {alta.texto}
        </Link>
      )}
    </div>
  );
}
