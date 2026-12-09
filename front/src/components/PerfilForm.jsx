import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router";
import { call } from "../services/api.service.js";
import { useActualizarSesion } from "../context/session.hooks.js";
import { TEXTOS_PERFIL, useErrorProtegido } from "../hooks/useErrorProtegido.js";
import { perfilAFormulario, perfilSchema } from "../schemas/perfil.schema.js";
import Campo, { botonPrincipal, botonSecundario } from "./Campo.jsx";

// Un campo opcional vacio llega como "": se manda como undefined para que zod no lo valide como URL
const vacioEsUndefined = { setValueAs: (valor) => valor || undefined };

// Formulario de perfil: nombre, foto y descripcion, que es todo lo que acepta PUT /api/users/:id.
// El email y la contrasena no se editan por aca, ni para uno mismo ni desde el backoffice.
// esMiPerfil: solo cuando uno edita su propio perfil se actualiza el nombre de la sesion.
// El token sigue con el nombre viejo hasta el proximo login, por eso hace falta.
// cancelarA: a donde vuelve Cancelar. Sin esta prop no hay boton, que es el caso de /perfil,
// donde el formulario es una seccion mas de la pagina y no hay de donde volver.
export default function PerfilForm({ usuario, alGuardar, esMiPerfil = false, textos = TEXTOS_PERFIL, cancelarA }) {
  const actualizarSesion = useActualizarSesion();
  const mensajeDeError = useErrorProtegido(textos);
  const [guardado, setGuardado] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(perfilSchema), defaultValues: perfilAFormulario(usuario) });

  async function guardar(datos) {
    setGuardado(false);
    try {
      // Foto vacia: se manda "" para que el backend la borre
      const nuevo = await call(`/api/users/${usuario._id}`, "PUT", { ...datos, photo: datos.photo ?? "" });
      // El token sigue con el nombre viejo hasta el proximo login, y la foto no viaja en el
      // token: los dos se refrescan aca para que la barra lo muestre enseguida
      if (esMiPerfil) actualizarSesion({ name: nuevo.name, photo: nuevo.photo });
      reset(perfilAFormulario(nuevo));
      alGuardar(nuevo);
      setGuardado(true);
    } catch (error) {
      const mensaje = mensajeDeError(error);
      if (mensaje === null) return;
      (error.errores ?? []).forEach(({ campo, mensaje }) => setError(campo, { message: mensaje }));
      if (!error.errores?.length) setError("root", { message: mensaje });
    }
  }

  return (
    <form onSubmit={handleSubmit(guardar)} noValidate className="mt-8 flex flex-col gap-6">
      <Campo id="name" label="Nombre" autoComplete="name" required error={errors.name} {...register("name")} />
      <Campo id="photo" label="URL de la foto, opcional" type="url" error={errors.photo} {...register("photo", vacioEsUndefined)} />
      <Campo id="description" label="Descripcion, opcional" as="textarea" rows={4} error={errors.description} {...register("description")} />
      {errors.root && <p role="alert" className="text-small text-red-700">{errors.root.message}</p>}
      <p role="status" className="text-small text-muted empty:hidden">
        {guardado ? "Los cambios se guardaron." : ""}
      </p>
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={isSubmitting} className={botonPrincipal}>
          {isSubmitting ? "Guardando" : "Guardar cambios"}
        </button>
        {cancelarA && (
          <Link to={cancelarA} className={botonSecundario}>
            Cancelar
          </Link>
        )}
      </div>
    </form>
  );
}
