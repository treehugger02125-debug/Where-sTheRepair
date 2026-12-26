
document.addEventListener("DOMContentLoaded", () => {
    const DATA_URL = "data/businesses.json";

    const form = document.getElementById("repairFinder");
    const categoryFilter = document.getElementById("categoryFilter");
    const brandFilter = document.getElementById("brandFilter");
    const modelFilter = document.getElementById("modelFilter");
    const repairTypeFilter = document.getElementById("repairTypeFilter");
    const cityFilter = document.getElementById("cityFilter");
    const zipFilter = document.getElementById("zipFilter");
    const businessSearch = document.getElementById("businessSearch");
    const resultsContainer = document.getElementById("businessResults");
    const resultCount = document.getElementById("resultCount");

    let businesses = [];
// REPAIRWHERE INTERACTIVE MAP

const mapContainer = document.getElementById("repairMap");
const mapViewButton = document.getElementById("mapViewButton");
const listViewButton = document.getElementById("listViewButton");

let repairMap = null;
let mapMarkers = null;

function initializeRepairMap() {
    if (repairMap || !mapContainer || typeof L === "undefined") {
        return;
    }

    repairMap = L.map("repairMap").setView(
        [42.3601, -71.0589],
        10
    );

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
    }).addTo(repairMap);

    mapMarkers = L.featureGroup().addTo(repairMap);
}

function updateRepairMap(list) {
    initializeRepairMap();

    if (!repairMap || !mapMarkers) return;

    mapMarkers.clearLayers();

    const locatedBusinesses = list.filter(business => {
        const latitude = Number(business.latitude);
        const longitude = Number(business.longitude);

        return (
            Number.isFinite(latitude) &&
            Number.isFinite(longitude) &&
            business.latitude !== "" &&
            business.longitude !== ""
        );
    });

    locatedBusinesses.forEach(business => {
        const marker = L.marker([
            Number(business.latitude),
            Number(business.longitude)
        ]);

        const popup = document.createElement("div");
popup.className = "map-popup";

const name = document.createElement("strong");
name.textContent = business.business_name;

const address = document.createElement("p");
address.textContent = [
    business.street_address,
    business.city,
    business.state,
    business.zip_code
].filter(Boolean).join(", ");

const detailsLink = document.createElement("a");
detailsLink.textContent = "View Business Details →";
detailsLink.href = `business.html?id=${encodeURIComponent(business.business_id)}`;
detailsLink.className = "business-link";

popup.append(name, address, detailsLink);

marker.bindPopup(popup);
mapMarkers.addLayer(marker);
    });

    if (locatedBusinesses.length > 0) {
        const bounds = mapMarkers.getBounds();

        if (bounds.isValid()) {
            repairMap.fitBounds(bounds, { padding: [35, 35] });
        }
    }
}

function showMapView() {
    mapContainer.hidden = false;
    resultsContainer.hidden = true;

    mapViewButton.classList.add("primary-button");
    mapViewButton.classList.remove("secondary-button");

    listViewButton.classList.add("secondary-button");
    listViewButton.classList.remove("primary-button");

    mapViewButton.setAttribute("aria-pressed", "true");
    listViewButton.setAttribute("aria-pressed", "false");

    initializeRepairMap();

    if (repairMap) {
        setTimeout(() => repairMap.invalidateSize(), 100);
    }
}

function showListView() {
    mapContainer.hidden = true;
    resultsContainer.hidden = false;

    listViewButton.classList.add("primary-button");
    listViewButton.classList.remove("secondary-button");

    mapViewButton.classList.add("secondary-button");
    mapViewButton.classList.remove("primary-button");

    listViewButton.setAttribute("aria-pressed", "true");
    mapViewButton.setAttribute("aria-pressed", "false");
}

