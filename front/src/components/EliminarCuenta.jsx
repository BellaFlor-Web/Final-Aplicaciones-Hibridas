import { useNavigate } from "react-router";
import { call } from "../services/api.service.js";
import { useLogout } from "../context/session.hooks.js";
import { TEXTOS_PERFIL } from "../hooks/useErrorProtegido.js";
import AccionesPost from "./AccionesPost.jsx";

const ACCIONES = [
  {
    clave: "eliminar",
    etiqueta: "Eliminar cuenta",
    pedido: (userId) => call(`/api/users/${userId}`, "DELETE"),
    confirmacion: {
      pregunta: "Eliminar tu cuenta?",
      detalle:
        "Dejas de poder entrar con este email, tus publicaciones dejan de verse y tus eventos se borran para siempre.",
      boton: "Si, eliminar mi cuenta",
    },
  },
];

// Baja de la propia cuenta. AccionesPost pide confirmacion en el lugar del boton; al terminar,
// la cuenta ya no existe, asi que se cierra la sesion y se vuelve al inicio.
// children va antes del boton, por ejemplo el enlace Editar perfil.
export default function EliminarCuenta({ id, children }) {
  const logout = useLogout();
  const navigate = useNavigate();

  return (
    <AccionesPost
      id={id}
      acciones={ACCIONES}
      textos={TEXTOS_PERFIL}
      alTerminar={() => {
        logout();
        navigate("/");
      }}
    >
      {children}
    </AccionesPost>
  );
}
