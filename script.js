// Starter Data if localStorage is empty
var defaultPets = [
    { id: "P1", name: "Bruno", species: "Dog", breed: "Labrador", weight: "24.0", notes: "No sugary treats" },
    { id: "P2", name: "Mochi", species: "Cat", breed: "Persian", weight: "4.2", notes: "Needs fresh water with every meal" }
];

var defaultMeals = [
    { id: "M1", petId: "P1", label: "Morning Breakfast", time: "08:00", foodType: "Dry Kibble", qty: "200", unit: "grams", fed: false },
    { id: "M2", petId: "P2", label: "Morning Wet Meal", time: "08:30", foodType: "Wet Food", qty: "85", unit: "grams", fed: false },
    { id: "M3", petId: "P1", label: "Evening Dinner", time: "19:30", foodType: "Home Cooked", qty: "250", unit: "grams", fed: false }
];

function getPets() {
    var saved = localStorage.getItem("wt_pets");
    if (!saved) {
        localStorage.setItem("wt_pets", JSON.stringify(defaultPets));
        return defaultPets;
    }
    return JSON.parse(saved);
}

function savePets(pets) {
    localStorage.setItem("wt_pets", JSON.stringify(pets));
}

function getMeals() {
    var saved = localStorage.getItem("wt_meals");
    if (!saved) {
        localStorage.setItem("wt_meals", JSON.stringify(defaultMeals));
        return defaultMeals;
    }
    return JSON.parse(saved);
}

function saveMeals(meals) {
    localStorage.setItem("wt_meals", JSON.stringify(meals));
}

function getPetNameById(petId) {
    var pets = getPets();
    for (var i = 0; i < pets.length; i++) {
        if (pets[i].id === petId) {
            return pets[i].name;
        }
    }
    return "Unknown Pet";
}

// FEATURE 1: Home Dashboard Summary
function initDashboard() {
    var statPets = document.getElementById("statPets");
    if (!statPets) return;

    var pets = getPets();
    var meals = getMeals();
    var fedCount = 0;

    for (var i = 0; i < meals.length; i++) {
        if (meals[i].fed) fedCount++;
    }

    statPets.textContent = pets.length + " Pets";
    document.getElementById("statMeals").textContent = meals.length + " Meals";
    document.getElementById("statFed").textContent = fedCount + " / " + meals.length + " Fed";
}

// FEATURE 2: Pet Profiles Management + Form Validation
function initPetPage() {
    var petForm = document.getElementById("petForm");
    if (!petForm) return;

    renderPetCards();

    petForm.addEventListener("submit", function (event) {
        event.preventDefault();

        var name = document.getElementById("petName").value.trim();
        var species = document.getElementById("petSpecies").value;
        var breed = document.getElementById("petBreed").value.trim() || "Mixed";
        var weight = document.getElementById("petWeight").value.trim();
        var notes = document.getElementById("petNotes").value.trim() || "None";

        // Clear previous errors
        document.getElementById("errPetName").textContent = "";
        document.getElementById("errPetSpecies").textContent = "";
        document.getElementById("errPetWeight").textContent = "";

        var isValid = true;
        if (name === "") {
            document.getElementById("errPetName").textContent = "Please enter your pet's name.";
            isValid = false;
        }
        if (species === "") {
            document.getElementById("errPetSpecies").textContent = "Please select a species.";
            isValid = false;
        }
        if (weight === "" || Number(weight) <= 0) {
            document.getElementById("errPetWeight").textContent = "Please enter a valid positive weight.";
            isValid = false;
        }

        if (!isValid) return;

        var pets = getPets();
        pets.push({
            id: "P" + Date.now(),
            name: name,
            species: species,
            breed: breed,
            weight: weight,
            notes: notes
        });
        savePets(pets);
        petForm.reset();
        renderPetCards();
    });
}

function renderPetCards() {
    var container = document.getElementById("petListContainer");
    if (!container) return;

    var pets = getPets();
    container.innerHTML = "";

    for (var i = 0; i < pets.length; i++) {
        var pet = pets[i];
        var card = document.createElement("div");
        card.className = "card";
        card.innerHTML =
            "<h3>" + pet.name + " (" + pet.species + ")</h3>" +
            "<p><strong>Breed:</strong> " + pet.breed + "</p>" +
            "<p><strong>Weight:</strong> " + pet.weight + " kg</p>" +
            "<p><strong>Notes:</strong> " + pet.notes + "</p><br>" +
            "<button class='btn-danger' onclick='deletePet(\"" + pet.id + "\")'>Remove Pet</button>";
        container.appendChild(card);
    }
}

