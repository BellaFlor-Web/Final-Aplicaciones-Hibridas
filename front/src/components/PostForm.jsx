import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router";
import { SECCIONES, postSchema } from "../schemas/post.schema.js";
import { useErrorProtegido } from "../hooks/useErrorProtegido.js";
import Campo, { botonPrincipal, botonSecundario } from "./Campo.jsx";

// cancelarA: a donde vuelve el boton Cancelar. Lo decide quien monta el formulario, no el
// formulario: la misma pantalla se usa desde /panel y desde el backoffice, y un destino escrito
// fijo aca sacaba al administrador del panel.
// Un campo opcional vacio llega como "": se manda como undefined para que zod no lo valide como URL
const vacioEsUndefined = { setValueAs: (valor) => valor || undefined };

// Formulario de publicacion, compartido entre crear y editar.
// enviar(datos) hace el pedido. Si falla, los errores se muestran debajo de cada campo.
export default function PostForm({ valores, enviar, textoBoton, textoEnviando, cancelarA }) {
  const mensajeDeError = useErrorProtegido();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(postSchema), defaultValues: valores });

  async function alEnviar(datos) {
    try {
      await enviar(datos);
    } catch (error) {
      const mensaje = mensajeDeError(error);
      if (mensaje === null) return;
      (error.errores ?? []).forEach(({ campo, mensaje }) => setError(campo, { message: mensaje }));
      if (!error.errores?.length) setError("root", { message: mensaje });
    }
  }

  return (
    <form onSubmit={handleSubmit(alEnviar)} noValidate className="mt-8 flex flex-col gap-6">
      <Campo id="name" label="Titulo" required error={errors.name} {...register("name")} />
      <Campo id="description" label="Descripcion" as="textarea" rows={4} required error={errors.description} {...register("description")} />
      <Campo id="section" label="Seccion" as="select" error={errors.section} {...register("section")}>
        {SECCIONES.map((seccion) => (
          <option key={seccion} value={seccion}>
            {seccion}
          </option>
        ))}
      </Campo>
      <Campo id="tags" label="Etiquetas, separadas por comas" placeholder="comunidad, evento" required error={errors.tags} {...register("tags")} />
      <Campo id="link" label="Link, opcional" type="url" error={errors.link} {...register("link", vacioEsUndefined)} />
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
