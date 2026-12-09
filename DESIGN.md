# DESIGN.md

Sistema de diseño del front. Es la referencia para escribir los componentes de React. Si algo no
está acá, no se inventa en el componente: se agrega primero acá y después al tema de Tailwind.

## Qué es este sitio

Un blog minimalista de una comunidad de iglesia. Lo que se lee son las publicaciones, agrupadas en
secciones (`general`, `jovenes`, `matrimonios`, `educacion`, `multimedia`). Hay una parte pública
de lectura y una parte de administración, protegida con JWT, donde se crean y editan las
publicaciones.

Lo que importa en la pantalla, en este orden: el texto de la publicación, la sección a la que
pertenece, el autor, y recién después la interfaz.

## El deal

La paleta y la tipografía las dealeó el skill `design-taste-frontend`, no las elegí por gusto.

| Qué | Valor | Por qué |
| --- | --- | --- |
| Paleta | `limewash-ochre` | Fondo blanco cálido con acento ocre. Es el registro de cal y madera de un espacio de reunión, y deja que el texto sea lo que resalta. |
| Tipografía | `instrument` (Instrument Sans) | Neo grotesca de una sola familia, tranquila y precisa. Una familia sola mantiene el sistema simple. |
| Radio | `soft` | Esquinas de 0.5rem a 0.75rem. Ni cuadrado duro ni pastilla. |

## Color

Los once colores del tema. No hay otros. Nada de violeta ni lavanda en ningún lugar del diseño.

| Token | Hex | Utilidad de Tailwind | Para qué |
| --- | --- | --- | --- |
| `bg` | `#f4efe5` | `bg-bg` | Fondo de toda la página |
| `surface` | `#e7dfcf` | `bg-surface` | Tarjetas, celdas, bloques que se levantan del fondo |
| `line` | `#ddd3c0` | `border-line` | Bordes y separadores |
| `ink` | `#29251e` | `text-ink` | Texto principal y títulos |
| `muted` | `#675e51` | `text-muted` | Fechas, autores, metadatos, texto secundario |
| `accent` | `#8c6418` | `text-accent` `bg-accent` | Enlaces, botón principal, la sección activa |
| `accent-ink` | `#ffffff` | `text-accent-ink` | Texto arriba del acento |
| `inv-bg` | `#29251e` | `bg-inv-bg` | Pie de página y bandas oscuras |
| `inv-surface` | `#35312a` | `bg-inv-surface` | Bloques que se levantan dentro de una banda oscura |
| `inv-ink` | `#f4efe5` | `text-inv-ink` | Texto arriba de las bandas oscuras |
| `inv-muted` | `#a09b92` | `text-inv-muted` | Texto secundario arriba de las bandas oscuras, como los créditos del pie |

Contraste medido sobre el fondo `bg`: `ink` 13.3:1, `muted` 5.6:1, `accent` 4.6:1.

El cuerpo de texto va siempre en `ink`. `muted` y `accent` pasan AA pero no llegan a 7:1, que es
lo que pide el checker del skill para texto corrido, así que `muted` queda solo para metadatos de
tamaño `small` o `label`, y `accent` solo para enlaces, etiquetas y botones.

Dos contrastes quedan por debajo de lo que pide WCAG. Están medidos en `planes/AUDITORIA-WEB.md` y
se arreglan cambiando el token, nunca con un color suelto en el componente:

- `accent` sobre `surface` da 4.01:1. La sección y las etiquetas de las tarjetas usan `text-label`,
  que es texto chico y pide 4.5:1.
- `line` sobre `bg` da 1.29:1. El borde de un campo de formulario pide 3:1.

Los estados de error usan `text-red-700` de Tailwind. Es el único color de fuera del tema, y
solamente para los mensajes de validación de los formularios.

## Tipografía

Una sola familia, Instrument Sans, en pesos 400 y 500. El 500 es para botones y etiquetas, nada
más. No hay negritas de 700 en la interfaz.

