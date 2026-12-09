import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, Navigate, useNavigate } from "react-router";
import { registroSchema } from "../schemas/auth.schema.js";
import { call } from "../services/api.service.js";
import { useLogin, useSesion } from "../context/session.hooks.js";
import Campo, { botonPrincipal } from "../components/Campo.jsx";

export default function Registro() {
  const sesion = useSesion();
  const login = useLogin();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(registroSchema) });

  // Registra y despues hace login, asi el usuario no tiene que escribir todo otra vez
  async function registrar(datos) {
    try {
      await call("/api/auth/registro", "POST", datos);
      login(await call("/api/auth/login", "POST", { email: datos.email, password: datos.password }));
      navigate("/panel", { replace: true });
    } catch (error) {
      (error.errores ?? []).forEach(({ campo, mensaje }) => setError(campo, { message: mensaje }));
      if (!error.errores?.length) setError("root", { message: error.message });
    }
  }

  if (sesion) return <Navigate to="/panel" replace />;

  return (
    // Centrada en los dos ejes, igual que Login: flex-1 toma el alto libre del main, que para
    // eso es una columna flex. Por que no height:100%, esta explicado en Login.jsx.
    <section className="flex flex-1 items-center justify-center">
      <div className="w-full max-w-sm">
        <title>Crear una cuenta | Encuentro Iglesia</title>
        <h1 className="text-h1 tracking-tight">Crear una cuenta</h1>
        <form onSubmit={handleSubmit(registrar)} noValidate className="mt-8 flex flex-col gap-6">
          <Campo id="name" label="Nombre" autoComplete="name" required error={errors.name} {...register("name")} />
          <Campo id="email" label="Email" type="email" autoComplete="username" spellCheck="false" required error={errors.email} {...register("email")} />
          <Campo id="password" label="Contrasena" type="password" autoComplete="new-password" required error={errors.password} {...register("password")} />
          {errors.root && <p role="alert" className="text-small text-red-700">{errors.root.message}</p>}
          <button type="submit" disabled={isSubmitting} className={botonPrincipal}>
            {isSubmitting ? "Creando la cuenta" : "Registrarme"}
          </button>
        </form>
        <p className="mt-6 text-small text-muted">
          Ya tenes cuenta?{" "}
          <Link to="/login" className="text-accent underline decoration-line underline-offset-4">
            Ingresa
          </Link>
        </p>
      </div>
    </section>
  );
}
