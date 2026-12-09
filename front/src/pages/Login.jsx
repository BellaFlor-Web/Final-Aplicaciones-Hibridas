import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { loginSchema } from "../schemas/auth.schema.js";
import { call } from "../services/api.service.js";
import { useLogin, useSesion } from "../context/session.hooks.js";
import Campo, { botonPrincipal } from "../components/Campo.jsx";

export default function Login() {
  const sesion = useSesion();
  const login = useLogin();
  const navigate = useNavigate();
  const location = useLocation();
  const desde = location.state?.desde;
  // Un administrador entra directo al backoffice, y cualquier otra cuenta a su panel.
  // Si la sesion vencio en medio de una ruta protegida, manda igual a donde queria ir.
  const destinoDe = (rol) => desde ?? (rol === "admin" ? "/admin" : "/panel");

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  async function ingresar(datos) {
    try {
      const sesionNueva = await call("/api/auth/login", "POST", datos);
      login(sesionNueva);
      navigate(destinoDe(sesionNueva.rol), { replace: true });
    } catch (error) {
      setError("root", { message: error.message });
    }
  }

  if (sesion) return <Navigate to={destinoDe(sesion.rol)} replace />;

  return (
    // flex-1 toma todo el alto que el main deja libre y ahi se centra la tarjeta en los dos
    // ejes. Va por flex y no por height:100%, que no se resuelve porque el alto del main no
    // esta declarado: lo reparte el flex del Layout.
    <section className="flex flex-1 items-center justify-center">
      <div className="w-full max-w-sm">
        <title>Ingresar | Encuentro Iglesia</title>
        <h1 className="text-h1 tracking-tight">Ingresar</h1>
        <form onSubmit={handleSubmit(ingresar)} noValidate className="mt-8 flex flex-col gap-6">
          <Campo id="email" label="Email" type="email" autoComplete="username" spellCheck="false" required error={errors.email} {...register("email")} />
          <Campo id="password" label="Contrasena" type="password" autoComplete="current-password" required error={errors.password} {...register("password")} />
          {errors.root && <p role="alert" className="text-small text-red-700">{errors.root.message}</p>}
          <button type="submit" disabled={isSubmitting} className={botonPrincipal}>
            {isSubmitting ? "Ingresando" : "Ingresar"}
          </button>
        </form>
        <p className="mt-6 text-small text-muted">
          No tenes cuenta?{" "}
          <Link to="/registro" className="text-accent underline decoration-line underline-offset-4">
            Registrate
          </Link>
        </p>
      </div>
    </section>
  );
}
