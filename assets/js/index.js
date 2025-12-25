let todayInSpace = document.querySelector('[data-section="today-in-space"]');
let launches = document.querySelector('[data-section="launches"]');
let planets = document.querySelector('[data-section="planets"]');
let todayInSpaceSection = document.querySelector("#today-in-space");
let launchesSection = document.querySelector("#launches");
let planetsSection = document.querySelector("#planets");
let apodDateInput = document.querySelector("#apod-date-input");
let loadDateButton = document.querySelector("#load-date-btn");
let todayApodButton = document.querySelector("#today-apod-btn");
let today = apodDateInput.value || new Date().toISOString().split("T")[0];
let navButtons = document.querySelectorAll(".nav-link");
let sections = document.querySelectorAll(".app-section");

apodDateInput.setAttribute("max", today);
apodDateInput.nextElementSibling.innerHTML = formatDateValue(today);
apodDateInput.addEventListener("change", (e) => {
  today = e.target.value;
  apodDateInput.nextElementSibling.innerHTML = formatDateValue(today);
});

// console.log(today);
if (today === "2025-12-25") {
  today = "2025-12-17";
  apodDateInput.value = today;
  apodDateInput.nextElementSibling.innerHTML = formatDateValue(today);
}

todayApodButton.addEventListener("click", () => {
  today = new Date().toISOString().split("T")[0];
  apodDateInput.value = today;
  apodDateInput.nextElementSibling.innerHTML = formatDateValue(today);
  getTodayPhoto(today);
});

loadDateButton.addEventListener("click", () => {
  getTodayPhoto(today);
});

function formatDateValue(date) {
  const [y, m, d] = date.split("-").map(Number);
  const dateObj = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(dateObj);
}

document.addEventListener("DOMContentLoaded", () => {
  getTodayPhoto(today);
  getPlanets();
  getLaunches();
});

navButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    let targetSectionID = btn.getAttribute("data-section");
    sections.forEach((section) => {
      section.classList.toggle("hidden", section.id !== targetSectionID);
      if (section.classList.contains("hidden")) {
        btn.classList.remove("bg-blue-500/10", "text-blue-400");
        btn.classList.add("text-slate-300", "hover:bg-slate-800");
      } else {
        btn.classList.add("bg-blue-500/10", "text-blue-400");
        btn.classList.remove("text-slate-300", "hover:bg-slate-800");
      }
    });
    navButtons.forEach((b) => {
      b.classList.remove("bg-blue-500/10", "text-blue-400");
      b.classList.add("text-slate-300", "hover:bg-slate-800");
    });

    btn.classList.add("bg-blue-500/10", "text-blue-400");
    btn.classList.remove("text-slate-300", "hover:bg-slate-800");
  });
});

async function getTodayPhoto(day) {
  try {
    const res = await fetch(
      `https://api.nasa.gov/planetary/apod?api_key=81YEX8ibz5aKLJZzHayiRHa2WQQAWZfk5wfH4coV&date=${day}`
    );
    const data = await res.json();
    displayTodayPhoto(data);
  } catch (error) {
    displayTodayPhoto(false);
    // console.error("Error fetching APOD data:", error);
  }
}

let launchesCache = null;
let launchesLoading = false;

async function getLaunches() {
  if (launchesCache) {
    displayLaunches(launchesCache);
    return;
  }
  if (launchesLoading) return;

  launchesLoading = true;

  try {
    const url = "https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=10";
    const response = await fetch(url);

    if (response.status === 429) {
      console.warn("Rate limited (429). Try again later.");
      displayLaunches([]);
      return;
    }

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    const results = data ? data.results : [];
    launchesCache = results;

    console.log(results.length ? results : "No results");
    displayLaunches(results);
  } catch (err) {
    console.error("getLaunches error:", err);
  } finally {
    launchesLoading = false;
  }
}

