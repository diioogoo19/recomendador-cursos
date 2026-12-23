/**
 * Recomendador de cursos
 * ----------------------
 * Carga el catálogo desde cursos.json y permite buscarlo por texto
 * (con puntuación por relevancia), filtrarlo por categoría y nivel,
 * y paginarlo con un botón "Ver más".
 */

// ===== Referencias a elementos de la página (DOM) =====
const contenedor = document.getElementById("lista-cursos");
const buscador = document.getElementById("buscador");
const filtroCategoria = document.getElementById("filtro-categoria");
const filtroNivel = document.getElementById("filtro-nivel");
const botonVerMas = document.getElementById("ver-mas");

// ===== Estado de la aplicación =====
// Catálogo completo tal como viene del JSON. Nunca se reordena ni se recorta.
let todosLosCursos = [];
// Última lista que se pintó (completa o filtrada). El botón "Ver más" la necesita.
let cursosActuales = [];
// Cuántos cursos se muestran de golpe, y cuántos se añaden con cada "Ver más".
const MAX_CURSOS = 10;
// Cuántos cursos se están mostrando ahora mismo. Crece con "Ver más" y se reinicia al buscar.
let cantidadVisible = MAX_CURSOS;
// Palabras demasiado comunes que no aportan a la búsqueda y se ignoran.
const PALABRAS_VACIAS = ["de", "la", "el", "los", "las", "un", "una", "unos", "unas", "y", "o", "en", "con", "para", "por", "a", "al"];

// ===== Carga de datos =====
// 1) Pide el JSON. 2) Si el servidor responde con error, lanza una excepción
// que salta directamente al .catch. 3) Guarda el catálogo, lo pinta y rellena los filtros.
fetch("cursos.json")
  .then(respuesta => {
        if(!respuesta.ok) {
            throw new Error("El servidor respondió " + respuesta.status);
        }
        return respuesta.json();
    })
  .then(cursos =>  {
    todosLosCursos = cursos;
    mostrarCursos(cursos)
    rellenarDesplegableFiltros(cursos, "categoria", filtroCategoria, "Todas las categorías");
    rellenarDesplegableFiltros(cursos, "nivel", filtroNivel, "Todos los niveles");
    })
    // Atrapa tanto los fallos de red como el error lanzado arriba.
    .catch(error => {
        contenedor.innerHTML = "<p>Error al cargar los cursos.</p>";
        console.error("Error al cargar los cursos:", error);
    });

// ===== Eventos =====
// "input" se dispara al escribir; "change" al elegir otra opción de un desplegable.
buscador.addEventListener("input", aplicarFiltros);
filtroCategoria.addEventListener("change", aplicarFiltros);
filtroNivel.addEventListener("change", aplicarFiltros);
// "Ver más" amplía cuántos cursos se enseñan y repinta la última lista (cursosActuales),
// para respetar la búsqueda y los filtros que haya en ese momento.
botonVerMas.addEventListener("click", () => {
    cantidadVisible += MAX_CURSOS;
    mostrarCursos(cursosActuales);
});

/**
 * Pinta los cursos recibidos (hasta cantidadVisible), el contador "Mostrando X de Y"
 * y decide si se ve el botón "Ver más". Guarda la lista en cursosActuales.
 *
 * @param {Object[]} cursos - Lista a mostrar (completa o ya filtrada y ordenada).
 */
function mostrarCursos(cursos) {
    if(cursos.length === 0) {
        contenedor.innerHTML = "<p>No se encontraron cursos que coincidan con la búsqueda.</p>";
        botonVerMas.style.display = "none"; // Oculta el botón si no hay cursos
        return;
    }
    cursosActuales = cursos;
    const visibles = cursos.slice(0, cantidadVisible);
    let html = "";
    for(const curso of visibles) {
        html += "<div class='tarjeta'>";
        html += "<h2>" + curso.nombre + "</h2>";
        html += "<p>Categoría: " + curso.categoria + "</p>";
        html += "<p>Nivel: " + curso.nivel + "</p>";
        html += "<p>Descripcion: " + curso.descripcion + "</p>";
        html += "<a href='" + curso.url + "'> Ver curso </a>";
        html += "</div>";
    }
    html += "<p>Mostrando " + visibles.length + " de " + cursos.length + " cursos.</p>";
    contenedor.innerHTML = html;
    botonVerMas.style.display = cursos.length > cantidadVisible ? "block" : "none"; // Muestra u oculta el botón según la cantidad de cursos
};

/**
 * Se ejecuta cada vez que el usuario cambia el buscador o un filtro.
 * 1) Calcula la puntuación de cada curso para el texto escrito.
 * 2) Si no hay ningún criterio, muestra el catálogo completo en su orden original.
 * 3) Si lo hay, filtra por texto, categoría y nivel, ordena por puntuación
 *    (de mayor a menor) y muestra el resultado.
 * No modifica el orden de todosLosCursos: ordena solo la copia filtrada.
 */
