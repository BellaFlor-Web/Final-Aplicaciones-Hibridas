// Campo de formulario de DESIGN.md: etiqueta arriba, control en el medio, error debajo.
// Recibe lo que devuelve register("campo") de react-hook-form, incluido el ref.
export default function Campo({ id, label, error, as = "input", children, ...props }) {
  const Control = as;
  return (
    <div>
      <label htmlFor={id} className="block text-small font-medium text-ink">
        {label}
      </label>
      <Control
        id={id}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="mt-1 w-full rounded-btn border border-line bg-bg px-3 py-2 text-body text-ink"
        {...props}
      >
        {children}
      </Control>
      {error && (
        <p id={`${id}-error`} className="mt-1 text-small text-red-700">
          {error.message}
        </p>
      )}
    </div>
  );
}

// Enlace dentro de un texto, de DESIGN.md
export const enlaceTexto =
  "text-accent underline decoration-line underline-offset-4 transition hover:decoration-accent";

// Botones de DESIGN.md
export const botonPrincipal =
  "rounded-btn bg-accent px-4 py-2 text-small font-medium text-accent-ink transition hover:brightness-90 active:translate-y-px disabled:opacity-60";
export const botonSecundario =
  "rounded-btn border border-line px-4 py-2 text-small font-medium text-ink transition hover:bg-surface active:translate-y-px";