function displayLaunches(data) {
  if (!data || data.length === 0) {
    return;
  }

  let allLaunches = Array.from(data);
  let firstLaunch = allLaunches.slice(0, 1);
  let remainingLaunches = allLaunches.slice(1);
  console.log(firstLaunch, remainingLaunches);

  firstLaunch.map((launch) => {
    let featuredLaunch = document.createElement("div");
    featuredLaunch.classList.add(
      "relative",
      "bg-slate-800/30",
      "border",
      "border-slate-700",
      "rounded-3xl",
      "overflow-hidden",
      "group",
      "hover:border-blue-500/50",
      "transition-all"
    );
    featuredLaunch.innerHTML = `
              <div
                class="absolute inset-0 bg-linear-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity"
              ></div>
              <div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">
                <div class="flex flex-col justify-between">
                  <div>
                    <div class="flex items-center gap-3 mb-4">
                      <span
                        class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2"
                      >
                        <i class="fas fa-star"></i>
                        Featured Launch
                      </span>
                      <span
                        class="px-4 py-1.5 bg-green-500/20 text-green-400 rounded-full text-sm font-semibold"
                      >
                        Go
                      </span>
                    </div>
                    <h3 class="text-3xl font-bold mb-3 leading-tight">
                      ${launch.name}
                    </h3>
                    <div
                      class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400"
                    >
                      <div class="flex items-center gap-2">
                        <i class="fas fa-building"></i>
                        <span>${launch.launch_service_provider.name}</span>
                      </div>
                      <div class="flex items-center gap-2">
                        <i class="fas fa-rocket"></i>
                        <span>${launch.rocket.configuration.name}</span>
                      </div>
                    </div>
                    <div class="grid xl:grid-cols-2 gap-4 mb-6">
                      <div class="bg-slate-900/50 rounded-xl p-4">
                        <p
                          class="text-xs text-slate-400 mb-1 flex items-center gap-2"
                        >
                          <i class="fas fa-calendar"></i>
                          Launch Date
                        </p>
                        <p class="font-semibold">${formatDateValue(
                          launch.net.split("T")[0]
                        )}</p>
                      </div>
                      <div class="bg-slate-900/50 rounded-xl p-4">
                        <p
                          class="text-xs text-slate-400 mb-1 flex items-center gap-2"
                        >
                          <i class="fas fa-clock"></i>
                          Launch Time
                        </p>
                        <p class="font-semibold">${
                          launch.net.split("T")[1].split("Z")[0]
                        } UTC</p>
                      </div>
                      <div class="bg-slate-900/50 rounded-xl p-4">
                        <p
                          class="text-xs text-slate-400 mb-1 flex items-center gap-2"
                        >
                          <i class="fas fa-map-marker-alt"></i>
                          Location
                        </p>
                        <p class="font-semibold text-sm">${
                          launch.pad.location.name
                        }</p>
                      </div>
                      <div class="bg-slate-900/50 rounded-xl p-4">
                        <p
                          class="text-xs text-slate-400 mb-1 flex items-center gap-2"
                        >
                          <i class="fas fa-globe"></i>
                          Country
                        </p>
                        <p class="font-semibold">${launch.pad.country.name}</p>
                      </div>
                    </div>
                    <p class="text-slate-300 leading-relaxed mb-6">
                      ${
                        launch.mission.description ||
                        "No mission description available."
                      }
                    </p>
                  </div>
                  <div class="flex flex-col md:flex-row gap-3">
                    <button
                      class="flex-1 self-start md:self-center px-6 py-3 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2"
                    >
                      <i class="fas fa-info-circle"></i>
                      View Full Details
                    </button>
                    <div class="icons self-end md:self-center">
                      <button
                        class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors"
                      >
                        <i class="far fa-heart"></i>
                      </button>
                      <button
                        class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors"
                      >
                        <i class="fas fa-bell"></i>
                      </button>
                    </div>
                  </div>
                </div>
                <div class="relative">
                  <div
                    id="main-launches"
                    class="relative h-full min-h-[400px] rounded-2xl overflow-hidden bg-slate-900/50"
                  >
                    <img
                      class="w-full h-full object-cover"
                      src="${launch.image.image_url}" alt="${launch.name}"
                    />
                  </div>
                </div>
              </div>
    `;
    document.querySelector("#featured-launch").innerHTML = "";
    document.querySelector("#featured-launch").appendChild(featuredLaunch);
  });

  document.querySelector("#launches-grid").innerHTML = "";

  remainingLaunches.forEach((launch) => {
    let launchCard = document.createElement("div");
    launchCard.classList.add(
      "bg-slate-800/50",
      "border",
      "border-slate-700",
      "rounded-2xl",
      "overflow-hidden",
      "hover:border-blue-500/30",
      "transition-all",
      "group",
      "cursor-pointer"
    );

    launchCard.innerHTML = `
              <div
                class="relative h-48 bg-slate-900/50 flex items-center justify-center"
              >
                <img
                  class="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  src="${
                    launch.image
                      ? launch.image.image_url
                      : "../../assets/images/flying-rocket-background_1270-85.avif"
                  }" alt="${launch.name}"
                />
                <div class="absolute top-3 right-3">
                  <span
                    class="px-3 py-1 bg-green-500/90 text-white backdrop-blur-sm rounded-full text-xs font-semibold"
                  >
                    Go
                  </span>
                </div>
              </div>
              <div class="p-5">
                <div class="mb-3">
                  <h4
                    class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors"
                  >
                    ${launch.name}
                  </h4>
                  <p class="text-sm text-slate-400 flex items-center gap-2">
                    <i class="fas fa-building text-xs"></i>
                    ${launch.launch_service_provider.name}
                  </p>
                </div>
                <div class="space-y-2 mb-4">
                  <div class="flex items-center gap-2 text-sm">
                    <i class="fas fa-calendar text-slate-500 w-4"></i>
                    <span class="text-slate-300">${formatDateValue(
                      launch.net.split("T")[0]
                    )}</span>
                  </div>
                  <div class="flex items-center gap-2 text-sm">
                    <i class="fas fa-clock text-slate-500 w-4"></i>
                    <span class="text-slate-300">${
                      launch.net.split("T")[1]
                    } UTC</span>
                  </div>
                  <div class="flex items-center gap-2 text-sm">
                    <i class="fas fa-rocket text-slate-500 w-4"></i>
                    <span class="text-slate-300">${
                      launch.rocket.configuration.name
                    }</span>
                  </div>
                  <div class="flex items-center gap-2 text-sm">
                    <i class="fas fa-map-marker-alt text-slate-500 w-4"></i>
                    <span class="text-slate-300 line-clamp-1">${
                      launch.pad.location.name
                    }</span>
                  </div>
                </div>
                <div
                  class="flex items-center gap-2 pt-4 border-t border-slate-700"
                >
                  <button
                    class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold"
                  >
                    Details
                  </button>
                  <button
                    class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"
                  >
                    <i class="far fa-heart"></i>
                  </button>
                </div>
              </div>
        `;
    document.querySelector("#launches-grid").appendChild(launchCard);
  });
}