function aplicarFiltros() {
    todosLosCursos.forEach(curso => curso.puntuacion = puntuar(curso, buscador.value));
    if(buscador.value.trim() === "" && filtroCategoria.value === "" && filtroNivel.value === "") {
        cantidadVisible = MAX_CURSOS;
        cursosActuales = todosLosCursos;
        mostrarCursos(cursosActuales);
        return;
    }
    cantidadVisible = MAX_CURSOS; // Reinicia la cantidad visible al aplicar filtros
    const textoBuscado = buscador.value.toLowerCase();
    const categoria = filtroCategoria.value;
    const nivel = filtroNivel.value;
    // Número de palabras útiles buscadas. Si es 0 (buscador vacío o solo palabras vacías),
    // el texto no filtra nada y pasan todos los cursos.
    const nPalabras = obtenerPalabras(textoBuscado).length
    const filtrados = todosLosCursos.filter(curso => {
        const coincideTexto = curso.puntuacion > 0 || nPalabras === 0;
        const coincideCategoria = curso.categoria === categoria || categoria === "";
        const coincideNivel = curso.nivel === nivel || nivel === "";
        return coincideTexto && coincideCategoria && coincideNivel;
    });
    filtrados.sort((a, b) => b.puntuacion - a.puntuacion); // Ordena los cursos por puntuación de mayor a menor
    mostrarCursos(filtrados);
};

/**
 * Rellena un <select> con los valores distintos de un campo ("categoria" o "nivel"),
 * ordenados alfabéticamente, y una primera opción de valor vacío que significa "sin filtro".
 */
function rellenarDesplegableFiltros(cursos, campo, desplegable, textoPredeterminado) {
    // Un Set elimina los valores repetidos.
    const campos = new Set(cursos.map(curso => curso[campo]));
    const ordenados = [...campos].sort((a, b) => a.localeCompare(b, "es")); // Los 3 puntos abren el Set para convertirlo en un array
    let html = "<option value=''>" + textoPredeterminado + "</option>";
    for(const valor of ordenados) {
        html += "<option value='" + valor + "'>" + valor + "</option>";
    }
    desplegable.innerHTML = html;
};

/**
 * Convierte un texto en la lista de palabras útiles para buscar:
 * en minúsculas, separadas por espacios, sin palabras vacías (PALABRAS_VACIAS)
 * y sin elementos vacíos (que salen cuando hay espacios seguidos).
 * Devuelve un array vacío si no queda ninguna palabra útil.
 *
 * @param {string} texto - Texto escrito por el usuario.
 * @returns {string[]}
 */
function obtenerPalabras(texto) {
    return quitarAcentos(texto.toLowerCase()).split(" ").filter(palabra => !PALABRAS_VACIAS.includes(palabra) && palabra !== "");
};

/**
 * Calcula la puntuación de un curso para un texto buscado.
 * Cada palabra buscada que aparece en un campo suma puntos según su importancia:
 * nombre x3, categoría x2, descripción x1. Así un curso con la palabra en el nombre
 * queda por delante de uno que solo la menciona en la descripción.
 *
 * @param {Object} curso - Curso con nombre, categoria y descripcion.
 * @param {string} textoBuscado - Texto escrito en el buscador.
 * @returns {number} Puntuación (0 si no coincide nada).
 */
function puntuar(curso, textoBuscado) {
    const palabrasBuscadas = obtenerPalabras(textoBuscado);
    return contarCoincidencias(curso.nombre, palabrasBuscadas) * 3 + contarCoincidencias(curso.categoria, palabrasBuscadas) * 2 + contarCoincidencias(curso.descripcion, palabrasBuscadas) * 1;

};

/**
 * Cuenta cuántas de las palabras buscadas aparecen dentro de un texto.
 * Busca trozos de palabra (con includes sobre el texto), así que "instal"
 * encuentra "instalador". Cada palabra buscada cuenta como máximo una vez.
 *
 * @param {string} texto - Texto donde se busca (nombre, categoría o descripción).
 * @param {string[]} palabras - Palabras buscadas, ya en minúsculas.
 * @returns {number} Cantidad de palabras buscadas que aparecen en el texto.
 */
function contarCoincidencias(texto, palabras) {
    let contador = 0;
    texto = quitarAcentos(texto.toLowerCase());
    for(const palabra of palabras) {
        if(texto.includes(palabra)) contador++;
    }
    return contador;
};

/** Devuelve el texto sin acentos ni tildes ("Instalación" → "Instalacion"). */
function quitarAcentos(texto) {
    return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}