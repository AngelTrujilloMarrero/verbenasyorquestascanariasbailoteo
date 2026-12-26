// Identificación de formaciones en un cartel. Compartida por el build de
// Formaciones (frontmatter) y por su refresco en vivo desde Firebase, para
// que los recuentos calculados en el navegador coincidan con el HTML inicial.
// Misma regla que en la portada: sin distinguir mayúsculas ni tildes, con la
// forma pegada solo dentro de una palabra, y suprimiendo un nombre genérico
// contenido en la frase larga de otra formación.
export function textoPlano(s) {
  return String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

export function identificadas(cartel, entradas) {
  const texto = ` ${textoPlano(cartel)} `;
  const tokens = texto.trim().split(/\s+/).filter(Boolean);
  const hits = new Map();
  for (const s of entradas) {
    for (const candidato of [s.nombre, ...(s.alias || [])]) {
      if (!candidato) continue;
      const frase = textoPlano(candidato);
      if (!frase) continue;
      let ok = texto.includes(` ${frase} `);
      if (!ok && frase.replace(/ /g, '').length >= 5) {
        const compacto = frase.replace(/ /g, '');
        ok = tokens.some((t) => t.startsWith(compacto) || t.endsWith(compacto));
      }
      if (!ok) continue;
      const previo = hits.get(s.nombre);
      if (!previo || frase.length > previo.frase.length) hits.set(s.nombre, { nombre: s.nombre, frase });
    }
  }
  return [...hits.values()].filter((h) => ![...hits.values()]
    .some((o) => o !== h && o.frase.length > h.frase.length && o.frase.includes(h.frase)));
}
