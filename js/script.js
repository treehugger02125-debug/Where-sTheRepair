document.addEventListener("DOMContentLoaded", function () {
    const searchInput = document.getElementById("searchInput");
    const categoryFilter = document.getElementById("categoryFilter");
    const searchButton = document.getElementById("searchButton");
    const resultsContainer = document.getElementById("businessResults");

    let businesses = [];

    fetch("data/businesses.json")
        .then(response => {
            if (!response.ok) {
                throw new Error("Could not load business database.");
            }
            return response.json();
        })
        .then(data => {
            businesses = data;
            displayBusinesses(businesses);
        })
        .catch(error => {
            resultsContainer.textContent =
                "Unable to load repair businesses. Please try again later.";
            console.error(error);
        });

    function displayBusinesses(list) {
        resultsContainer.replaceChildren();

        if (list.length === 0) {
            resultsContainer.textContent =
                "No matching repair businesses found.";
            return;
        }

        list.forEach(business => {
            const card = document.createElement("div");
            card.className = "business-card";

            const name = document.createElement("h3");
            name.textContent = business.business_name;

            const address = document.createElement("p");
            address.textContent =
                business.street_address + ", " +
                business.city + ", " +
                business.state + " " +
                business.zip_code;

            const phone = document.createElement("p");
            phone.textContent = "Phone: " + business.phone;

            const categories = document.createElement("p");
            categories.textContent =
                "Services: " + business.repair_categories.join(", ");

            card.append(name, address, phone, categories);

            if (business.website) {
                const website = document.createElement("a");
                website.href = business.website;
                website.textContent = "Visit Website";
                website.target = "_blank";
                website.rel = "noopener noreferrer";
                card.appendChild(website);
            }

            resultsContainer.appendChild(card);
        });
    }

    function searchBusinesses() {
        const searchTerm = searchInput.value.toLowerCase().trim();
        const selectedCategory = categoryFilter.value;

        const filteredBusinesses = businesses.filter(business => {
            const matchesSearch =
    business.business_name.toLowerCase().includes(searchTerm) ||
    business.city.toLowerCase().includes(searchTerm) ||
    String(business.zip_code || "").includes(searchTerm);
            
            const matchesCategory =
                selectedCategory === "" ||
                business.repair_categories.includes(selectedCategory);

            return matchesSearch && matchesCategory;
        });

        displayBusinesses(filteredBusinesses);
    }

    searchButton.addEventListener("click", searchBusinesses);
    searchInput.addEventListener("input", searchBusinesses);
    categoryFilter.addEventListener("change", searchBusinesses);
});
