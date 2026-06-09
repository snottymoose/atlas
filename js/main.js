const gallery = document.getElementById("gallery");
const search = document.getElementById("search");

const wildBtn = document.getElementById("wildBtn");
const cultBtn = document.getElementById("cultBtn");

const counter = document.getElementById("counter");

const modal = document.getElementById("modal");
const modalImage = document.getElementById("modalImage");
const modalTitle = document.getElementById("modalTitle");
const closeModal = document.getElementById("closeModal");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

let showWild = true;
let showCult = true;

let currentPlant = null;
let currentPhoto = 0;
let currentList = [];

/* ---------------- OBSERVER (ОДИН РАЗ) ---------------- */

const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
        if (entry.isIntersecting) {
            entry.target.classList.add("show");
            observer.unobserve(entry.target);
        }
    }
}, { threshold: 0.15 });

/* ---------------- FILTER ---------------- */

function getFilteredPlants() {
    const query = search.value.toLowerCase().trim();

    return plants
        .filter(p =>
            (showWild && p.type === "wild") ||
            (showCult && p.type === "cultivated")
        )
        .filter(p =>
            !query || p.name.toLowerCase().includes(query)
        );
}

/* ---------------- RENDER + FLIP ---------------- */

function renderPlants(list) {
    const oldCards = [...document.querySelectorAll(".card")];

    const firstPos = new Map(
        oldCards.map(card => [
            card.dataset.name,
            card.getBoundingClientRect()
        ])
    );

    currentList = list;

    const html = list.map((plant, index) => `
        <div class="card reveal"
             data-index="${index}"
             data-name="${plant.name}">
            <div class="card-image">
                <img src="${plant.images[0]}" alt="${plant.name}">
                <div class="card-title"
                     style="background-image:url('${plant.images[0]}')">
                    <span>${plant.name}</span>
                </div>
            </div>
        </div>
    `).join("");

    gallery.innerHTML = html;

    const newCards = [...gallery.querySelectorAll(".card")];

    requestAnimationFrame(() => {
        newCards.forEach(card => {
            const first = firstPos.get(card.dataset.name);
            if (!first) return;

            const last = card.getBoundingClientRect();

            const dx = first.left - last.left;
            const dy = first.top - last.top;

            if (dx || dy) {
                card.style.transform = `translate(${dx}px, ${dy}px)`;
                card.style.transition = "none";

                requestAnimationFrame(() => {
                    card.style.transition = "transform .35s ease";
                    card.style.transform = "";
                });
            }
        });
    });

    newCards.forEach(card => {
        const plant = currentList[card.dataset.index];
        card.addEventListener("click", () => openPlant(plant));

        observer.observe(card);
    });

    if (counter) {
        counter.textContent = `Найдено растений: ${list.length}`;
    }

    const isFiltering =
        search.value.trim() || !showWild || !showCult;

    if (!isFiltering) {
        newCards.forEach(c => observer.observe(c));
    } else {
        newCards.forEach(c => c.classList.add("show"));
    }
}

/* ---------------- SEARCH + FILTERS ---------------- */

search.addEventListener("input", () => {
    renderPlants(getFilteredPlants());
});

wildBtn.addEventListener("click", () => {
    showWild = !showWild;
    wildBtn.classList.toggle("active", showWild);
    renderPlants(getFilteredPlants());
});

cultBtn.addEventListener("click", () => {
    showCult = !showCult;
    cultBtn.classList.toggle("active", showCult);
    renderPlants(getFilteredPlants());
});

/* ---------------- MODAL ---------------- */

function openPlant(plant) {
    currentPlant = plant;
    currentPhoto = 0;

    updateModal();

    const multi = plant.images.length > 1;

    prevBtn.style.display = multi ? "block" : "none";
    nextBtn.style.display = multi ? "block" : "none";

    modal.classList.add("active");
}

function updateModal() {
    modalImage.src = currentPlant.images[currentPhoto];

    modalTitle.textContent =
        currentPlant.images.length === 1
            ? currentPlant.name
            : `${currentPlant.name} (${currentPhoto + 1}/${currentPlant.images.length})`;
}

nextBtn.addEventListener("click", () => {
    currentPhoto = (currentPhoto + 1) % currentPlant.images.length;
    updateModal();
});

prevBtn.addEventListener("click", () => {
    currentPhoto =
        (currentPhoto - 1 + currentPlant.images.length) %
        currentPlant.images.length;
    updateModal();
});

closeModal.addEventListener("click", () => modal.classList.remove("active"));

modal.addEventListener("click", e => {
    if (e.target === modal) modal.classList.remove("active");
});

/* ---------------- INIT ---------------- */

renderPlants(plants);