| Token | Tamaño | Interlínea | Utilidad | Para qué |
| --- | --- | --- | --- | --- |
| `h1` | 2rem | 1.15 | `text-h1` | El título de la pantalla o de una publicación, uno por pantalla |
| `h2` | 1.5rem | 1.25 | `text-h2` | Títulos de sección y de tarjeta |
| `h3` | 1.125rem | 1.35 | `text-h3` | Subtítulos dentro de una publicación |
| `body` | 1.0625rem | 1.65 | `text-body` | El cuerpo de la publicación |
| `small` | 0.875rem | 1.5 | `text-small` | Fechas, autores, pies de formulario |
| `label` | 0.75rem | 1.4 | `text-label` | Etiquetas en mayúsculas, la sección de una publicación |

Los títulos llevan `tracking-tight` (-0.028em). Todo en estilo oración, nunca en mayúsculas,
salvo el token `label`.

El ancho de lectura es `max-w-reading` (68ch). El cuerpo de una publicación no se sale de ahí
aunque la pantalla sea más ancha. El ancho de la página es `max-w-page` (72rem).

## Espacio y ritmo

Se usa la escala de Tailwind, limitada a estos pasos: `2`, `3`, `4`, `6`, `8`, `12`, `16`, `24`.

- Entre secciones: `py-16`, y `py-24` en escritorio.
- Dentro de una tarjeta: `p-6`.
- Entre el título y el cuerpo: `mt-3`.
- Entre elementos de una lista de publicaciones: `gap-8`.

Los bordes izquierdo y derecho del contenido son iguales en todo el largo de la página:
`mx-auto max-w-page px-6`. Ningún bloque se sale de ese contenedor.

## Componentes

Cada uno se escribe una sola vez y se reutiliza. Dos estilos de botón en todo el sitio, una sola
forma de tarjeta, un solo aspecto de enlace.

Los dos botones están escritos una sola vez, como `botonPrincipal` y `botonSecundario` en
`front/src/components/Campo.jsx`. Ningún componente copia sus clases.

**Botón principal.** `rounded-btn bg-accent px-4 py-2 text-small font-medium text-accent-ink`,
con `hover:brightness-90` y `disabled:opacity-60`. Es la acción de la pantalla, una sola por
pantalla.

**Botón secundario.** `rounded-btn border border-line px-4 py-2 text-small font-medium text-ink`,
con `hover:bg-surface`. Para cancelar, volver, y acciones de apoyo.

**Enlace en texto.** `text-accent underline decoration-line underline-offset-4`. El subrayado se
dibuja al pasar el puntero.

**Tarjeta.** Una sola forma: `flex h-full flex-col rounded-card border border-line bg-surface p-6`.
Nada de sombras. Las tarjetas de una lista van en una grilla `gap-8` de una, dos o tres columnas, y
las de una misma fila miden lo mismo. Lo último de la tarjeta va abajo de todo con `mt-auto`.

- De publicación (`PostCard`). Adentro, en este orden: la imagen si hay, la sección en
  `text-label uppercase text-accent`, el título en `text-h2 text-ink`, el resumen en
  `line-clamp-3 text-body text-ink` y las etiquetas. El resumen va en `ink` porque es texto
  corrido, y `muted` queda para texto chico.
- De evento (`EventoCard`). La imagen si hay, la fecha en `text-label uppercase text-accent`, el
  título, el resumen como en la publicación, y el lugar abajo en `text-small text-muted`.
- Las dos son un enlace entero al detalle y suben 2px al pasar el puntero.
- En el panel del usuario y en el BackOffice las acciones van debajo, fuera de la tarjeta. La
  grilla usa `grid-rows-subgrid`, así una confirmación abierta no cambia el alto de las tarjetas
  vecinas. La tarjeta sigue siendo enlace al detalle público, porque para decidir qué hacer con
  una publicación hay que poder abrirla. La excepción es la papelera: ahí no es enlace, porque la
  lectura pública de una publicación en la papelera responde que no existe.

**Imagen.** En tarjeta: `mb-6 aspect-video w-full rounded-btn border border-line object-cover`. En
el detalle: `aspect-video w-full rounded-card border border-line object-cover`. `aspect-video`
reserva el lugar antes de que cargue, así la página no salta. Las imágenes son decorativas y
llevan `alt=""`, porque el título ya dice de qué se trata. Todas cargan con `loading="lazy"`, menos
la primera de una lista y la del detalle, que van sin `lazy` y con `fetchPriority="high"`.

