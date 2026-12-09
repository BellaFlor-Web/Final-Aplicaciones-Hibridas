import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router";
import { eventoSchema } from "../schemas/evento.schema.js";
import { SECCIONES } from "../schemas/post.schema.js";
import { TEXTOS_EVENTO, useErrorProtegido } from "../hooks/useErrorProtegido.js";
import Campo, { botonPrincipal, botonSecundario } from "./Campo.jsx";

// cancelarA: a donde vuelve el boton Cancelar. Lo decide quien monta el formulario, no el
// formulario: la misma pantalla se usa desde /panel y desde el backoffice, y un destino escrito
// fijo aca sacaba al administrador del panel.
// Un campo opcional vacio llega como "": se manda como undefined para que zod no lo valide como URL
const vacioEsUndefined = { setValueAs: (valor) => valor || undefined };

// Formulario de evento, compartido entre crear y editar. Sigue la forma de PostForm.
// enviar(datos) hace el pedido. La fecha sale como ISO, asi no depende de la zona horaria del servidor.
export default function EventoForm({ valores, enviar, textoBoton, textoEnviando, cancelarA }) {
  const mensajeDeError = useErrorProtegido(TEXTOS_EVENTO);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(eventoSchema), defaultValues: valores });

  async function alEnviar(datos) {
    try {
      await enviar({ ...datos, fecha: new Date(datos.fecha).toISOString() });
    } catch (error) {
      const mensaje = mensajeDeError(error);
      if (mensaje === null) return;
      (error.errores ?? []).forEach(({ campo, mensaje }) => setError(campo, { message: mensaje }));
      if (!error.errores?.length) setError("root", { message: mensaje });
    }
  }

  return (
    <form onSubmit={handleSubmit(alEnviar)} noValidate className="mt-8 flex flex-col gap-6">
      <Campo id="name" label="Nombre" required error={errors.name} {...register("name")} />
      <Campo id="description" label="Descripcion" as="textarea" rows={4} required error={errors.description} {...register("description")} />
      <Campo id="fecha" label="Fecha y hora" type="datetime-local" required error={errors.fecha} {...register("fecha")} />
      <Campo id="lugar" label="Lugar" placeholder="Salon principal" required error={errors.lugar} {...register("lugar")} />
      {/* La primera opcion no es una seccion: obliga a elegir una en vez de dejar la que
          quedo arriba de la lista. zod rechaza "" con el mismo mensaje */}
      <Campo id="section" label="Seccion" as="select" required error={errors.section} {...register("section")}>
        <option value="">Elegi una seccion</option>
        {SECCIONES.map((seccion) => (
          <option key={seccion} value={seccion}>
            {seccion}
          </option>
        ))}
      </Campo>
      <Campo id="img" label="URL de la imagen, opcional" type="url" error={errors.img} {...register("img", vacioEsUndefined)} />
      {errors.root && <p role="alert" className="text-small text-red-700">{errors.root.message}</p>}
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={isSubmitting} className={botonPrincipal}>
          {isSubmitting ? textoEnviando : textoBoton}
        </button>
        <Link to={cancelarA} className={botonSecundario}>
          Cancelar
        </Link>
      </div>
    </form>
  );
}
