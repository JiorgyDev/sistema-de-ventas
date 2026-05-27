export function tiempoTranscurrido(timestamp) {
  const ahora = new Date();
  const actualizado = new Date(timestamp);
  const diffMs = ahora - actualizado;

  const minutos = Math.floor(diffMs / 60000);
  const horas = Math.floor(diffMs / 3600000);
  const dias = Math.floor(diffMs / 86400000);

  if (minutos < 1) return "Actualizado hace un momento";
  if (minutos < 60) return `Actualizado hace ${minutos} min`;
  if (horas < 24) return `Actualizado hace ${horas} h`;
  return `Actualizado hace ${dias} día${dias > 1 ? "s" : ""}`;
}