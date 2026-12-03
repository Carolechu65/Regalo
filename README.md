# Crucigrama personalizado 💕

Web estática (HTML + CSS + JavaScript, sin dependencias ni instalación).

## Cómo abrirlo

- **En VS Code:** abre la carpeta, haz clic derecho en `index.html` → *Open with Live Server* (extensión "Live Server"), o simplemente abre `index.html` en el navegador.
- **Para que ella lo abra desde cualquier dispositivo:** súbelo a un hosting gratuito y mándale el enlace:
  - **Netlify Drop:** entra en app.netlify.com/drop y arrastra la carpeta entera.
  - **GitHub Pages:** sube la carpeta a un repositorio y activa Pages en *Settings → Pages*.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Estructura de la página |
| `style.css` | Colores y diseño |
| `script.js` | Lógica: teclado, comprobar, mensaje final, PDF |
| `puzzle.js` | **Palabras, pistas, posiciones y textos (título, mensaje final, firma)** |

## Personalizar

Todo el texto está en `puzzle.js`:

- `CONFIG.titulo`, `subtitulo`, `intro`: cabecera.
- `CONFIG.tituloFinal`, `mensajeFinal`, `firma`: el mensaje que sale al completarlo (y que va en el PDF).
- `PUZZLE.words`: cada palabra con su pista, fila/columna de inicio y dirección (`A` horizontal, `D` vertical). Si cambias palabras hay que recolocarlas para que se crucen bien.

## Cómo funciona

- Toca/clic en una casilla para escribir; vuelve a tocarla para cambiar entre horizontal y vertical.
- Flechas, Tab/Enter (siguiente palabra), Backspace y Espacio funcionan en ordenador.
- **Comprobar** marca en verde las letras correctas y en rojo las incorrectas.
- Al completarlo todo bien aparece el mensaje final y se activa **Guardar PDF** (se abre el diálogo de impresión: elige "Guardar como PDF").
- El progreso se guarda solo en el dispositivo.
