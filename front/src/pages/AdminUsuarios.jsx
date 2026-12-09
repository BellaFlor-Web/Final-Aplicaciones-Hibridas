import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useSearchParams } from "react-router";
import { call } from "../services/api.service.js";
import { useSesion } from "../context/session.hooks.js";
import { TEXTOS_ADMIN, useErrorProtegido } from "../hooks/useErrorProtegido.js";
import { ESTADOS_USUARIO, filtroUsuariosSchema } from "../schemas/usuario.schema.js";
import { botonPrincipal, botonSecundario, enlaceTexto } from "../components/Campo.jsx";
import AccionesPost from "../components/AccionesPost.jsx";
import { accionesDeCuenta } from "../components/accionesAdmin.js";
import EncabezadoAdmin from "../components/EncabezadoAdmin.jsx";
import {
  celda,
  celdaAcciones,
  encabezado,
  envoltorioTabla,
  fila,
  filaEncabezado,
  tabla,
} from "../components/tabla.js";

const LISTA = "/admin/usuarios";

// Las cuentas van en dos grupos y no en una sola lista con una columna Rol. Lo primero que se
// quiere saber de un panel es quien tiene las llaves, y agrupadas eso se lee de un vistazo, con
// su cuenta al lado del titulo. Por eso tampoco hay columna Rol: lo dice el grupo.
// Agregar un tercer rol seria agregar una fila aca.
const GRUPOS = [
  {
    clave: "admin",
    titulo: "Administradores",
    descripcion:
      "Entran al backoffice y pueden ver, editar y eliminar las publicaciones, los eventos y las cuentas de todos.",
    vacio: "No hay administradores con ese estado.",
    tiene: (usuario) => usuario.rol === "admin",
  },
  {
    clave: "usuario",
    titulo: "Usuarios comunes",
    descripcion: "Manejan solo su propio contenido, desde su panel. No entran al backoffice.",
    vacio: "No hay usuarios comunes con ese estado.",
    tiene: (usuario) => usuario.rol !== "admin",
  },
];

