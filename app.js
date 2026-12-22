const contenedor = document.getElementById("lista-cursos");
let todosLosCursos = [];
const buscador = document.getElementById("buscador");
const filtroCategoria = document.getElementById("filtro-categoria");
const filtroNivel = document.getElementById("filtro-nivel");

function mostrarCursos(cursos) {
    let html = "";
    for(const curso of cursos) {
        html += "<div class='tarjeta'>";
        html += "<h2>" + curso.nombre + "</h2>";
        html += "<p>Categoría: " + curso.categoria + "</p>";
        html += "<p>Nivel: " + curso.nivel + "</p>";
        html += "<p>Descripcion: " + curso.descripcion + "</p>";
        html += "<a href='" + curso.url + "'> Ver curso </a>";
        html += "</div>";
    }
    contenedor.innerHTML = html;
}

fetch("cursos.json")
  .then(respuesta => respuesta.json())
  .then(cursos =>  {
    todosLosCursos = cursos;
    mostrarCursos(cursos)
    rellenarDesplegableFiltros(cursos, "categoria", filtroCategoria, "Todas las categorías");
    rellenarDesplegableFiltros(cursos, "nivel", filtroNivel, "Todos los niveles");
    });

buscador.addEventListener("input", aplicarFiltros);
filtroCategoria.addEventListener("change", aplicarFiltros);
filtroNivel.addEventListener("change", aplicarFiltros);

function aplicarFiltros() {
    const textoBuscado = buscador.value.toLowerCase();
    const categoria = filtroCategoria.value;
    const nivel = filtroNivel.value;
    const filtrados = todosLosCursos.filter(curso => {
        const coincideTexto = curso.nombre.toLowerCase().includes(textoBuscado) || curso.categoria.toLowerCase().includes(textoBuscado) || curso.descripcion.toLowerCase().includes(textoBuscado);
        const coincideCategoria = curso.categoria === categoria || categoria === "";
        const coincideNivel = curso.nivel === nivel || nivel === "";
        return coincideTexto && coincideCategoria && coincideNivel;
    });
    if (filtrados.length === 0) {
        contenedor.innerHTML = "<p>No se encontraron cursos que coincidan con la búsqueda.</p>";
        return;
    }
    mostrarCursos(filtrados);
}

function rellenarCategorias(cursos) {
    const categorias = new Set(cursos.map(curso => curso.categoria));
    let html = "<option value=''>Todas las categorías</option>";
    for(const categoria of categorias) {
        html += "<option value='" + categoria + "'>" + categoria + "</option>";
    }
    filtroCategoria.innerHTML = html;
}

function rellenarDesplegableFiltros(cursos, campo, desplegable, textoPredeterminado) {
    const campos = new Set(cursos.map(curso => curso[campo]));
    let html = "<option value=''>" + textoPredeterminado + "</option>";
    for(const valor of campos) {
        html += "<option value='" + valor + "'>" + valor + "</option>";
    }
    desplegable.innerHTML = html;
}