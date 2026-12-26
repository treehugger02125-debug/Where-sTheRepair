
const DATA_URL = "data/businesses.json";

async function loadBusinessDetails() {
    const detailsContainer = document.getElementById("businessDetails");

    const params = new URLSearchParams(window.location.search);
    const businessId = params.get("id");

    if (!businessId) {
        detailsContainer.textContent = "No business was specified.";
        return;
    }

    try {
        const response = await fetch(DATA_URL);

        if (!response.ok) {
            throw new Error("Unable to load business data.");
        }

        const businesses = await response.json();

        const business = businesses.find(
            item => item.business_id === businessId
        );

        if (!business) {
            detailsContainer.textContent = "Business not found.";
            return;
        }

        displayBusinessDetails(business);

    } catch (error) {
        console.error(error);
        detailsContainer.textContent =
            "Unable to load business information. Please try again later.";
    }
}

function displayBusinessDetails(business) {
    const container = document.getElementById("businessDetails");

    container.innerHTML = "";

    const heading = document.createElement("h1");
    heading.textContent = business.business_name;

    const address = document.createElement("p");
    address.textContent = [
        business.street_address,
        business.city,
        business.state,
        business.zip_code
    ].filter(Boolean).join(", ");

    container.append(heading, address);

    addDetailSection(container, "Repair Categories", business.repair_categories);
    addDetailSection(container, "Brands Serviced", business.brands_serviced);
    addDetailSection(container, "Repair Specialties", business.repair_specialities);

    addTextSection(container, "Pricing Information", business.pricing_information);
    addTextSection(container, "Warranty Information", business.warranty_information);

    addTextSection(container, "Verification Status", business.verification_status);
    addTextSection(container, "Last Reviewed", business.last_reviewed);

    if (business.phone) {
        const phone = document.createElement("p");
        phone.textContent = "Phone: " + business.phone;
        container.appendChild(phone);

        const phoneLink = document.createElement("a");
        phoneLink.href = "tel:" + business.phone;
        phoneLink.textContent = "Call Business";
        phoneLink.className = "business-link";
        container.appendChild(phoneLink);
    }

    if (business.email) {
        const email = document.createElement("p");
        email.textContent = "Email: " + business.email;
        container.appendChild(email);
    }

    if (business.website) {
        const website = document.createElement("a");
        website.href = business.website;
        website.textContent = "Visit Business Website";
        website.target = "_blank";
        website.rel = "noopener noreferrer";
        website.className = "business-link";
        container.appendChild(website);
    }

    const mapsLink = document.createElement("a");

    if (
        Number.isFinite(Number(business.latitude)) &&
        Number.isFinite(Number(business.longitude)) &&
        business.latitude !== "" &&
        business.longitude !== ""
    ) {
        mapsLink.href =
            `https://www.google.com/maps/search/?api=1&query=${business.latitude},${business.longitude}`;
    } else {
        const fullAddress = [
            business.street_address,
            business.city,
            business.state,
            business.zip_code
        ].filter(Boolean).join(", ");

        mapsLink.href =
            "https://www.google.com/maps/search/?api=1&query=" +
            encodeURIComponent(fullAddress);
    }

    mapsLink.textContent = "Get Directions";
    mapsLink.target = "_blank";
    mapsLink.rel = "noopener noreferrer";
    mapsLink.className = "business-link";

    container.appendChild(mapsLink);
}

function addDetailSection(container, title, items) {
    if (!Array.isArray(items) || items.length === 0) return;

    const section = document.createElement("section");
    const heading = document.createElement("h2");
    heading.textContent = title;

    const list = document.createElement("ul");

    items.forEach(item => {
        const listItem = document.createElement("li");
        listItem.textContent = item;
        list.appendChild(listItem);
    });

    section.append(heading, list);
    container.appendChild(section);
}

function addTextSection(container, title, value) {
    if (!value) return;

    const section = document.createElement("section");
    const heading = document.createElement("h2");
    heading.textContent = title;

    const paragraph = document.createElement("p");
    paragraph.textContent = value;

    section.append(heading, paragraph);
    container.appendChild(section);
}

loadBusinessDetails();
