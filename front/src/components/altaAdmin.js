// El alta de cada seccion del backoffice, en una sola tabla. Va en su propio archivo y no
// junto al componente porque un modulo que exporta un componente y ademas una constante rompe
// el fast refresh de Vite, igual que pasaba con los hooks de la sesion.
// El boton que las usa vive al lado del titulo de cada lista, no en la barra de arriba: ahi
// queda pegado a lo que se esta administrando.
export const ALTAS = {
  publicaciones: { to: "/admin/publicaciones/nueva", texto: "Nueva publicacion" },
  eventos: { to: "/admin/eventos/nuevo", texto: "Nuevo evento" },
  usuarios: { to: "/admin/usuarios/nueva", texto: "Nueva cuenta" },
};
