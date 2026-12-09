import * as userService from "../../services/user.service.js";
import * as postService from "../../services/post.service.js";
import * as eventoService from "../../services/evento.service.js";

export async function getUsers(req, res) {
  try {
    // validate no reemplaza req.query, asi que el valor por defecto lo pone el servicio
    const users = await userService.getUsers(req.query.estado);
    res.status(200).json(users);
  } catch (error) {
    console.error("Error al obtener los usuarios:", error);
    res.status(500).json({ message: "Ocurrio un error al obtener los usuarios" });
  }
}

export async function getUserById(req, res) {
  try {
    const usuario = await userService.getPerfilPublico(req.params.id);
    if (usuario === null) return res.status(404).json({ message: "Usuario no encontrado" });
    res.status(200).json(usuario);
  } catch (error) {
    console.error("Error al obtener el usuario:", error);
    res.status(500).json({ message: "Ocurrio un error al obtener el usuario" });
  }
}

export async function getPostByUser(req, res) {
  try {
    const userId = req.params.id;
    if (!(await userService.existeUsuario(userId))) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    const posts = await postService.getPostByUser(userId);
    res.status(200).json(posts);
  } catch (error) {
    console.error("Error al obtener los posts del usuario:", error);
    res.status(500).json({ message: "Ocurrio un error al obtener los posts" });
  }
}

export async function getEventosByUser(req, res) {
  try {
    const userId = req.params.id;
    if (!(await userService.existeUsuario(userId))) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    const eventos = await eventoService.getEventosByUser(userId);
    res.status(200).json(eventos);
  } catch (error) {
    console.error("Error al obtener los eventos del usuario:", error);
    res.status(500).json({ message: "Ocurrio un error al obtener los eventos" });
  }
}

// PUT /api/users/:id. esMiPerfilOAdmin ya controlo que sea el propio usuario o un administrador
export async function updatePerfil(req, res) {
  try {
    const usuario = await userService.updateUser(req.params.id, req.body);
    if (usuario === null) return res.status(404).json({ message: "Usuario no encontrado" });
    // Las publicaciones y los eventos guardan una copia del nombre y la foto de su autor, asi
    // mostrarlos no cuesta otra consulta. Esa copia se actualiza aca, que es el unico lugar
    // donde esos dos campos cambian. Es el precio de la desnormalizacion: una escritura en
    // abanico, rara, a cambio de lecturas mas baratas. La orquestacion va en el controlador y
    // no dentro de un servicio, para que user.service no tenga que conocer a los otros dos.
    if ("name" in req.body || "photo" in req.body) {
      const autor = usuario.photo ? { name: usuario.name, photo: usuario.photo } : { name: usuario.name };
      await Promise.all([
        postService.actualizarAutor(req.params.id, autor),
        eventoService.actualizarAutor(req.params.id, autor),
      ]);
    }
    res.status(200).json(usuario);
  } catch (error) {
    console.error("Error al actualizar el perfil:", error);
    res.status(500).json({ message: "Ocurrio un error al actualizar el perfil" });
  }
}

// PATCH /api/users/:id/rol. esAdmin y noEsMiPerfil ya controlaron quien lo pide
export async function cambiarRol(req, res) {
  try {
    const usuario = await userService.cambiarRol(req.params.id, req.body.rol);
    if (usuario === null) return res.status(404).json({ message: "Usuario no encontrado" });
    res.status(200).json(usuario);
  } catch (error) {
    console.error("Error al cambiar el rol:", error);
    res.status(500).json({ message: "Ocurrio un error al cambiar el rol" });
  }
}

// PATCH /api/users/:id con { eliminado: false } reactiva una cuenta dada de baja.
// Es la papelera de las cuentas: dar de baja es el borrado blando y esto es la vuelta.
// Solo un administrador puede hacerlo, porque una cuenta de baja no puede iniciar sesion
// y por lo tanto no puede reactivarse sola.
export async function setEliminadoUsuario(req, res) {
  try {
    if (req.body.eliminado) {
      // Dar de baja ya tiene su ruta, DELETE, que ademas baja sus publicaciones y eventos
      return res.status(400).json({ message: "Para dar de baja una cuenta se usa DELETE" });
    }
    const usuario = await userService.reactivarUsuario(req.params.id);
    if (usuario === null) return res.status(404).json({ message: "Usuario no encontrado" });
    res.status(200).json(usuario);
  } catch (error) {
    console.error("Error al reactivar la cuenta:", error);
    res.status(500).json({ message: "Ocurrio un error al reactivar la cuenta" });
  }
}

// DELETE /api/users/:id. El orden importa: si se corta a la mitad, la cuenta ya quedo inutilizable
export async function deleteUser(req, res) {
  try {
    const { id } = req.params;
    if (!(await userService.bajaUsuario(id))) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    await postService.mandarPostsDeUsuarioAPapelera(id);
    await eventoService.mandarEventosDeUsuarioAPapelera(id);
    res.status(200).json({ message: "Cuenta eliminada" });
  } catch (error) {
    console.error("Error al eliminar la cuenta:", error);
    res.status(500).json({ message: "Ocurrio un error al eliminar la cuenta" });
  }
}