**Etiquetas.** Una lista `flex flex-wrap gap-2`. Cada etiqueta es
`rounded-btn border border-line px-2 text-label uppercase text-accent`. No son enlaces.

**Fechas.** Se escriben con `Intl.DateTimeFormat("es-AR")`, desde `front/src/utils/fecha.js`. En
tarjeta y detalle de evento va el día de la semana, el día, el mes, el año y la hora en formato de
24 horas. En el perfil va solo el día, el mes y el año.

**Detalle.** La página de una publicación o de un evento va en `mx-auto max-w-reading`. Arriba un
enlace para volver, después, solo en una publicación, la sección en `text-label`, el título en `text-h1`, los
datos, la imagen y el cuerpo en `whitespace-pre-line text-body text-ink`. Los datos de un evento
son una lista de definiciones (`dl`) con "Cuando", "Donde" y "Organiza": el término en
`text-muted` y el valor en `text-ink`, en dos columnas desde `sm`.

**Perfil.** La foto es un cuadrado `size-24 rounded-card border border-line object-cover`. Sin
foto, el mismo cuadrado en `bg-surface` muestra la inicial del nombre en `text-h1 text-muted`. Al
lado van el nombre en `text-h1`, y el email y la fecha de alta en `text-small text-muted`, y a la
derecha, arriba, los botones Editar perfil y Eliminar cuenta.

La vista del perfil no edita nada: es de solo lectura. El formulario vive en su propia pantalla,
`<base>/editar`, igual que el de una publicación o un evento. Así la página que uno abre para
mirar sus datos no es un formulario, y la edición es una decisión explícita.

Esa misma pantalla se monta en dos lugares, con la prop `base`: en `/perfil` dentro del sitio
público, y en `/admin/perfil` dentro del backoffice. Un administrador que abre Mi perfil se queda
en su panel, con la barra lateral, en vez de caer en la nav del sitio público.

**Nav del sitio público.** Una barra horizontal, el nombre a la izquierda en `text-h3`, los dos
tipos de contenido al centro y el grupo de la cuenta a la derecha, todo en `text-small`. El
enlace activo va en `text-accent`. Al centro van Publicaciones y Eventos, y nada más: son las
dos cosas que el sitio publica, y una barra con dos destinos se lee de un vistazo. Las secciones
(`general`, `jovenes`, `matrimonios`, `educacion`, `multimedia`) no están ahí: no son lugares
distintos del sitio sino un recorte de las publicaciones, así que viven en el select de esa
pantalla, igual que el estado en la lista de cuentas del backoffice. Un filtro en la barra
obliga a crecer la barra cada vez que nace una sección. Publicaciones se marca también en una
sección filtrada y en el detalle de una publicación, porque las tres son el mismo lugar; eso no
lo puede decidir `NavLink` solo, así que lo decide la ruta. Sin sesión, a la derecha van Ingresar
y Registrarse. Con sesión, Mi panel, y solo si el rol es administrador aparece además
Administración. El avatar va
último, al extremo derecho de la barra, y abre el perfil en un panel desplegable. Cerrar sesión no
está suelto en la barra: vive dentro de ese panel. El grupo va con `items-center` para que el círculo del avatar no desacomode a los
textos. Los grupos usan `flex-wrap`. En teléfono bajan a otra línea, y
nada queda cortado ni hace falta desplazar.

**Papelera.** Las publicaciones, los eventos y las cuentas se borran en dos tiempos: primero a la papelera, que se puede deshacer, y recién desde ahí para siempre. Ninguna pantalla pone el borrado definitivo a un click de distancia. En el backoffice la papelera es una segunda tabla debajo de la primera, con su `h2` y una línea que recuerda que eso no se ve en el sitio; en el panel de cada quien es una pantalla aparte con su propio enlace. Una fila en la papelera no ofrece Editar, porque el formulario lee por la ruta pública y esa esconde la papelera: primero se restaura. La tarjeta de la papelera va sin enlace, por lo mismo. La papelera de las cuentas es el filtro `?estado=bajas` de la lista de usuarios, y ahí el único botón es Reactivar. Restaurar no pide confirmación, porque se puede deshacer; mandar a la papelera y borrar para siempre sí, y solo el segundo avisa que no hay vuelta.

