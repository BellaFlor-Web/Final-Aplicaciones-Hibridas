import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router";
import { registroSchema } from "../schemas/auth.schema.js";
import { call } from "../services/api.service.js";
import Campo, { botonPrincipal, botonSecundario, enlaceTexto } from "../components/Campo.jsx";

const LISTA = "/admin/usuarios";

// "/admin/usuarios/nueva". El administrador da de alta una cuenta.
// Usa POST /api/auth/registro, el mismo endpoint que el registro publico, y a proposito no
// hace login despues: si lo hiciera, el administrador se quedaria con la sesion de la cuenta
// que acaba de crear. Por eso esta pantalla no usa useLogin, aunque el formulario se parezca
// al de Registro.
// Tampoco manda rol: ese schema descarta las claves que no declara, asi que la cuenta nace
// comun aunque alguien agregue el campo. El rol se cambia en el bloque Permisos del detalle,
// que es justo a donde lleva al terminar.
export default function UsuarioNuevo() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(registroSchema) });

  async function crear(datos) {
    try {
      const creada = await call("/api/auth/registro", "POST", datos);
      navigate(`${LISTA}/${creada._id}`);
    } catch (error) {
      (error.errores ?? []).forEach(({ campo, mensaje }) => setError(campo, { message: mensaje }));
      if (!error.errores?.length) setError("root", { message: error.message });
    }
  }

  return (
    <section className="max-w-reading">
      <title>Nueva cuenta | Backoffice</title>
      <p className="text-small">
        <Link to={LISTA} className={enlaceTexto}>
          Volver a los usuarios
        </Link>
      </p>
      <h1 className="mt-8 text-h1 tracking-tight">Nueva cuenta</h1>
      <p className="mt-3 text-small text-muted">
        Nace como usuario comun. Para hacerla administradora, al terminar usa el bloque Permisos
        de su ficha.
      </p>
      <form onSubmit={handleSubmit(crear)} noValidate className="mt-8 flex flex-col gap-6">
        <Campo id="name" label="Nombre" autoComplete="off" required error={errors.name} {...register("name")} />
        <Campo id="email" label="Email" type="email" autoComplete="off" spellCheck="false" required error={errors.email} {...register("email")} />
        <Campo
          id="password"
          label="Contrasena"
          type="password"
          autoComplete="new-password"
          required
          error={errors.password}
          {...register("password")}
        />
        <p className="text-small text-muted">
          Avisale esta contrasena a la persona: desde aca no se puede ver despues, y el
          administrador tampoco puede cambiarla.
        </p>
        {errors.root && <p role="alert" className="text-small text-red-700">{errors.root.message}</p>}
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={isSubmitting} className={botonPrincipal}>
            {isSubmitting ? "Creando la cuenta" : "Crear cuenta"}
          </button>
          <Link to={LISTA} className={botonSecundario}>
            Cancelar
          </Link>
        </div>
      </form>
    </section>
  );
}
