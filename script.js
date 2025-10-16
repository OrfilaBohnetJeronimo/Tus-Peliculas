const API_KEY = "474a9af2";
const galeria = document.getElementById("galeria");
const tituloSeccion = document.getElementById("tituloSeccion");
const buscarBtn = document.getElementById("buscarBtn");
const randomBtn = document.getElementById("randomBtn");
const movieInput = document.getElementById("movieInput");
const tipo = document.getElementById("tipo");
const anio = document.getElementById("anio");
const orden = document.getElementById("orden");
const modal = document.getElementById("modal");
const detalle = document.getElementById("detalle");
const cerrarModal = document.getElementById("cerrarModal");
const modoBtn = document.getElementById("modoBtn");
const favoritosBtn = document.getElementById("favoritosBtn");
let favoritos = JSON.parse(localStorage.getItem("favoritos")) || [];

async function buscarPeliculas(query = "batman") {
  galeria.innerHTML = "<p>Cargando...</p>";
  const res = await fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&s=${query}&type=${tipo.value}&y=${anio.value}`);
  const data = await res.json();
  galeria.innerHTML = "";

  if (data.Search) {
    let resultados = data.Search;
    if (orden.value === "asc") resultados.sort((a, b) => a.Year.localeCompare(b.Year));
    if (orden.value === "desc") resultados.sort((a, b) => b.Year.localeCompare(a.Year));

    resultados.forEach(item => {
      const card = document.createElement("div");
      card.classList.add("card");
      const esFavorito = favoritos.includes(item.imdbID);
      card.innerHTML = `
        <img src="${item.Poster !== "N/A" ? item.Poster : "https://via.placeholder.com/180x260?text=Sin+Imagen"}" alt="${item.Title}">
        <h3>${item.Title}</h3>
        <p>${item.Year}</p>
        <button class="fav-btn">${esFavorito ? "⭐" : "☆"}</button>
      `;
      card.querySelector(".fav-btn").addEventListener("click", e => {
        e.stopPropagation();
        toggleFavorito(item.imdbID, e.target);
      });
      card.addEventListener("click", () => mostrarDetalle(item.imdbID));
      galeria.appendChild(card);
    });
  } else {
    galeria.innerHTML = "<p>No se encontraron resultados.</p>";
  }
}

async function mostrarDetalle(id) {
  const res = await fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&i=${id}&plot=full`);
  const data = await res.json();
  detalle.innerHTML = `
    <img src="${data.Poster !== "N/A" ? data.Poster : "https://via.placeholder.com/250"}" alt="${data.Title}">
    <div>
      <h2>${data.Title} (${data.Year})</h2>
      <p><strong>Género:</strong> ${data.Genre}</p>
      <p><strong>Director:</strong> ${data.Director}</p>
      <p><strong>Actores:</strong> ${data.Actors}</p>
      <p><strong>Sinopsis:</strong> ${data.Plot}</p>
      <button onclick="verTrailer('${data.Title}')">Ver trailer</button>
    </div>
  `;
  modal.classList.remove("hidden");
}

function verTrailer(nombre) {
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(nombre + " trailer oficial")}`;
  window.open(url, "_blank");
}

function toggleFavorito(id, boton) {
  if (favoritos.includes(id)) {
    favoritos = favoritos.filter(f => f !== id);
    boton.textContent = "☆";
  } else {
    favoritos.push(id);
    boton.textContent = "⭐";
  }
  localStorage.setItem("favoritos", JSON.stringify(favoritos));
}

cerrarModal.addEventListener("click", () => modal.classList.add("hidden"));
buscarBtn.addEventListener("click", () => buscarPeliculas(movieInput.value));
randomBtn.addEventListener("click", peliculasAleatorias);
modoBtn.addEventListener("click", () => document.body.classList.toggle("claro"));
favoritosBtn.addEventListener("click", mostrarFavoritos);

function peliculasAleatorias() {
  const sugerencias = ["avengers", "spiderman", "harry potter", "star wars", "pirates", "batman", "matrix", "frozen"];
  const random = sugerencias[Math.floor(Math.random() * sugerencias.length)];
  tituloSeccion.textContent = `Explorando: ${random}`;
  buscarPeliculas(random);
}

function mostrarFavoritos() {
  if (favoritos.length === 0) {
    galeria.innerHTML = "<p>No tenés favoritos guardados.</p>";
    return;
  }
  tituloSeccion.textContent = "Tus favoritos";
  galeria.innerHTML = "";
  favoritos.forEach(async id => {
    const res = await fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&i=${id}`);
    const data = await res.json();
    const card = document.createElement("div");
    card.classList.add("card");
    card.innerHTML = `
      <img src="${data.Poster !== "N/A" ? data.Poster : "https://via.placeholder.com/180x260"}" alt="${data.Title}">
      <h3>${data.Title}</h3>
      <p>${data.Year}</p>
      <button class="fav-btn">⭐</button>
    `;
    card.querySelector(".fav-btn").addEventListener("click", e => {
      e.stopPropagation();
      toggleFavorito(id, e.target);
      mostrarFavoritos();
    });
    card.addEventListener("click", () => mostrarDetalle(id));
    galeria.appendChild(card);
  });
}

document.addEventListener("DOMContentLoaded", peliculasAleatorias);