**Filtro de una lista.** Las pantallas que listan contenido filtran con un `select` y un botón, nunca con enlaces en la barra. El valor vive en la URL, así una lista filtrada se puede compartir y el botón Atrás funciona. Publicaciones usa `/seccion/:section`, que ya existía; eventos y las listas del backoffice usan la query (`?section=`, `?estado=`), que no necesita una ruta nueva. La primera opción es la que no filtra y dice `todas`. Si el recorte no tiene nada, la pantalla lo dice con una línea, no se queda en blanco.

**BackOffice.** El backoffice no usa la nav del sitio. Tiene cáscara propia, para que entrar se
note: una barra lateral oscura a la izquierda, pegada al borde y de alto completo, y a la derecha
el contenido sobre `bg-bg`.

- La barra es `bg-inv-bg`, la misma banda que el pie. Arriba va el nombre del sitio en
  `text-h3 text-inv-ink`, que además es el enlace para volver al sitio público, y abajo de todo la
  sesión en `text-label text-inv-muted`.
- Cada sección es una pastilla `rounded-btn px-3 py-2 text-small` con su ícono a la izquierda. En
  reposo va `text-inv-muted`, al pasar el puntero `bg-inv-surface text-inv-ink`, y la activa
  `bg-accent text-accent-ink`. El color del activo lo decide `NavLink`, no la página.
- Los íconos son SVG en línea de trazo, `size-4`, en `currentColor` y con `aria-hidden`, así toman
  el color del estado y no repiten al lector de pantalla lo que ya dice la etiqueta. No hay
  librería de íconos.
- Arriba del contenido hay una barra fina `border-b border-line` con el rótulo BackOffice a la
  izquierda, y a la derecha Ver el sitio y el avatar último, en `text-small text-muted`, alineados
  al centro para que el círculo no desacomode a los textos. Cerrar sesión vive dentro del panel del
  avatar, igual que en el sitio público.
- El avatar funciona igual que en el sitio público: abre el perfil en un panel desplegable debajo,
  con el mismo componente. Lo único que cambia es a dónde lleva su botón Editar, que se le pasa en
  la prop `base` para que un administrador no termine fuera de su panel.
- Debajo de `md` la barra lateral se acuesta arriba del contenido, con las mismas pastillas en
  `flex-wrap`. No hay cajón deslizante.
- Las tres pantallas muestran filas en una tabla, no tarjetas. Es una pantalla para administrar,
  no para leer: en una fila entran más cosas y se comparan de un vistazo. Las tarjetas quedan para
  el sitio público y para `/panel`, que es donde cada quien mira lo suyo.
- Las clases de las tablas viven en `front/src/components/tabla.js` y las tres las usan. La tabla
  va dentro de un envoltorio `overflow-x-auto` con `min-w` propio, así en un teléfono se desplaza a
  lo ancho en vez de quedar cortada.
- La primera columna identifica la fila: miniatura `size-10 rounded-btn border border-line`, el
  título como enlace al detalle público, y debajo una línea en `text-small text-muted` con el
  resumen o el lugar, recortada con `line-clamp-1` para que todas las filas midan lo mismo. Sin
  imagen queda el mismo cuadrado vacío, así los títulos arrancan alineados.
- La sección de una publicación se muestra como etiqueta, con la misma forma del componente
  Etiquetas. En la papelera el título no es enlace, porque la lectura pública responde que no existe.
- La columna de acciones reserva `min-w-[23rem]`: alcanza para dos botones en la misma línea y para
  abrir ahí mismo la confirmación. Con menos ancho los botones se apilan y la fila se estira.
- Los nombres y las fechas van en celdas `whitespace-nowrap`, así una columna angosta no parte un
  nombre en dos líneas.
- Cada fila lleva `Ver` y `Editar` como enlaces con forma de botón secundario, antes de los
  botones de la acción. El título de la fila es además enlace al mismo detalle. La redundancia es a
  propósito: el título es el camino que se descubre solo, y el botón es el que se busca.
