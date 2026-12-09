
document.addEventListener("DOMContentLoaded", () => {
    const DATA_URL = "data/businesses.json";

    const form = document.getElementById("repairFinder");
    const categoryFilter = document.getElementById("categoryFilter");
    const repairTypeFilter = document.getElementById("repairTypeFilter");
    const cityFilter = document.getElementById("cityFilter");
    const zipFilter = document.getElementById("zipFilter");
    const brandFilter = document.getElementById("brandFilter");
    const businessSearch = document.getElementById("businessSearch");
    const resetButton = document.getElementById("resetFilters");
    const resultsContainer = document.getElementById("businessResults");
    const resultCount = document.getElementById("resultCount");

    let businesses = [];

    const clean = value => String(value ?? "").trim();

    const normalize = value =>
        clean(value).toLocaleLowerCase();

    const asArray = value =>
        Array.isArray(value) ? value : [];

    function uniqueSorted(values) {
        const unique = new Map();

        values
            .map(clean)
            .filter(Boolean)
            .forEach(value => {
                const key = normalize(value);
                if (!unique.has(key)) unique.set(key, value);
            });

        return [...unique.values()].sort((a, b) =>
            a.localeCompare(b)
        );
    }

    function addOptions(select, values, placeholder) {
        select.replaceChildren();

        const firstOption = document.createElement("option");
        firstOption.value = "";
        firstOption.textContent = placeholder;
        select.appendChild(firstOption);

        uniqueSorted(values).forEach(value => {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = value;
            select.appendChild(option);
        });
    }

    function populateLocationAndBrandFilters() {
        addOptions(
            cityFilter,
            businesses.map(business => business.city),
            "All locations"
        );

        addOptions(
            brandFilter,
            businesses.flatMap(business =>
                asArray(business.brands_serviced)
            ),
            "All brands"
        );
    }

    function populateRepairTypes() {
        const selectedCategory = categoryFilter.value;

        const relevantBusinesses = selectedCategory
            ? businesses.filter(business =>
                asArray(business.repair_categories).some(
                    category =>
                        normalize(category) === normalize(selectedCategory)
                )
            )
            : businesses;

        const services = relevantBusinesses.flatMap(business =>
            asArray(business.repair_specialities)
        );

        const previousValue = repairTypeFilter.value;

        addOptions(
            repairTypeFilter,
            services,
            "All repair services"
        );

        const stillAvailable = [...repairTypeFilter.options].some(
            option => normalize(option.value) === normalize(previousValue)
        );

        if (stillAvailable && previousValue) {
            repairTypeFilter.value = previousValue;
        }
    }

    function matchesFilters(business) {
        const selectedCategory = normalize(categoryFilter.value);
        const selectedRepair = normalize(repairTypeFilter.value);
        const selectedCity = normalize(cityFilter.value);
        const selectedZip = clean(zipFilter.value);
        const selectedBrand = normalize(brandFilter.value);

        const categories = asArray(business.repair_categories);
        const services = asArray(business.repair_specialities);
        const brands = asArray(business.brands_serviced);

        const matchesCategory =
            !selectedCategory ||
            categories.some(item =>
                normalize(item) === selectedCategory
            );

        const matchesRepair =
            !selectedRepair ||
            services.some(item =>
                normalize(item) === selectedRepair
            );

        const matchesCity =
            !selectedCity ||
            normalize(business.city) === selectedCity;

        const businessZip = clean(business.zip_code);
        const matchesZip =
            !selectedZip ||
            businessZip === selectedZip;

        const matchesBrand =
            !selectedBrand ||
            brands.some(item =>
                normalize(item) === selectedBrand
            );

        // Search across multiple business fields.
        // Every search word must appear somewhere in the record.
        const searchText = [
            business.business_name,
            business.city,
            business.state,
            business.zip_code,
            business.street_address,
            business.phone,
            business.email,
            ...categories,
            ...services,
            ...brands
        ].map(normalize).join(" ");

        const searchWords = normalize(businessSearch.value)
            .split(/\s+/)
            .filter(Boolean);

        const matchesKeywords = searchWords.every(word =>
            searchText.includes(word)
        );

        return (
            matchesCategory &&
            matchesRepair &&
            matchesCity &&
            matchesZip &&
            matchesBrand &&
            matchesKeywords
        );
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

        const link = createElement("a", "business-link", label);
        link.href = href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        card.appendChild(link);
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
                    "No businesses match all your selected filters. Try removing a filter or broadening your search."
                )
            );
            return;
        }

        list.forEach(business => {
            const card = createElement("article", "business-card");

            card.appendChild(
                createElement("h3", "business-name", business.business_name)
            );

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
                addDetail(card, "Brands", brands.join(", "));
            }

            addDetail(card, "Pricing", business.pricing_information);
            addDetail(card, "Warranty", business.warranty_information);
            addDetail(card, "Listing status", business.verification_status);

            if (business.website) {
                const website = clean(business.website);

                try {
                    const parsedUrl = new URL(website);

                    if (["https:", "http:"].includes(parsedUrl.protocol)) {
                        addLink(card, "Visit business website", parsedUrl.href);
                    }
                } catch {
                    // Don't display an invalid website link.
                }
            }

            if (business.phone) {
                const phoneNumber = clean(business.phone).replace(
                    /[^0-9+]/g, ""
                );

                if (phoneNumber) {
                    const phoneLink = createElement(
                        "a",
                        "business-link",
                        "Call this business"
                    );
                    phoneLink.href = `tel:${phoneNumber}`;
                    card.appendChild(phoneLink);
                }
            }

            resultsContainer.appendChild(card);
        });
    }

    function runSearch() {
        const matches = businesses.filter(matchesFilters);
        displayBusinesses(matches);
    }

    categoryFilter.addEventListener("change", () => {
        populateRepairTypes();
        runSearch();
    });

    repairTypeFilter.addEventListener("change", runSearch);
    cityFilter.addEventListener("change", runSearch);
    zipFilter.addEventListener("input", runSearch);
    brandFilter.addEventListener("change", runSearch);
    businessSearch.addEventListener("input", runSearch);

    form.addEventListener("submit", event => {
        event.preventDefault();
        runSearch();
    });

    resetButton.addEventListener("click", () => {
        setTimeout(() => {
            populateRepairTypes();
            runSearch();
        }, 0);
    });

    async function loadBusinesses() {
        try {
            const response = await fetch(DATA_URL);

            if (!response.ok) {
                throw new Error(
                    `Business database request failed: ${response.status}`
                );
            }

            const data = await response.json();

            if (!Array.isArray(data)) {
                throw new Error("Business database must contain a JSON array.");
            }

            businesses = data.filter(business =>
                business &&
                clean(business.business_name)
            );

            populateLocationAndBrandFilters();
            populateRepairTypes();
            displayBusinesses(businesses);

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

    loadBusinesses();
});
