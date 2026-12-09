import express from "express";
import cors from "cors";
import apiAuthRoute from "./api/routes/auth.route.js";
import apiUserRoute from "./api/routes/user.route.js";
import apiPostRoute from "./api/routes/post.route.js";
import apiEventoRoute from "./api/routes/evento.route.js";

const app = express();

// Deja que el front en localhost:5173 pida datos a este puerto
app.use(cors());
app.use(express.json()); // este es el middleware que me permite retornar json

app.use(apiAuthRoute);
app.use(apiUserRoute);
app.use(apiPostRoute);
app.use(apiEventoRoute);

// Que metodos acepta un camino, segun las rutas que ya estan declaradas. Se deducen del
// router en vez de escribirlos en una tabla aparte: asi una ruta nueva queda cubierta sola y
// no hay dos listas que se puedan contradecir.
function metodosDe(camino) {
  const metodos = new Set();
  for (const capa of app.router.stack) {
    for (const interna of capa.handle?.stack ?? []) {
      if (interna.route && interna.match(camino)) {
        for (const metodo of Object.keys(interna.route.methods)) metodos.add(metodo.toUpperCase());
      }
    }
  }
  // Express responde HEAD con el manejador del GET, asi que si hay GET tambien hay HEAD
  if (metodos.has("GET")) metodos.add("HEAD");
  return [...metodos].sort();
}

// Si el camino existe pero con otro metodo, lo que corresponde es 405 y no 404: el recurso
// esta, lo que no se puede es pedirlo asi. Va antes del 404, y solo lo alcanza un pedido que
// ninguna ruta atendio, de modo que si el camino coincide es porque el metodo no.
// La cabecera Allow es la que define HTTP para decir con que metodos si se puede.
app.use((req, res, next) => {
  const permitidos = metodosDe(req.path);
  if (permitidos.length === 0) return next();
  res.set("Allow", permitidos.join(", "));
  res.status(405).json({
    message: `El metodo ${req.method} no esta permitido en esta ruta. Se puede: ${permitidos.join(", ")}`,
  });
});

// Cualquier otra ruta responde 404 en JSON
app.use((req, res) => {
  res.status(404).json({ message: "Ruta no encontrada" });
});

// Errores que no atrapa un controlador, por ejemplo un JSON mal escrito en el cuerpo
// Express lo reconoce como manejador de errores porque recibe cuatro parametros
app.use((error, req, res, next) => {
  const status = error.status ?? 500;
  if (status >= 500) console.error(error);
  res.status(status).json({
    message: status < 500 ? "El cuerpo del pedido no es valido" : "Error interno del servidor",
  });
});

const PORT = process.env.PORT ?? 3333;
app.listen(PORT, () => {
  console.log(`El servidor esta funcionando en el puerto ${PORT}`);
});
