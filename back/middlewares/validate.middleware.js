// Valida req.body o req.params con un schema de zod.
// Si falla, responde 400 con la lista de errores y no llega al controlador.
export function validate(schema, origen = "body") {
  return (req, res, next) => {
    const resultado = schema.safeParse(req[origen]);

    if (!resultado.success) {
      const errores = resultado.error.issues.map((issue) => ({
        campo: issue.path.join("."),
        mensaje: issue.message,
      }));
      return res.status(400).json({ message: "Datos invalidos", errores });
    }

    // Solo el body se reemplaza: queda limpio y con los tipos ya convertidos
    if (origen === "body") req.body = resultado.data;
    next();
  };
}
