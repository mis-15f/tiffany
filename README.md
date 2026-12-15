# Invitación interactiva · Mis XI Tiffany Mariana

Sitio estático (HTML + CSS + JS, sin dependencias). Abrir `index.html` o subir la carpeta a cualquier hosting (Netlify, Vercel, GitHub Pages).

## Archivos a reemplazar por los definitivos
| Archivo | Qué es |
|---|---|
| `assets/fondo-1.webp` … `fondo-4.webp` | Fondo en 4 partes, apiladas (1080 px de ancho) |
| `assets/logo.webp` | Logo "Mis XI Tiffany Mariana" (transparente) |
| `assets/marco-mensaje.webp` | Marco dorado del mensaje (transparente) |
| `assets/marco-fecha.webp` | Marco dorado de la fecha (transparente) |
| `assets/cancion.mp3` | Canción (la actual es una melodía provisional) |

## Datos editables
- Textos: `index.html`
- Fecha/hora del evento y calendario: `EVENT_DATE` en `js/main.js`
- Datos para Google Calendar / .ics (título, dirección, horario): objeto `EVENT` en `js/main.js`
- Posición vertical de cada bloque: atributo `style="--top:…%"` en `index.html`
