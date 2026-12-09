// Formatos de fecha en castellano, con la zona horaria del navegador
const conHora = new Intl.DateTimeFormat("es-AR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const soloHora = new Intl.DateTimeFormat("es-AR", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const soloDia = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

// "sabado, 14 de junio de 2025, 19:30", con reloj de 24 horas
export function fechaConHora(iso) {
  return conHora.format(new Date(iso));
}

// "14 de junio de 2025"
export function fechaSoloDia(iso) {
  return soloDia.format(new Date(iso));
}

// "19:30", para la columna de hora de las tablas del backoffice
export function horaSola(iso) {
  return soloHora.format(new Date(iso));
}

// <input type="datetime-local"> pide "YYYY-MM-DDTHH:mm" en hora local. La API devuelve ISO en UTC.
export function isoAInputLocal(iso) {
  if (!iso) return "";
  const fecha = new Date(iso);
  const local = new Date(fecha.getTime() - fecha.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}
