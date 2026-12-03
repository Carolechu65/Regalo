// ============================================================
//  Textos y palabras del crucigrama. Edita aquí lo que quieras.
//  dir: 'A' = horizontal, 'D' = vertical (row/col empiezan en 0)
// ============================================================

const CONFIG = {
  "titulo": "NUESTRO CRUCIGRAMA <3",
  "subtitulo": "Porque no somos nosotras si no frikeamos en algo",
  "intro": "Cada palabra es algo nuestro. Toca una casilla y empieza a escribir ",
  "tituloFinal": "Lo Completaste!!",
  "mensajeFinal": [
    "Mira que rapido lo completaste, eso es porque nos conocemos bien. ",
    "Queria hacerte algo diferente amor, pero llevandolo a mi terreno, espero que te haya gustado",
    "Te amo mucho",
    "."
  ],
  "nombreArchivo": "Nuestro crucigrama"
};

const PUZZLE = {
  rows: 11,
  cols: 12,
  words: [
    {"answer": "BILLAR", "clue": "La primera cita", "row": 8, "col": 6, "dir": "A"},
    {"answer": "SUSHI", "clue": "La tradición", "row": 4, "col": 7, "dir": "D"},
    {"answer": "TINDER", "clue": "Cómo nos conocimos", "row": 3, "col": 11, "dir": "D"},
    {"answer": "VIERNES", "clue": "¿Qué día de la semana nos vimos por primera vez?", "row": 4, "col": 1, "dir": "A"},
    {"answer": "PULPITO", "clue": "Top experiencias traumáticas en Coruña", "row": 0, "col": 2, "dir": "D"},
    {"answer": "CHAPULIN", "clue": "Mote que no me gusta", "row": 3, "col": 9, "dir": "D"},
    {"answer": "SEPTIEMBRE", "clue": "Mes en el que empezamos a hablar", "row": 0, "col": 0, "dir": "A"},
    {"answer": "NANO", "clue": "¿De quién es el primer tema que te recordó a mí?", "row": 10, "col": 7, "dir": "A"},
    {"answer": "DOCE", "clue": "Un numerín especial", "row": 6, "col": 1, "dir": "A"},
    {"answer": "COMER", "clue": "Nuestras citas favoritas", "row": 6, "col": 3, "dir": "D"},
    {"answer": "VALORANT", "clue": "Primera vez que hablamos en llamada", "row": 2, "col": 0, "dir": "A"},
    {"answer": "NOSE", "clue": "Mi palabra favorita", "row": 9, "col": 0, "dir": "A"},
  ]
};

// FOTOS LATERALES (simulan anuncios). Las 3 primeras van a la izquierda y las 3 siguientes a la derecha.
// Puedes poner más o menos fotos; se reparten solas entre los dos lados.
const FOTOS = [
  { src: "fotos/foto1.jpg", texto: "" },
  { src: "fotos/foto2.JPEG", texto: "" },
  { src: "fotos/foto3.JPEG", texto: "" },
  { src: "fotos/foto4.jpg", texto: "" },
  { src: "fotos/foto5.jpg", texto: "" },
  { src: "fotos/foto6.JPEG", texto: "" },
];
