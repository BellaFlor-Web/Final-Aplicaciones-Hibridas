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