function deletePet(petId) {
    var pets = getPets().filter(function (p) { return p.id !== petId; });
    var meals = getMeals().filter(function (m) { return m.petId !== petId; });
    savePets(pets);
    saveMeals(meals);
    renderPetCards();
}

// FEATURE 3: Feeding Schedule Form + Validation + Sorted Table
function initSchedulePage() {
    var mealForm = document.getElementById("mealForm");
    if (!mealForm) return;

    populatePetDropdown("mealPet", false);
    renderScheduleTable();

    mealForm.addEventListener("submit", function (event) {
        event.preventDefault();

        var petId = document.getElementById("mealPet").value;
        var label = document.getElementById("mealLabel").value.trim();
        var time = document.getElementById("mealTime").value;
        var foodType = document.getElementById("foodType").value;
        var qty = document.getElementById("foodQty").value.trim();
        var unit = document.getElementById("foodUnit").value;

        document.getElementById("errMealPet").textContent = "";
        document.getElementById("errMealLabel").textContent = "";
        document.getElementById("errMealTime").textContent = "";
        document.getElementById("errFoodQty").textContent = "";

        var isValid = true;
        if (!petId) {
            document.getElementById("errMealPet").textContent = "Please add and select a pet first.";
            isValid = false;
        }
        if (label === "") {
            document.getElementById("errMealLabel").textContent = "Please enter a meal name.";
            isValid = false;
        }
        if (time === "") {
            document.getElementById("errMealTime").textContent = "Please choose a feeding time.";
            isValid = false;
        }
        if (qty === "" || Number(qty) <= 0) {
            document.getElementById("errFoodQty").textContent = "Please enter a valid food quantity.";
            isValid = false;
        }

        if (!isValid) return;

        var meals = getMeals();
        meals.push({
            id: "M" + Date.now(),
            petId: petId,
            label: label,
            time: time,
            foodType: foodType,
            qty: qty,
            unit: unit,
            fed: false
        });
        saveMeals(meals);
        mealForm.reset();
        renderScheduleTable();
    });
}

function populatePetDropdown(selectId, includeAll) {
    var select = document.getElementById(selectId);
    if (!select) return;

    var pets = getPets();
    select.innerHTML = includeAll ? "<option value='ALL'>All Pets</option>" : "";

    for (var i = 0; i < pets.length; i++) {
        var opt = document.createElement("option");
        opt.value = pets[i].id;
        opt.textContent = pets[i].name + " (" + pets[i].species + ")";
        select.appendChild(opt);
    }
}

function renderScheduleTable() {
    var tbody = document.getElementById("scheduleTableBody");
    if (!tbody) return;

    var meals = getMeals().sort(function (a, b) {
        return a.time.localeCompare(b.time);
    });

    tbody.innerHTML = "";
    for (var i = 0; i < meals.length; i++) {
        var m = meals[i];
        var tr = document.createElement("tr");
        tr.innerHTML =
            "<td>" + m.time + "</td>" +
            "<td>" + getPetNameById(m.petId) + "</td>" +
            "<td>" + m.label + "</td>" +
            "<td>" + m.foodType + "</td>" +
            "<td>" + m.qty + " " + m.unit + "</td>" +
            "<td><button class='btn-danger' onclick='deleteMeal(\"" + m.id + "\")'>Delete</button></td>";
        tbody.appendChild(tr);
    }
}

function deleteMeal(mealId) {
    var meals = getMeals().filter(function (m) { return m.id !== mealId; });
    saveMeals(meals);
    renderScheduleTable();
}

// FEATURE 4: Daily Feeding Tracker + Filtering + Reset
function initTrackerPage() {
    var tbody = document.getElementById("trackerTableBody");
    if (!tbody) return;

    populatePetDropdown("filterPetSelect", true);
    renderTrackerTable();

    document.getElementById("filterPetSelect").addEventListener("change", renderTrackerTable);
    document.getElementById("resetDayBtn").addEventListener("click", function () {
        var meals = getMeals();
        for (var i = 0; i < meals.length; i++) {
            meals[i].fed = false;
        }
        saveMeals(meals);
        renderTrackerTable();
    });
}

