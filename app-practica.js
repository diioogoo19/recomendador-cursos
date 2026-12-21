const curso =  {
    id: 1,
    nombre: "Curso de gas",
    categoria: "gas"
};

console.log(curso.id);
console.log(curso.nombre);
console.log(curso.categoria);

const cursos = [
  { id: 1, nombre: "Curso de gas", categoria: "Gas" },
  { id: 2, nombre: "Curso de electricidad", categoria: "Electricidad" },
  { id: 3, nombre: "Curso de fontanería", categoria: "Fontanería" }
];

console.log(cursos.length);
console.log(cursos[0].nombre);

const contenedor =document.getElementById("lista-cursos");
console.log(contenedor);

let html = "";

for (const curso of cursos) {
    html += "<h2>" + curso.nombre + "</h2>";
    html += "<p>Categoría: " + curso.categoria + "</p>";
}

contenedor.innerHTML = html;