function getPlanets() {
  fetch("https://solar-system-opendata-proxy.vercel.app/api/planets")
    .then((response) => {
      return response.json();
    })
    .then((data) => {
      //   console.log(data.bodies);
      displayPlanets(data.bodies);
    });
}

function displayTodayPhoto(data) {
  let apodImage = document.querySelector("#apod-image");
  let apodTitle = document.querySelector("#apod-title");
  let apodDate = document.querySelector("#apod-date-detail");
  let apodDateInfo = document.querySelector("#apod-date-info");
  let apodExplanation = document.querySelector("#apod-explanation");
  let apodCopyright = document.querySelector("#apod-copyright");
  let apodMediaType = document.querySelector("#apod-media-type");
  let apodParagraphDate = document.querySelector("#apod-date");

  apodParagraphDate.innerHTML = `Astronomy Picture of the Day - ${formatDateValue(
    today
  )}`;

  apodImage.setAttribute("src", data.url);
  apodTitle.innerHTML = data.title;
  apodDate.innerHTML = data.date;
  apodDateInfo.innerHTML = data.date;
  apodExplanation.innerHTML = data.explanation;
  apodCopyright.innerHTML = `&copy; ${
    data.copyright ? data.copyright : "Apod NASA"
  }`;
  apodMediaType.innerHTML = data.media_type;
}

let planetsData = [];
let planetCards;

