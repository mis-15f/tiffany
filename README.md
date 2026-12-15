# Invitación interactiva · Mis XV Tiffany Mariana

Sitio estático (HTML + CSS + JS, sin dependencias). Abrir `index.html` o subir la carpeta a cualquier hosting (Netlify, Vercel, GitHub Pages).

## Archivos a reemplazar por los definitivos
| Archivo | Qué es |
|---|---|
| `assets/fondo-1.webp` … `fondo-4.webp` | Fondo en 4 partes, apiladas (1080 px de ancho) |
| `assets/logo.webp` | Logo "Mis XV Tiffany Mariana" (transparente) |
| `assets/marco-mensaje.webp` | Marco dorado del mensaje (transparente) |
| `assets/marco-fecha.webp` | Marco dorado de la fecha (transparente) |
| `assets/foto-fondo.webp` + `assets/foto-silueta.webp` | Foto con bordes desvanecidos y su recorte encima (mismo tamaño). Si cambias el recorte, hay que regenerar el contorno de la chispa en `index.html` |
| `assets/galeria-1.webp` … `galeria-4.webp` | Fotos de la galería giratoria (900 × 1200) |
| `assets/cancion.mp3` | Canción: La Comarca (El Señor de los Anillos) |

## Datos editables
- Textos: `index.html`
- Fecha/hora del evento y calendario: `EVENT_DATE` en `js/main.js`
- Datos para Google Calendar / .ics (título, dirección, hora de inicio): objeto `EVENT` en `js/main.js`
- Posición vertical de cada bloque: atributo `style="--top:…%"` en `index.html`
- Ubicación de la recepción (texto o coordenadas exactas para el mapa, Google Maps, Waze y Apple Maps): objeto `VENUE` en `js/main.js`
