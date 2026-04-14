const SOURCE_URL = "https://ghibliapi.vercel.app/films";

const domDirectorDropdown = document.getElementById("directorSelect");
const domYearDropdown = document.getElementById("yearSelect");
const textTracker = document.getElementById("status");
const moviesContainer = document.getElementById("grid");

let movieDataList = [];
let activeCriteria = {
    filmmaker: "ALL",
    release: "ALL"
};


function buildNode(elementTag, innerText) {
  const node = document.createElement(elementTag);
  if (innerText) node.textContent = innerText;
  return node;
}

function getDistinctElements(arrayItems) {
  return [...new Set(arrayItems)];
}

function populateDropdowns(dropdownElement, optionList, defaultLabel) {
  dropdownElement.innerHTML = "";

  const defaultOption = buildNode("option", defaultLabel);
  defaultOption.value = "ALL";
  dropdownElement.appendChild(defaultOption);

  optionList.forEach(val => {
    const newOption = buildNode("option", val);
    newOption.value = val;
    dropdownElement.appendChild(newOption);
  });
}

function applySearchRules() {
  return movieDataList.filter(item => {
    const isDirectorValid =
      activeCriteria.filmmaker === "ALL" || item.director === activeCriteria.filmmaker;

    const isYearValid =
      activeCriteria.release === "ALL" || item.release_date === activeCriteria.release;

    return isDirectorValid && isYearValid;
  });
}

function drawMovieGrid(moviesCollection) {
  moviesContainer.innerHTML = "";

  moviesCollection.forEach(movie => {
    const wrapper = buildNode("div");
    wrapper.className = "card";

    const heading = buildNode("h4", movie.title);

    const thumbnail = document.createElement("img");
    thumbnail.src = movie.movie_banner || movie.image;
    thumbnail.alt = movie.title;

    const details = buildNode(
      "p",
      `Year: ${movie.release_date} | Director: ${movie.director} | RT Score: ${movie.rt_score}`
    );

    wrapper.appendChild(thumbnail);
    wrapper.appendChild(heading);
    wrapper.appendChild(details);

    moviesContainer.appendChild(wrapper);
  });
}

function refreshInterface() {
  const matchingMovies = applySearchRules();
  textTracker.textContent = `Showing ${matchingMovies.length} / ${movieDataList.length}`;
  drawMovieGrid(matchingMovies);
}

domDirectorDropdown.addEventListener("change", () => {
  activeCriteria.filmmaker = domDirectorDropdown.value;
  refreshInterface();
});

domYearDropdown.addEventListener("change", () => {
  activeCriteria.release = domYearDropdown.value;
  refreshInterface();
});

async function fetchMovieDatabase() {
  try {
    
    const response = await fetch(SOURCE_URL);
    console.log("Fetching DB...");
    const parsedData = await response.json();

    movieDataList = parsedData;

    const allFilmmakers = getDistinctElements(movieDataList.map(m => m.director)).sort();
    const allReleaseDates = getDistinctElements(movieDataList.map(m => m.release_date)).sort();

    populateDropdowns(domDirectorDropdown, allFilmmakers, "All Directors");
    populateDropdowns(domYearDropdown, allReleaseDates, "All Years");

    refreshInterface();
  } catch (error) {
    console.log(error);
    textTracker.textContent = "Error loading films.";
  }
}

fetchMovieDatabase();