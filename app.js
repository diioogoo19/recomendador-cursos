const contenedor = document.getElementById("lista-cursos");
let todosLosCursos = [];

function mostrarCursos(cursos) {
    let html = "";
    for(const curso of cursos) {
        html += "<div class='tarjeta'>";
        html += "<h2>" + curso.nombre + "</h2>";
        html += "<p>Categoría: " + curso.categoria + "</p>";
        html += "<p>Nivel: " + curso.nivel + "</p>";
        html += "<p>Descripcion: " + curso.descripcion + "</p>";
        html += "<a href=' + curso.url + '> Ver curso </a>";
        html += "</div>";
    }
    contenedor.innerHTML = html;
}

fetch("cursos.json")
  .then(respuesta => respuesta.json())
  .then(cursos =>  {
    todosLosCursos = cursos;
    mostrarCursos(cursos)
    });

const buscador = document.getElementById("buscador");

buscador.addEventListener("input", () => {
    const textoBuscado = buscador.value.toLowerCase();
    const filtrados = todosLosCursos.filter(curso => curso.nombre.toLowerCase().includes(textoBuscado));
    mostrarCursos(filtrados);
});