- Las cuentas van en dos grupos, Administradores y Usuarios comunes, cada uno con su propia
  tabla, un `h2` con la cuenta entre paréntesis y una línea en `text-small text-muted` que dice
  qué puede hacer ese rol. No hay columna Rol: lo dice el título del grupo. Lo primero que se
  quiere saber de un panel de cuentas es quién tiene las llaves, y agrupadas eso se lee de un
  vistazo en vez de recorrer una columna. Los dos grupos aparecen aunque uno quede vacío: que no
  haya ningún administrador es justamente lo que conviene ver.
- Cambiar el rol no es un botón de fila ni una acción de arriba a la derecha. Vive en un bloque
  propio del detalle de la cuenta, `rounded-card border border-line p-4` debajo del `dl`, con el
  rótulo Permisos, una línea que dice qué puede hacer hoy, otra que avisa que el cambio le llega
  cuando vuelva a iniciar sesión, y un solo botón: el que falta. Las acciones de fila son tareas
  de administración, y dar o quitar las llaves del backoffice no lo es; en un bloque entra la
  explicación que en una celda no cabe, y hace falta haber mirado antes de quién es la cuenta.
  Las dos direcciones del cambio piden confirmación. La cuenta propia no tiene el bloque.
- Detrás de cada lista hay un detalle, `/admin/<entidad>/:id`, y una edición, `.../editar`. El
  detalle abre con el enlace de volver a su lista y pone los datos en un `dl` de dos columnas.
  Muestra lo que el sitio público no muestra: el autor y el estado de una publicación, el email, el
  rol y la fecha de alta de una cuenta.
- El detalle va en `max-w-page`, no en `max-w-reading`, porque la fila de arriba necesita el ancho.
  El título y el `dl` van a la izquierda en `max-w-reading`, y las acciones arriba a la derecha, a
  la altura del título, con `flex flex-wrap items-start justify-between`. El texto largo que viene
  abajo vuelve a `max-w-reading`, que es lo que se lee cómodo. En pantalla angosta el `flex-wrap`
  baja las acciones debajo del título solo.
- La confirmación se abre en el lugar de los botones, o sea también arriba a la derecha.
- Las acciones del detalle son las mismas de la fila, con el mismo componente, y al terminar
  vuelven a la lista. Una pantalla no ofrece una acción que vaya a fallar: en la papelera no hay
  `Editar`, y en una cuenta dada de baja tampoco.
- La edición de una publicación y la de un evento son las mismas pantallas de `/panel`. Cambian
  solo a qué lista vuelven. No hay un segundo formulario para lo mismo.

- El aviso de "Solo para administradores" también trae su propio marco, centrado en la pantalla,
  porque sin la nav del sitio quedaría sin salida.

**Saltar al contenido.** El primer enlace de la página lleva a `<main id="contenido">`. Está oculto
con `sr-only` y aparece al tomar el foco, como un botón secundario arriba a la izquierda.

**Avatar.** Un círculo `size-8 rounded-full` con la foto del usuario, o con su inicial sobre
`bg-inv-surface` si no tiene. Reemplaza al nombre escrito en las dos barras, la del sitio público y
la del backoffice, y en las dos va último, al extremo derecho. El dibujo lleva `aria-hidden`,
porque el nombre accesible lo pone el botón que lo envuelve, con `aria-label`. La foto sale de la
sesión, que ya la trae del login, así ninguna barra la pide en cada pantalla, y al editar el propio
perfil se refresca ahí mismo.

**Panel desplegable.** Se usa para mirar algo sin dejar la página, no para formularios ni para
decisiones que borran: esas van en su propia pantalla o en una confirmación en el lugar.

Se abre hacia abajo desde el elemento que lo dispara, alineado con su borde derecho y a 8px, nunca
en el medio de la pantalla. La posición se calcula con el `getBoundingClientRect` del disparador y
se escribe en el DOM, y se recalcula al hacer scroll o cambiar el tamaño, así el panel sigue a su
elemento.

Por dentro es un `<dialog>` nativo abierto con `showModal`, así el navegador se encarga del foco,
de la tecla Escape y de cerrar al hacer click afuera, sin librerías. El fondo va
`backdrop:bg-transparent`: se comporta como un desplegable y no tapa la página, pero conserva lo
que un modal hace bien.