function displayPlanets(data) {
  let planetsGrid = document.querySelector("#planets-grid");
  let planetComp = document.querySelector("#planet-comparison-tbody");

  planetsData = data;
  planetsGrid.innerHTML = "";
  planetComp.innerHTML = "";
  displayEarthDetails();

  //   console.log(data);

  data.forEach((planet) => {
    let planetCard = document.createElement("div");
    let color, type;
    switch (planet.englishName.trim().toLowerCase()) {
      case "mercury":
        color = "#eab308";
        type = "Terrestrial";
        break;
      case "venus":
        color = "#f97316";
        type = "Terrestrial";
        break;
      case "earth":
        color = "#3b82f6";
        type = "Terrestrial";
        break;
      case "mars":
        color = "#ef4444";
        type = "Terrestrial";
        break;
      case "jupiter":
        color = "#fb923c";
        type = "Gas Giant";
        break;
      case "saturn":
        color = "#facc15";
        type = "Gas Giant";
        break;
      case "uranus":
        color = "#06b6d4";
        type = "Ice Giant";
        break;
      case "neptune":
        color = "#2563eb";
        type = "Ice Giant";
        break;
    }

    planetCard.classList.add(
      "planet-card",
      "bg-slate-800/50",
      "border",
      "border-slate-700",
      "rounded-2xl",
      "p-4",
      "transition-all",
      "cursor-pointer",
      "group"
    );

    planetCard.setAttribute("data-planet-id", planet.englishName.toLowerCase());
    planetCard.setAttribute("style", "--planet-color: #eab308;");
    planetCard.setAttribute(
      "onmouseover",
      `this.style.borderColor = "${color}";`
    );
    planetCard.setAttribute(
      "onmouseout",
      'this.style.borderColor = "#334155";'
    );

    planetCard.innerHTML = `
            <div class="relative mb-3 h-24 flex items-center justify-center">
                <img
                  class="w-20 h-20 object-contain group-hover:scale-110 transition-transform"
                  src="${planet.image}"
                  alt="${planet.englishName}"
                />
            </div>
            <h4 class="font-semibold text-center text-sm">${
              planet.englishName
            }</h4>
            <p class="text-xs text-slate-400 text-center">${
              (planet.semimajorAxis / 149597870.7).toFixed(2) + " AU"
            }</p>
        `;
    planetCard.addEventListener("click", () => {
      let planetId = planetCard
        .getAttribute("data-planet-id")
        .trim()
        .toLowerCase();
      displayPlanetsDetails(planetId);
    });
    planetsGrid.appendChild(planetCard);
    let planetRow = document.createElement("tr");
    planetRow.innerHTML = `
                    <tr class="hover:bg-slate-800/30 transition-colors">
                      <td
                        class="px-4 md:px-6 py-3 md:py-4 sticky left-0 bg-slate-800 z-10"
                      >
                        <div class="flex items-center space-x-2 md:space-x-3">
                          <div
                            class="w-6 h-6 md:w-8 md:h-8 rounded-full flex-shrink-0"
                            style="background-color: ${color}"
                          ></div>
                          <span
                            class="font-semibold text-sm md:text-base whitespace-nowrap"
                            >${planet.englishName}</span
                          >
                        </div>
                      </td>
                      <td
                        class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap"
                      >
                        ${(planet.semimajorAxis / 149597870.7).toFixed(2)} AU
                      </td>
                      <td
                        class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap"
                      >
                        ${planet.meanRadius * 2}
                      </td>
                      <td
                        class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap"
                      >
                       ${
                         (
                           (planet.mass.massValue *
                             Math.pow(10, planet.mass.massExponent)) /
                           5.97237e24
                         ).toFixed(2) + " Earths"
                       } 
                      </td>
                      <td
                        class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap"
                      >
                        ${(planet.sideralOrbit / 365.25).toFixed(2)} Years
                      </td>
                      <td
                        class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap"
                      >
                        ${planet.moons ? planet.moons.length : "0"}
                      </td>
                      <td class="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap">
                        <span style="background-color: ${color}; color: white;"
                          class="px-2 py-1 rounded text-xs bg-orange-500/50 text-orange-200"
                          >${type}</span
                        >
                      </td>
                    </tr>`;
    planetComp.appendChild(planetRow);
  });
}