mapViewButton.addEventListener("click", showMapView);
listViewButton.addEventListener("click", showListView);
    const clean = value => String(value ?? "").trim();

    const normalize = value =>
        clean(value)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, " ")
            .trim();

    const asArray = value =>
        Array.isArray(value) ? value : [];

    const manufacturerOptions = {
        Phones: [
            "Apple", "Samsung", "Google Pixel", "Motorola",
            "OnePlus", "LG", "Xiaomi", "Nokia", "HTC"
        ],
        Tablets: [
            "Apple", "Samsung", "Lenovo", "Amazon", "Microsoft"
        ],
        Computers: [
            "Apple", "Dell", "HP", "Lenovo", "ASUS",
            "Acer", "Microsoft"
        ],
        Laptops: [
            "Apple", "Dell", "HP", "Lenovo", "ASUS",
            "Acer", "Microsoft", "Toshiba"
        ],
        Consoles: [
            "Sony PlayStation", "Microsoft Xbox", "Nintendo", "Valve"
        ],
        "Computer parts": [
            "Dell", "HP", "Lenovo", "ASUS", "Acer",
            "Intel", "AMD", "NVIDIA"
        ]
    };

    const brandAliases = {
        "google": ["google", "google pixel"],
        "google pixel": ["google", "google pixel"],
        "sony playstation": ["sony", "sony playstation", "playstation"],
        "microsoft xbox": ["microsoft", "microsoft xbox", "xbox"],
        "asus": ["asus"],
        "apple": ["apple"],
        "samsung": ["samsung"]
    };

    function brandMatches(selectedBrand, listedBrands) {
        const selected = normalize(selectedBrand);

        const aliases = brandAliases[selected] || [selected];

        return listedBrands.some(listed => {
            const normalizedListed = normalize(listed);

            return aliases.some(alias =>
                normalizedListed === alias ||
                normalizedListed.includes(alias) ||
                alias.includes(normalizedListed)
            );
        });
    }

    function uniqueSorted(values) {
        const unique = new Map();

        values
            .map(clean)
            .filter(Boolean)
            .forEach(value => {
                const key = normalize(value);

                if (!unique.has(key)) {
                    unique.set(key, value);
                }
            });

        return [...unique.values()].sort((a, b) =>
            a.localeCompare(b)
        );
    }

    function addOptions(select, values, placeholder) {
        select.replaceChildren();

        const first = document.createElement("option");
        first.value = "";
        first.textContent = placeholder;
        select.appendChild(first);

        uniqueSorted(values).forEach(value => {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = value;
            select.appendChild(option);
        });
    }

    function businessSupportsCategory(business, category) {
        if (!category) return true;

        const categories = asArray(business.repair_categories)
            .map(normalize);

        const services = asArray(business.repair_specialities)
            .map(normalize);

        const categoryRules = {
            Phones: {
                categories: ["phones"],
                services: ["phone", "smartphone", "iphone"]
            },
            Tablets: {
                categories: ["tablets"],
                services: ["tablet", "ipad"]
            },
            Computers: {
                categories: ["computers"],
                services: ["computer", "desktop", "motherboard"]
            },
            Laptops: {
                categories: ["laptops"],
                services: ["laptop", "macbook"]
            },
            Consoles: {
                categories: ["consoles"],
                services: ["console", "playstation", "xbox", "nintendo"]
            },
            "Computer parts": {
                categories: ["computer parts"],
                services: ["computer part", "hardware", "upgrade"]
            }
        };

        const rule = categoryRules[category];

        if (!rule) return true;

        return (
            rule.categories.some(item => categories.includes(item)) ||
            rule.services.some(term =>
                services.some(service => service.includes(term))
            )
        );
    }

   function populateManufacturers() {
    const category = categoryFilter.value;

    // Find manufacturer options for the selected category
    const matchingCategory = Object.keys(manufacturerOptions).find(
        key => normalize(key) === normalize(category)
    );

    const options = matchingCategory
        ? manufacturerOptions[matchingCategory]
        : [];

    // Rebuild the manufacturer dropdown
    brandFilter.innerHTML = "";

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = category
        ? "All manufacturers"
        : "Select a device category first";

    brandFilter.appendChild(defaultOption);

    options.forEach(manufacturer => {
        const option = document.createElement("option");
        option.value = manufacturer;
        option.textContent = manufacturer;
        brandFilter.appendChild(option);
    });

    // Explicitly enable the dropdown
    brandFilter.disabled = false;
    brandFilter.removeAttribute("disabled");
    brandFilter.style.pointerEvents = "auto";
}

    function populateLocations() {
        addOptions(
            cityFilter,
            businesses.map(business => business.city),
            "All locations"
        );
    }

    function serviceFamily(value) {
        const text = normalize(value);

        const families = [
            ["screen", "display"],
            ["battery"],
            ["charging", "charge port"],
            ["water damage", "liquid damage"],
            ["data recovery", "data retrieval"],
            ["console", "playstation", "xbox", "nintendo"],
            ["laptop", "macbook"],
            ["computer", "desktop", "pc"],
            ["tablet", "ipad"],
            ["phone", "smartphone", "iphone"],
            ["hdmi"],
            ["motherboard", "microsoldering"],
            ["keyboard"],
            ["camera"],
            ["software", "virus", "malware"]
        ];

        return families.find(family =>
            family.some(term => text.includes(term))
        ) || [text];
    }

    function servicesMatch(selectedService, listedServices) {
        const selected = normalize(selectedService);

        return listedServices.some(service => {
            const listed = normalize(service);

            if (listed === selected) return true;

            const selectedFamily = serviceFamily(selected);
            const listedFamily = serviceFamily(listed);

            return selectedFamily.some(term =>
                listedFamily.includes(term)
            );
        });
    }

    function populateRepairTypes() {
        const category = categoryFilter.value;
        const previousValue = repairTypeFilter.value;

        const relevantBusinesses = businesses.filter(business =>
            businessSupportsCategory(business, category)
        );

        const services = relevantBusinesses.flatMap(business =>
            asArray(business.repair_specialities)
        );

        addOptions(
            repairTypeFilter,
            services,
            "All repair services"
        );

        const stillAvailable = [...repairTypeFilter.options].some(option =>
            normalize(option.value) === normalize(previousValue)
        );

        if (stillAvailable && previousValue) {
            repairTypeFilter.value = previousValue;
        }
    }

    function createElement(tag, className, text) {
        const element = document.createElement(tag);

        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;

        return element;
    }

    function addDetail(card, label, value) {
        const safeValue = clean(value);
        if (!safeValue) return;

        const paragraph = createElement("p", "business-detail");
        const strong = createElement("strong", "", `${label}: `);

        paragraph.append(strong, document.createTextNode(safeValue));
        card.appendChild(paragraph);
    }

    function addLink(card, label, href) {
        if (!clean(href)) return;

        try {
            const parsed = new URL(href);

            if (!["https:", "http:"].includes(parsed.protocol)) return;

            const link = createElement("a", "business-link", label);
            link.href = parsed.href;
            link.target = "_blank";
            link.rel = "noopener noreferrer";

            card.appendChild(link);
        } catch {
            // Ignore invalid website addresses.
        }
    }

    function getBrandStatus(business, selectedBrand) {
        if (!selectedBrand) return "";

        const brands = asArray(business.brands_serviced);

        if (brands.length === 0) {
            return "Brand coverage not documented";
        }

        if (brandMatches(selectedBrand, brands)) {
            return "Manufacturer listed";
        }

        return "Manufacturer not listed — confirm with shop";
    }

    function scoreBusiness(business) {
        let score = 0;

        const category = categoryFilter.value;
        const repair = repairTypeFilter.value;
        const brand = brandFilter.value;

        const categories = asArray(business.repair_categories);
        const services = asArray(business.repair_specialities);
        const brands = asArray(business.brands_serviced);

        if (category && businessSupportsCategory(business, category)) {
            score += 30;
        }

        if (repair && servicesMatch(repair, services)) {
            score += 35;
        }

        if (brand) {
            if (brands.length === 0) {
                score += 5;
            } else if (brandMatches(brand, brands)) {
                score += 25;
            } else {
                score -= 10;
            }
        }

        if (clean(business.verification_status).toLowerCase() === "verified") {
            score += 10;
        }

        if (clean(business.website)) {
            score += 2;
        }

        return score;
    }

    function matchesFilters(business) {
        const category = categoryFilter.value;
        const repair = repairTypeFilter.value;
        const city = normalize(cityFilter.value);
        const zip = clean(zipFilter.value);

        if (!businessSupportsCategory(business, category)) {
            return false;
        }

        if (
            repair &&
            !servicesMatch(repair, asArray(business.repair_specialities))
        ) {
            return false;
        }

        if (city && normalize(business.city) !== city) {
            return false;
        }

        if (zip && clean(business.zip_code) !== zip) {
            return false;
        }

        const searchText = [
            business.business_name,
            business.city,
            business.state,
            business.zip_code,
            business.street_address,
            business.phone,
            business.email,
            business.pricing_information,
            business.warranty_information,
            ...asArray(business.repair_categories),
            ...asArray(business.repair_specialities),
            ...asArray(business.brands_serviced)
        ].map(normalize).join(" ");

        const words = normalize(businessSearch.value)
            .split(/\s+/)
            .filter(Boolean);

        return words.every(word => searchText.includes(word));
    }

    function displayBusinesses(list) {
        resultsContainer.replaceChildren();

        resultCount.textContent =
            `${list.length} matching ${list.length === 1 ? "business" : "businesses"}`;

        if (list.length === 0) {
            resultsContainer.appendChild(
                createElement(
                    "p",
                    "no-results",
                    "No businesses match these filters. Try broadening your location or repair selection."
                )
            );
            return;
        }

        const selectedBrand = brandFilter.value;
        const selectedModel = clean(modelFilter.value);

        list.forEach(business => {
            const card = createElement("article", "business-card");

            card.appendChild(
                createElement("h3", "business-name", business.business_name)
            );
            const detailsLink = createElement(
    "a",
    "business-link",
    "View Business Details →"
);

detailsLink.href =
    `business.html?id=${encodeURIComponent(business.business_id)}`;

card.appendChild(detailsLink);

            const status = getBrandStatus(business, selectedBrand);

            if (status) {
                addDetail(card, "Manufacturer match", status);
            }

            if (selectedModel) {
                addDetail(
                    card,
                    "Model compatibility",
                    "Not independently documented — contact the shop to confirm"
                );
            }

            const addressParts = [
                business.street_address,
                business.city,
                business.state,
                business.zip_code
            ].map(clean).filter(Boolean);

            addDetail(card, "Location", addressParts.join(", "));
            addDetail(card, "Phone", business.phone);
            addDetail(card, "Email", business.email);

            const categories = asArray(business.repair_categories);
            if (categories.length) {
                addDetail(card, "Categories", categories.join(", "));
            }

            const services = asArray(business.repair_specialities);
            if (services.length) {
                addDetail(card, "Repair services listed", services.join(", "));
            }

            const brands = asArray(business.brands_serviced);
            if (brands.length) {
                addDetail(card, "Listed brands", brands.join(", "));
            }

            addDetail(card, "Pricing", business.pricing_information);
            addDetail(card, "Warranty", business.warranty_information);

            const verification = clean(business.verification_status) || "Not stated";
            addDetail(card, "Listing status", verification);

            if (business.website) {
                addLink(card, "Visit business website", business.website);
            }

            if (business.phone) {
                const phoneNumber = clean(business.phone).replace(/[^0-9+]/g, "");

                if (phoneNumber) {
                    const link = createElement(
                        "a",
                        "business-link",
                        "Call this business"
                    );

                    link.href = `tel:${phoneNumber}`;
                    card.appendChild(link);
                }
            }

            resultsContainer.appendChild(card);
        });
    }

    function runSearch() {
    const matches = businesses
        .filter(matchesFilters)
        .sort((a, b) => scoreBusiness(b) - scoreBusiness(a));

    displayBusinesses(matches);
    updateRepairMap(matches);
}
    categoryFilter.addEventListener("change", () => {
        populateManufacturers();
        populateRepairTypes();
        runSearch();
    });

    brandFilter.addEventListener("change", runSearch);
    modelFilter.addEventListener("input", runSearch);
    repairTypeFilter.addEventListener("change", runSearch);
    cityFilter.addEventListener("change", runSearch);
    zipFilter.addEventListener("input", runSearch);
    businessSearch.addEventListener("input", runSearch);

    form.addEventListener("submit", event => {
        event.preventDefault();
        runSearch();
    });

    form.addEventListener("reset", () => {
        setTimeout(() => {
            populateManufacturers();
            populateRepairTypes();
            runSearch();
        }, 0);
    });

    async function loadBusinesses() {
        try {
            const response = await fetch(DATA_URL);

            if (!response.ok) {
                throw new Error(`Database request failed: ${response.status}`);
            }

            const data = await response.json();

            if (!Array.isArray(data)) {
                throw new Error("Business database must contain a JSON array.");
            }

            businesses = data.filter(business =>
                business && clean(business.business_name)
            );

            populateLocations();
            populateManufacturers();
            populateRepairTypes();
            runSearch();

        } catch (error) {
            console.error("RepairWhere database error:", error);

            resultsContainer.replaceChildren(
                createElement(
                    "p",
                    "no-results",
                    "Unable to load repair businesses. Please try again later."
                )
            );

            resultCount.textContent = "Business listings unavailable";
        }
    }

    showMapView();
loadBusinesses();
});