El panel es `fixed bottom-auto left-auto m-0 w-[min(22rem,calc(100vw-2rem))] rounded-card border
border-line bg-bg p-6 shadow-lg`. El `bottom-auto left-auto` anula el `inset` del `dialog` nativo,
que si no estira el panel de arriba abajo. Es el único lugar del sitio con sombra: flota sobre el
contenido y necesita leerse como una capa aparte, y por eso no sigue la regla de la tarjeta.

Arriba, el título en `text-h2` a la izquierda y un botón Cerrar secundario a la derecha. Abajo,
las acciones sobre el contenido del panel, y después de un `border-t border-line pt-4` las que son
sobre la sesión, como Cerrar sesión: se separan porque no son lo mismo. Los datos se piden al
abrir, no en cada página. Si adentro hay un enlace a otra pantalla, ese enlace cierra
el panel al salir. El disparador lleva `aria-haspopup="dialog"` y `aria-expanded`.

**Confirmación.** Las acciones que borran piden confirmación dentro de la misma página, no en una
ventana aparte. Es un bloque `rounded-card border border-line p-4` con `role="alertdialog"`. Tiene
la pregunta en `text-small font-medium text-ink`, el detalle en `text-small text-muted`, y dos
botones secundarios: Cancelar primero, y la acción. Si no se puede deshacer, el detalle lo dice. Al
abrirse, el foco va a Cancelar. Al cancelar, el foco vuelve al botón que la abrió.

**Campo de formulario.** La etiqueta visible arriba en `text-small font-medium`, el input en
`w-full rounded-btn border border-line bg-bg px-3 py-2 text-body`, y el error debajo en
`text-small text-red-700`. El error de cada campo va debajo de su propio campo, nunca junto en un
bloque arriba. El campo lo anuncia con `aria-invalid` y `aria-describedby`, que apunta al id del
error. Los campos obligatorios llevan `required`, y el formulario lleva `noValidate` para que valide
zod.

**Formularios de crear y editar.** Abajo del formulario van dos botones: Guardar o Crear como
principal, y Cancelar como secundario. Cancelar es un enlace, no un botón que descarta: lleva de
vuelta a la pantalla desde la que se abrió el formulario.

A dónde vuelve lo decide quien monta el formulario, nunca el formulario, porque las mismas
pantallas de edición se usan desde `/panel` y desde el backoffice. Cada enlace Editar deja su
pantalla en `location.state.desde`, el editor la usa, y si no viene cae en la lista de su propia
sección. Así Cancelar siempre devuelve a donde se estaba, y nunca saca a nadie del panel donde
estaba trabajando. En `/perfil` no hay Cancelar: ahí el formulario es una sección más de la página
y no hay de dónde volver.

**Mensajes.** Un error que no es de un campo, como el de la API o el de una acción, va en
`text-small text-red-700` con `role="alert"`. Un aviso de que algo salió bien va en
`text-small text-muted` con `role="status"`. Una lista vacía o que todavía carga lo dice en
`text-small text-muted`.

**Pie.** Banda `bg-inv-bg text-inv-ink`, con el nombre y una línea de créditos: la materia, sin
notas de diseño.

## Movimiento

Poco y rápido. Todo en 150ms a 200ms.

- Los botones se oscurecen al pasar el puntero y se hunden 1px al hacer clic.
- Las tarjetas que son enlaces suben 2px.
- Los subrayados de los enlaces se dibujan al pasar el puntero.
- El foco de teclado siempre se ve: `focus-visible:outline-2 focus-visible:outline-accent`.

Nada aparece al hacer scroll. Nada se mueve solo. Nada rota ni se inclina. No hay carruseles.

## Lo que no se hace

- Gradientes, sombras grandes, vidrio esmerilado, bordes de colores.
- Más de una familia tipográfica, o pesos arriba de 500.
- Colores sueltos escritos en el JSX, del tipo `bg-[#333]` o `text-slate-700`. Solo tokens del tema.
- Más de un botón principal por pantalla.
- Emojis como iconos.
- Texto arriba de una foto sin una capa que garantice el contraste.

## Dónde vive esto

El tema está en `front/src/index.css`, dentro del bloque `@theme` de Tailwind 4. No hay
`tailwind.config.js`. Las fuentes se cargan con los `<link>` de Google Fonts en
`front/index.html`.