function displayPlanetsDetails(planetId) {
  let planet = planetsData.find(
    (p) => p.englishName.toLowerCase() === planetId
  );

  let planetDetailsPrev = {
    planetDistance: document.querySelector("#planet-distance"),
    planetMass: document.querySelector("#planet-mass"),
    planetDensity: document.querySelector("#planet-density"),
    planetRadius: document.querySelector("#planet-radius"),
    planetOrbitalPeriod: document.querySelector("#planet-orbital-period"),
    planetRotation: document.querySelector("#planet-rotation"),
    planetMoons: document.querySelector("#planet-moons"),
    planetGravity: document.querySelector("#planet-gravity"),
  };

  let planetDiscoveryInfo = {
    planetDiscoverer: document.querySelector("#planet-discoverer"),
    planetDiscoveryDate: document.querySelector("#planet-discovery-date"),
    planetBodyType: document.querySelector("#planet-body-type"),
    planetVolume: document.querySelector("#planet-volume"),
  };

  let orbitalCharacteristics = {
    planetPerihelion: document.querySelector("#planet-perihelion"),
    planetAphelion: document.querySelector("#planet-aphelion"),
    planetEccentricity: document.querySelector("#planet-eccentricity"),
    planetInclination: document.querySelector("#planet-inclination"),
    planetAxialTilt: document.querySelector("#planet-axial-tilt"),
    planetTemperature: document.querySelector("#planet-temp"),
    planetEscape: document.querySelector("#planet-escape"),
  };

  document
    .querySelector("#planet-detail-image")
    .setAttribute("src", planet.image);
  document.querySelector("#planet-detail-name").innerHTML = planet.englishName;
  document.querySelector("#planet-detail-description").innerHTML =
    planet.description;

  planetDetailsPrev.planetDistance.innerHTML =
    (planet.semimajorAxis / 149597870.7).toFixed(1) + "M KM";
  planetDetailsPrev.planetMass.innerHTML =
    planet.mass.massValue + " x 10^" + planet.mass.massExponent + " KG";
  planetDetailsPrev.planetDensity.innerHTML = planet.density;
  planetDetailsPrev.planetRadius.innerHTML = planet.equaRadius + " KM";
  planetDetailsPrev.planetOrbitalPeriod.innerHTML =
    planet.sideralOrbit + " DAYS";
  planetDetailsPrev.planetRotation.innerHTML =
    planet.sideralRotation + " HOURS";
  planetDetailsPrev.planetMoons.innerHTML = planet.moons
    ? planet.moons.length
    : "0";
  planetDetailsPrev.planetGravity.innerHTML = planet.gravity;
  planetDiscoveryInfo.planetBodyType.innerHTML = planet.bodyType;
  planetDiscoveryInfo.planetDiscoverer.innerHTML = planet.discoveredBy
    ? planet.discoveredBy
    : "Known since antiquity";
  planetDiscoveryInfo.planetDiscoveryDate.innerHTML = planet.discoveryDate
    ? planet.discoveryDate
    : "Ancient times";
  planetDiscoveryInfo.planetVolume.innerHTML =
    planet.vol.volValue + " x10^" + planet.vol.volExponent + " km³";

  let planetFacts = document.querySelector("#planet-facts");

  planetFacts.innerHTML = `
        <li class="flex items-start">
                    <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
                    <span class="text-slate-300"
                      >Mass: ${planet.mass.massValue} x 10^${planet.mass.massExponent} KG</span
                    >
                  </li>
                  <li class="flex items-start">
                    <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
                    <span class="text-slate-300"
                      >Surface gravity: ${planet.gravity}</span
                    >
                  </li>
                  <li class="flex items-start">
                    <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
                    <span class="text-slate-300"
                      >Density: ${planet.density}</span
                    >
                  </li>
                  <li class="flex items-start">
                    <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
                    <span class="text-slate-300"
                      >Axial tilt: ${planet.axialTilt}°</span
                    >
        </li>
    `;

  orbitalCharacteristics.planetPerihelion.innerHTML =
    (planet.perihelion / 149597870.7).toFixed(2) + " AU";
  orbitalCharacteristics.planetAphelion.innerHTML =
    (planet.aphelion / 149597870.7).toFixed(2) + " AU";
  orbitalCharacteristics.planetEccentricity.innerHTML = planet.eccentricity;
  orbitalCharacteristics.planetInclination.innerHTML = planet.inclination + "°";
  orbitalCharacteristics.planetAxialTilt.innerHTML = planet.axialTilt + "°";
  orbitalCharacteristics.planetTemperature.innerHTML = planet.avgTemp + " K";
  orbitalCharacteristics.planetEscape.innerHTML = planet.escape + " m/s";
}

