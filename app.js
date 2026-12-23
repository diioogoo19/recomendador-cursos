const contenedor = document.getElementById("lista-cursos");
const buscador = document.getElementById("buscador");
const filtroCategoria = document.getElementById("filtro-categoria");
const filtroNivel = document.getElementById("filtro-nivel");
const botonVerMas = document.getElementById("ver-mas");

let todosLosCursos = [];
let cursosActuales = [];
const MAX_CURSOS = 10;
let cantidadVisible = MAX_CURSOS;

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
    cantidadVisible = MAX_CURSOS; // Reinicia la cantidad visible al aplicar filtros
    const textoBuscado = buscador.value.toLowerCase();
    const categoria = filtroCategoria.value;
    const nivel = filtroNivel.value;
    const filtrados = todosLosCursos.filter(curso => {
        const coincideTexto = curso.nombre.toLowerCase().includes(textoBuscado) || curso.categoria.toLowerCase().includes(textoBuscado) || curso.descripcion.toLowerCase().includes(textoBuscado);
        const coincideCategoria = curso.categoria === categoria || categoria === "";
        const coincideNivel = curso.nivel === nivel || nivel === "";
        return coincideTexto && coincideCategoria && coincideNivel;
    });
    mostrarCursos(filtrados);
}

function rellenarDesplegableFiltros(cursos, campo, desplegable, textoPredeterminado) {
    const campos = new Set(cursos.map(curso => curso[campo]));
    const ordenados = [...campos].sort((a, b) => a.localeCompare(b, "es")); // Los 3 puntos abren el Set para convertirlo en un array
    let html = "<option value=''>" + textoPredeterminado + "</option>";
    for(const valor of ordenados) {
        html += "<option value='" + valor + "'>" + valor + "</option>";
    }
    desplegable.innerHTML = html;
}