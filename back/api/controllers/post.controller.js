import * as postService from "../../services/post.service.js";

export async function getPosts(req, res) {
  try {
    const filters = req.query;
    const posts = await postService.getPosts(filters);
    res.status(200).json(posts);
  } catch (error) {
    console.error("Error al obtener los posts:", error);
    res
      .status(500)
      .json({ message: "Ocurrió un problema al buscar los posts" });
  }
}

export async function getPostById(req, res) {
  try {
    const id = req.params?.id;
    const post = await postService.getPostById(id);
    if (post === null)
      return res.status(404).json({ message: "Post no encontrado" });
    res.status(200).json(post);
  } catch (error) {
    return res.status(500).json({
      message: "Error interno del servidor",
    });
  }
}

export async function createPost(req, res) {
  try {
    // El autor es el usuario del token, no un dato que manda el cliente
    const postData = { ...req.body, userId: req.usuario.id };
    const postCreated = await postService.createPost(postData);
    res.status(201).json(postCreated);
  } catch (error) {
    return res.status(500).json({
      message: "Hubo un error al crear el Post",
    });
  }
}

export async function hardPostDelete(req, res) {
  try {
    const id = req.params.id;
    await postService.hardPostDelete(id);
    res.status(200).json({
      message: "Post eliminado correctamente",
    });
  } catch {
    return res.status(500).json({
      message: "Hubo un error al eliminar el post",
    });
  }
}

// PATCH /api/posts/:id con { eliminado: true } o { eliminado: false }
//Se encarga de enviar una publicación a la papelera o restaurarla
export async function setEliminado(req, res) {
  try {
    const { eliminado } = req.body;
    await postService.setEliminado(req.params.id, eliminado);
    res.status(200).json({
      message: eliminado
        ? "Post enviado a la papelera"
        : "Post restaurado de la papelera",
    });
  } catch {
    return res.status(500).json({
      message: "Hubo un error al cambiar la papelera del post",
    });
  }
}

// Los posts en la papelera del usuario del token
export async function getPapelera(req, res) {
  try {
    const posts = await postService.getPapelera(req.usuario.id);
    res.status(200).json(posts);
  } catch {
    return res.status(500).json({
      message: "Hubo un error al buscar la papelera",
    });
  }
}

// Las papeleras de todos los autores. La ruta pide esAdmin
export async function getPapeleraTodas(req, res) {
  try {
    const posts = await postService.getPapeleraTodas();
    res.status(200).json(posts);
  } catch (error) {
    console.error("Error al buscar la papelera global:", error);
    res.status(500).json({ message: "Hubo un error al buscar la papelera" });
  }
}

export async function updatePost(req, res) {
  try {
    const id = req.params.id;
    const updatedData = req.body;
    await postService.updatePost(id, updatedData);
    res.status(200).json({
      message: "Post actualizado exitosamente.",
    });
  } catch {
    return res.status(500).json({
      message: "Hubo un error al actualizar el post.",
    });
  }
}