function displayEarthDetails() {
  let planet = planetsData.find(
    (p) => p.englishName.toLowerCase().trim() === "earth"
  );

  let planetDetailsPrev = {
    planetDistance: document.querySelector("#planet-distance"),
    planetMass: document.querySelector("#planet-mass"),
    planetDensity: document.querySelector("#planet-density"),
    planetRadius: document.querySelector("#planet-radius"),
    planetOrbitalPeriod: document.querySelector("#planet-orbital-period"),
    planetRotation: document.querySelector("#planet-rotation"),
    planetMoons: document.querySelector("#planet-moons"),
    planetGravity: document.querySelector("#planet-gravity"),
  };

  let planetDiscoveryInfo = {
    planetDiscoverer: document.querySelector("#planet-discoverer"),
    planetDiscoveryDate: document.querySelector("#planet-discovery-date"),
    planetBodyType: document.querySelector("#planet-body-type"),
    planetVolume: document.querySelector("#planet-volume"),
  };

  let orbitalCharacteristics = {
    planetPerihelion: document.querySelector("#planet-perihelion"),
    planetAphelion: document.querySelector("#planet-aphelion"),
    planetEccentricity: document.querySelector("#planet-eccentricity"),
    planetInclination: document.querySelector("#planet-inclination"),
    planetAxialTilt: document.querySelector("#planet-axial-tilt"),
    planetTemperature: document.querySelector("#planet-temp"),
    planetEscape: document.querySelector("#planet-escape"),
  };

  document
    .querySelector("#planet-detail-image")
    .setAttribute("src", planet.image ? planet.image : "");
  document.querySelector("#planet-detail-name").innerHTML = planet.englishName;
  document.querySelector("#planet-detail-description").innerHTML =
    planet.description;

  planetDetailsPrev.planetDistance.innerHTML =
    (planet.semimajorAxis / 149597870.7).toFixed(1) + "M KM";
  planetDetailsPrev.planetMass.innerHTML =
    planet.mass.massValue + " x 10^" + planet.mass.massExponent + " KG";
  planetDetailsPrev.planetDensity.innerHTML = planet.density;
  planetDetailsPrev.planetRadius.innerHTML = planet.equaRadius + " KM";
  planetDetailsPrev.planetOrbitalPeriod.innerHTML =
    planet.sideralOrbit + " DAYS";
  planetDetailsPrev.planetRotation.innerHTML =
    planet.sideralRotation + " HOURS";
  planetDetailsPrev.planetMoons.innerHTML = planet.moons
    ? planet.moons.length
    : "0";
  planetDetailsPrev.planetGravity.innerHTML = planet.gravity;
  planetDiscoveryInfo.planetBodyType.innerHTML = planet.bodyType;
  planetDiscoveryInfo.planetDiscoverer.innerHTML = planet.discoveredBy
    ? planet.discoveredBy
    : "Known since antiquity";
  planetDiscoveryInfo.planetDiscoveryDate.innerHTML = planet.discoveryDate
    ? planet.discoveryDate
    : "Ancient times";
  planetDiscoveryInfo.planetVolume.innerHTML =
    planet.vol.volValue + " x10^" + planet.vol.volExponent + " km³";

  let planetFacts = document.querySelector("#planet-facts");

  planetFacts.innerHTML = `
        <li class="flex items-start">
                    <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
                    <span class="text-slate-300"
                      >Mass: ${planet.mass.massValue} x 10^${planet.mass.massExponent} KG</span
                    >
                  </li>
                  <li class="flex items-start">
                    <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
                    <span class="text-slate-300"
                      >Surface gravity: ${planet.gravity}</span
                    >
                  </li>
                  <li class="flex items-start">
                    <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
                    <span class="text-slate-300"
                      >Density: ${planet.density}</span
                    >
                  </li>
                  <li class="flex items-start">
                    <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
                    <span class="text-slate-300"
                      >Axial tilt: ${planet.axialTilt}°</span
                    >
        </li>
    `;

  orbitalCharacteristics.planetPerihelion.innerHTML =
    (planet.perihelion / 149597870.7).toFixed(2) + " AU";
  orbitalCharacteristics.planetAphelion.innerHTML =
    (planet.aphelion / 149597870.7).toFixed(2) + " AU";
  orbitalCharacteristics.planetEccentricity.innerHTML = planet.eccentricity;
  orbitalCharacteristics.planetInclination.innerHTML = planet.inclination + "°";
  orbitalCharacteristics.planetAxialTilt.innerHTML = planet.axialTilt + "°";
  orbitalCharacteristics.planetTemperature.innerHTML = planet.avgTemp + " K";
  orbitalCharacteristics.planetEscape.innerHTML = planet.escape + " m/s";
}