function renderTrackerTable() {
    var tbody = document.getElementById("trackerTableBody");
    if (!tbody) return;

    var filterVal = document.getElementById("filterPetSelect").value;
    var meals = getMeals().sort(function (a, b) {
        return a.time.localeCompare(b.time);
    });

    var fedCount = 0;
    for (var j = 0; j < meals.length; j++) {
        if (meals[j].fed) fedCount++;
    }
    document.getElementById("trackerSummary").textContent =
        "Daily Progress: " + fedCount + " out of " + meals.length + " meals completed today.";

    tbody.innerHTML = "";
    for (var i = 0; i < meals.length; i++) {
        var m = meals[i];
        if (filterVal !== "ALL" && m.petId !== filterVal) continue;

        var tr = document.createElement("tr");
        if (m.fed) tr.className = "fed-row";

        tr.innerHTML =
            "<td>" + m.time + "</td>" +
            "<td>" + getPetNameById(m.petId) + "</td>" +
            "<td>" + m.label + " (" + m.foodType + ")</td>" +
            "<td>" + m.qty + " " + m.unit + "</td>" +
            "<td><strong>" + (m.fed ? "Fed" : "Pending") + "</strong></td>" +
            "<td><button class='btn-small' onclick='toggleFedStatus(\"" + m.id + "\")'>" +
            (m.fed ? "Undo" : "Mark Fed") + "</button></td>";
        tbody.appendChild(tr);
    }
}

function toggleFedStatus(mealId) {
    var meals = getMeals();
    for (var i = 0; i < meals.length; i++) {
        if (meals[i].id === mealId) {
            meals[i].fed = !meals[i].fed;
        }
    }
    saveMeals(meals);
    renderTrackerTable();
}

// FEATURE 5: Live XML Generation & DOMParser Well-Formed Validation
function initXmlPage() {
    var outputBox = document.getElementById("xmlOutputBox");
    if (!outputBox) return;

    function buildXmlString() {
        var pets = getPets();
        var meals = getMeals();
        var xml = '<?xml version="1.0" encoding="UTF-8"?>\n<petFeedingPlanner>\n  <pets>\n';

        for (var i = 0; i < pets.length; i++) {
            xml += '    <pet id="' + pets[i].id + '">\n';
            xml += '      <name>' + pets[i].name + '</name>\n';
            xml += '      <species>' + pets[i].species + '</species>\n';
            xml += '      <breed>' + pets[i].breed + '</breed>\n';
            xml += '      <weight unit="kg">' + pets[i].weight + '</weight>\n';
            xml += '    </pet>\n';
        }
        xml += '  </pets>\n  <schedule>\n';

        for (var j = 0; j < meals.length; j++) {
            xml += '    <meal id="' + meals[j].id + '" petId="' + meals[j].petId + '">\n';
            xml += '      <label>' + meals[j].label + '</label>\n';
            xml += '      <time>' + meals[j].time + '</time>\n';
            xml += '      <foodType>' + meals[j].foodType + '</foodType>\n';
            xml += '      <quantity unit="' + meals[j].unit + '">' + meals[j].qty + '</quantity>\n';
            xml += '      <fed>' + meals[j].fed + '</fed>\n';
            xml += '    </meal>\n';
        }
        xml += '  </schedule>\n</petFeedingPlanner>';
        return xml;
    }

    outputBox.textContent = buildXmlString();

    document.getElementById("refreshXmlBtn").addEventListener("click", function () {
        outputBox.textContent = buildXmlString();
        document.getElementById("xmlStatusMsg").textContent = "XML refreshed from latest schedule data.";
    });

    document.getElementById("validateXmlBtn").addEventListener("click", function () {
        var parser = new DOMParser();
        var xmlDoc = parser.parseFromString(outputBox.textContent, "application/xml");
        var parseError = xmlDoc.getElementsByTagName("parsererror");
        var statusMsg = document.getElementById("xmlStatusMsg");

        if (parseError.length > 0) {
            statusMsg.textContent = "Validation Failed: XML is not well-formed.";
        } else {
            statusMsg.textContent = "Success: XML document is well-formed and valid!";
        }
    });
}

// Initialize the active page on load
document.addEventListener("DOMContentLoaded", function () {
    initDashboard();
    initPetPage();
    initSchedulePage();
    initTrackerPage();
    initXmlPage();
});