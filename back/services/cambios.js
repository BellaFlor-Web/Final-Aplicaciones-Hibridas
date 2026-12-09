// Arma el update de Mongo para un PUT parcial.
// Un campo que llega como "" se borra con $unset. El resto va a $set
export function armarCambios(datos) {
  const set = {};
  const unset = {};
  for (const [campo, valor] of Object.entries(datos)) {
    if (valor === "") unset[campo] = "";
    else set[campo] = valor;
  }

  const cambios = {};
  if (Object.keys(set).length > 0) cambios.$set = set;
  if (Object.keys(unset).length > 0) cambios.$unset = unset;
  return cambios;
}