// Un grupo de cuentas. El rol no se cambia desde aca: eso vive en el detalle de la cuenta,
// en el bloque Permisos, que es donde hay lugar para decir que implica.
function Grupo({ grupo, usuarios, idPropio, alTerminar }) {
  return (
    <section className="mt-12">
      <h2 className="text-h2 tracking-tight">
        {grupo.titulo} <span className="text-small text-muted">({usuarios.length})</span>
      </h2>
      <p className="mt-2 max-w-reading text-small text-muted">{grupo.descripcion}</p>

      {usuarios.length === 0 ? (
        <p className="mt-6 text-small text-muted">{grupo.vacio}</p>
      ) : (
        <div className={envoltorioTabla}>
          <table className={tabla}>
            <caption className="sr-only">{grupo.titulo}, con su estado</caption>
            <thead>
              <tr className={filaEncabezado}>
                <th scope="col" className={encabezado}>Nombre</th>
                <th scope="col" className={encabezado}>Email</th>
                <th scope="col" className={encabezado}>Estado</th>
                <th scope="col" className={encabezado}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => {
                const esMiCuenta = u._id === idPropio;
                return (
                  <tr key={u._id} className={fila}>
                    <th scope="row" className={`${celda} text-left font-normal`}>
                      <Link to={`${LISTA}/${u._id}`} className="text-ink underline decoration-line underline-offset-4">
                        {u.name}
                      </Link>
                    </th>
                    <td className={`${celda} break-all`}>{u.email}</td>
                    <td className={celda}>{u.eliminado ? "De baja" : "Activa"}</td>
                    <td className={celdaAcciones}>
                      {/* Sobre la cuenta propia no se ofrece la baja: se pide desde el perfil */}
                      <AccionesPost
                        id={u._id}
                        acciones={esMiCuenta ? [] : accionesDeCuenta(u)}
                        alTerminar={alTerminar}
                        textos={TEXTOS_ADMIN}
                      >
                        <Link to={`${LISTA}/${u._id}`} className={botonSecundario}>
                          Ver
                        </Link>
                        {!u.eliminado && (
                          <Link
                            to={`${LISTA}/${u._id}/editar`}
                            state={{ desde: LISTA }}
                            className={botonSecundario}
                          >
                            Editar
                          </Link>
                        )}
                      </AccionesPost>
                      {esMiCuenta && (
                        <p className="mt-2 text-small text-muted">
                          Es tu cuenta. Para darte de baja, entra a{" "}
                          <Link to="/admin/perfil" className={enlaceTexto}>
                            tu perfil
                          </Link>
                          .
                        </p>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

// "/admin/usuarios". Las cuentas en dos grupos por rol, filtradas por estado.
// El filtro de estado vive en ?estado= de la URL.
export default function AdminUsuarios() {
  const sesion = useSesion();
  const mensajeDeError = useErrorProtegido(TEXTOS_ADMIN);
  const [params, setParams] = useSearchParams();
  const valido = filtroUsuariosSchema.safeParse({ estado: params.get("estado") ?? "activas" });
  const estado = valido.success ? valido.data.estado : "activas";

  // Guarda de que estado es la respuesta. Si no coincide con la URL, todavia esta cargando
  const [resultado, setResultado] = useState({ estado: null, usuarios: [], fallo: "" });
  // Sube despues de una accion para volver a pedir la lista
  const [intento, setIntento] = useState(0);
  const cargando = resultado.estado !== estado;
  const usuarios = cargando ? [] : resultado.usuarios;
  const fallo = cargando ? "" : resultado.fallo;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(filtroUsuariosSchema),
    values: { estado }, // el select sigue a la URL
  });

  useEffect(() => {
    let vigente = true;
    call(`/api/users?estado=${estado}`)
      .then((datos) => vigente && setResultado({ estado, usuarios: datos, fallo: "" }))
      .catch((error) => {
        if (!vigente) return;
        const mensaje = mensajeDeError(error);
        if (mensaje !== null) setResultado({ estado, usuarios: [], fallo: mensaje });
      });
    return () => {
      vigente = false;
    };
  }, [estado, intento, mensajeDeError]);

  const recargar = () => setIntento((n) => n + 1);

  function filtrar(datos) {
    setParams(datos.estado === "activas" ? {} : { estado: datos.estado });
  }

  return (
    <section>
      <title>Administrar usuarios | Encuentro Iglesia</title>
      <EncabezadoAdmin titulo="Usuarios" seccion="usuarios" />

      <form onSubmit={handleSubmit(filtrar)} className="mt-8 flex flex-wrap items-end gap-4">
        <div>
          <label htmlFor="estado" className="block text-small font-medium text-ink">
            Estado
          </label>
          <select
            id="estado"
            {...register("estado")}
            className="mt-1 w-56 rounded-btn border border-line bg-bg px-3 py-2 text-body text-ink"
          >
            {ESTADOS_USUARIO.map((valor) => (
              <option key={valor} value={valor}>
                {valor}
              </option>
            ))}
          </select>
          {errors.estado && <p className="mt-1 text-small text-red-700">{errors.estado.message}</p>}
        </div>
        <button type="submit" className={botonPrincipal}>
          Ver usuarios
        </button>
      </form>

      {cargando && <p role="status" className="mt-8 text-small text-muted">Cargando usuarios</p>}
      {fallo && <p role="alert" className="mt-8 text-small text-red-700">{fallo}</p>}
      {!cargando && !fallo && usuarios.length === 0 && (
        <p className="mt-8 text-small text-muted">No hay usuarios con ese estado.</p>
      )}

      {/* Los dos grupos aparecen siempre que haya cuentas, aunque uno quede vacio: que no haya
          ningun administrador es justamente lo que conviene ver */}
      {!cargando &&
        !fallo &&
        usuarios.length > 0 &&
        GRUPOS.map((grupo) => (
          <Grupo
            key={grupo.clave}
            grupo={grupo}
            usuarios={usuarios.filter(grupo.tiene)}
            idPropio={sesion.id}
            alTerminar={recargar}
          />
        ))}
    </section>
  );
}
