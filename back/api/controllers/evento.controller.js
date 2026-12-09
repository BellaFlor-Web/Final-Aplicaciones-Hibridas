import * as eventoService from "../../services/evento.service.js";

export async function getEventos(req, res) {
  try {
    // req.query ya paso por eventosQuerySchema: section es una seccion valida o no esta
    const eventos = await eventoService.getEventos(req.query);
    res.status(200).json(eventos);
  } catch (error) {
    console.error("Error al obtener los eventos:", error);
    res.status(500).json({ message: "Ocurrio un problema al buscar los eventos" });
  }
}

export async function getEventoById(req, res) {
  try {
    const evento = await eventoService.getEventoById(req.params.id);
    if (evento === null) return res.status(404).json({ message: "Evento no encontrado" });
    res.status(200).json(evento);
  } catch (error) {
    console.error("Error al obtener el evento:", error);
    res.status(500).json({ message: "Error interno del servidor" });
  }
}

export async function createEvento(req, res) {
  try {
    // El autor es el usuario del token, no un dato que manda el cliente
    const evento = await eventoService.createEvento({ ...req.body, userId: req.usuario.id });
    res.status(201).json(evento);
  } catch (error) {
    console.error("Error al crear el evento:", error);
    res.status(500).json({ message: "Hubo un error al crear el evento" });
  }
}

export async function updateEvento(req, res) {
  try {
    await eventoService.updateEvento(req.params.id, req.body);
    res.status(200).json({ message: "Evento actualizado exitosamente." });
  } catch (error) {
    console.error("Error al actualizar el evento:", error);
    res.status(500).json({ message: "Hubo un error al actualizar el evento." });
  }
}

// PATCH /api/eventos/:id con { eliminado: true } o { eliminado: false }
export async function setEliminado(req, res) {
  try {
    const { eliminado } = req.body;
    await eventoService.setEliminado(req.params.id, eliminado);
    res.status(200).json({
      message: eliminado ? "Evento enviado a la papelera" : "Evento restaurado de la papelera",
    });
  } catch (error) {
    console.error("Error al cambiar la papelera del evento:", error);
    res.status(500).json({ message: "Hubo un error al cambiar la papelera del evento" });
  }
}

// La papelera del propio usuario. El id sale del token, nunca de la URL
export async function getPapelera(req, res) {
  try {
    res.status(200).json(await eventoService.getPapelera(req.usuario.id));
  } catch (error) {
    console.error("Error al buscar la papelera de eventos:", error);
    res.status(500).json({ message: "Hubo un error al buscar la papelera" });
  }
}

// Las papeleras de todos los autores. La ruta pide esAdmin
export async function getPapeleraTodas(req, res) {
  try {
    res.status(200).json(await eventoService.getPapeleraTodas());
  } catch (error) {
    console.error("Error al buscar la papelera de eventos de todos:", error);
    res.status(500).json({ message: "Hubo un error al buscar la papelera" });
  }
}

export async function deleteEvento(req, res) {
  try {
    await eventoService.deleteEvento(req.params.id);
    res.status(200).json({ message: "Evento eliminado correctamente" });
  } catch (error) {
    console.error("Error al eliminar el evento:", error);
    res.status(500).json({ message: "Hubo un error al eliminar el evento" });
  }
}
