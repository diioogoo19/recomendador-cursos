const contenedor = document.getElementById("lista-cursos");
const buscador = document.getElementById("buscador");
const filtroCategoria = document.getElementById("filtro-categoria");
const filtroNivel = document.getElementById("filtro-nivel");
const botonVerMas = document.getElementById("ver-mas");

let todosLosCursos = [];
let cursosActuales = [];
const MAX_CURSOS = 10;
let cantidadVisible = MAX_CURSOS;
const PALABRAS_VACIAS = ["de", "la", "el", "los", "las", "un", "una", "unos", "unas", "y", "o", "en", "con", "para", "por", "a", "al"];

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
    .catch(error => {
        contenedor.innerHTML = "<p>Error al cargar los cursos.</p>";
        console.error("Error al cargar los cursos:", error);
    });

buscador.addEventListener("input", aplicarFiltros);
filtroCategoria.addEventListener("change", aplicarFiltros);
filtroNivel.addEventListener("change", aplicarFiltros);
botonVerMas.addEventListener("click", () => {
    cantidadVisible += MAX_CURSOS;
    mostrarCursos(cursosActuales);
});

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

function aplicarFiltros() {
    todosLosCursos.forEach(curso => curso.puntuacion = puntuar(curso, buscador.value)); // Calcula la puntuación de cada curso según el texto buscado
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

function rellenarDesplegableFiltros(cursos, campo, desplegable, textoPredeterminado) {
    const campos = new Set(cursos.map(curso => curso[campo]));
    const ordenados = [...campos].sort((a, b) => a.localeCompare(b, "es")); // Los 3 puntos abren el Set para convertirlo en un array
    let html = "<option value=''>" + textoPredeterminado + "</option>";
    for(const valor of ordenados) {
        html += "<option value='" + valor + "'>" + valor + "</option>";
    }
    desplegable.innerHTML = html;
};

function obtenerPalabras(texto) { // devuelve un array de palabras en minúsculas, sin palabras vacías
    return texto.toLowerCase().split(" ").filter(palabra => !PALABRAS_VACIAS.includes(palabra) && palabra !== "");
};

function puntuar(curso, textoBuscado) { // devuelve la cantidad de palabras que coinciden entre el curso y las palabras buscadas
    const palabrasBuscadas = obtenerPalabras(textoBuscado);
    return contarCoincidencias(curso.nombre, palabrasBuscadas) * 3 + contarCoincidencias(curso.categoria, palabrasBuscadas) * 2 + contarCoincidencias(curso.descripcion, palabrasBuscadas) * 1;
    
};

function contarCoincidencias(texto, palabras) { // devuelve la cantidad de veces que las palabras buscadas aparecen en el curso
    let contador = 0;
    texto = texto.toLowerCase();
    for(const palabra of palabras) {
        if(texto.includes(palabra)) contador++;
    }
    return contador;
};