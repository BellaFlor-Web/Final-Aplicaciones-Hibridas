// Clases de las tablas del backoffice. Las tres pantallas comparten la misma forma, asi que
// vive en un solo lugar. El min-w mas el overflow-x del envoltorio evitan que en un telefono
// las columnas queden cortadas: la tabla se desplaza a lo ancho dentro de su caja.
export const envoltorioTabla = "mt-6 overflow-x-auto";
export const tabla = "w-full min-w-[44rem] border-collapse text-small text-ink";
export const filaEncabezado = "border-b border-line";
export const encabezado = "px-3 py-2 text-left text-small font-medium text-muted";
export const fila = "border-b border-line";
export const celda = "px-3 py-3 align-top";
// La celda de acciones necesita lugar para los enlaces Ver y Editar mas dos botones en la misma linea y para abrir la
// confirmacion sin apretar el resto. Con menos ancho los botones se apilan y la fila se estira.
export const celdaAcciones = "px-3 py-3 align-top min-w-[25rem]";
// Nombres y fechas de una sola linea, asi la fila no crece por una columna angosta
export const celdaFirme = "px-3 py-3 align-top whitespace-nowrap";
// La seccion de una publicacion se muestra como etiqueta, igual que en DESIGN.md
export const etiquetaSeccion =
  "inline-block whitespace-nowrap rounded-btn border border-line px-2 text-label uppercase text-accent";
// Miniatura para identificar la fila de un vistazo. Sin imagen queda el mismo cuadrado vacio,
// asi los titulos de todas las filas arrancan alineados
export const miniatura = "size-10 shrink-0 rounded-btn border border-line object-cover";
export const miniaturaVacia = "size-10 shrink-0 rounded-btn border border-line bg-surface";
