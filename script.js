// FORM ELEMENTS

const titleInput = document.getElementById("requestTitle");
const descriptionInput = document.getElementById("description");
const descriptionCount = document.getElementById("descriptionCount");
const categoryInput = document.getElementById("category");
const assetInput = document.getElementById("assetTag");
const targetDateInput = document.getElementById("targetDate");
const priorityInput = document.getElementById("priorityInput");
const hardwareSection = document.getElementById("hardwareSection");

const titleError = document.getElementById("titleError");
const descriptionError = document.getElementById("descriptionError");
const categoryError = document.getElementById("categoryError");

const form = document.querySelector(".form-layout form");

const tableBody = document.getElementById("recentRequestsBody");
let requestNumber = 1040;


// LIVE PREVIEW ELEMENTS

const previewTitle = document.getElementById("previewTitle");
const previewCategory = document.getElementById("previewCategory");
const previewAsset = document.getElementById("previewAsset");
const previewPriority = document.getElementById("previewPriority");
const previewDate = document.getElementById("previewDate");
const previewDescription = document.getElementById("previewDescription");


// UPDATE LIVE PREVIEW

function updatePreview() {

    // TITLE
    previewTitle.textContent =
        titleInput.value.trim() || "Untitled request";


    // CATEGORY
    previewCategory.textContent =
        categoryInput.value
            ? categoryInput.options[categoryInput.selectedIndex].text
            : "Not selected";


    // ASSET TAG
    previewAsset.textContent =
        assetInput.value.trim() || "Not provided";


    // DESCRIPTION
    previewDescription.textContent =
        descriptionInput.value.trim() || "The description will appear here as safe text.";

}


// CALCULATE PRIORITY

function calculatePriority(impact, urgency) {

    if (impact === "individual") {

        if (urgency === "routine") return "LOW";
        if (urgency === "soon") return "NORMAL";
        if (urgency === "immediate") return "HIGH";

    }

    if (impact === "team") {

        if (urgency === "routine") return "NORMAL";
        if (urgency === "soon") return "HIGH";
        if (urgency === "immediate") return "HIGH";

    }

    if (impact === "work") {

        return "HIGH";

    }

}


// CALCULATE TARGET DATE

function calculateTargetDate(priority) {

    const today = new Date();

    let days = 0;

    if (priority === "LOW") {
        days = 5;
    }
    else if (priority === "NORMAL") {
        days = 3;
    }
    else if (priority === "HIGH") {
        days = 1;
    }

    today.setDate(today.getDate() + days);

    return today;

}


// APPLY PRIORITY COLOURS

function updatePriorityColour(priority) {

    const priorityElements = [
        priorityInput,
        previewPriority
    ];

    priorityElements.forEach(function(element) {

        element.classList.remove(
            "priority-low",
            "priority-normal",
            "priority-high"
        );

        if (priority === "LOW") {
            element.classList.add("priority-low");
        }
        else if (priority === "NORMAL") {
            element.classList.add("priority-normal");
        }
        else if (priority === "HIGH") {
            element.classList.add("priority-high");
        }

    });

}



// UPDATE PRIORITY AND TARGET DATE

function updatePriorityAndDate() {

    // Get selected impact and urgency values based on checked radio buttons
    const impact = document.querySelector(
        'input[name="impact"]:checked'
    );

    const urgency = document.querySelector(
        'input[name="urgency"]:checked'
    );


    // Check whether both options are selected

    if (!impact || !urgency) {

        previewPriority.textContent = "Not calculated";
        priorityInput.textContent = "Not calculated";

        previewDate.textContent = "Not calculated";
        targetDateInput.value = "";

        updatePriorityColour(null);

        return;

    }


    // Calculate priority

    const priority = calculatePriority(
        impact.value,
        urgency.value
    );

    previewPriority.textContent = priority;
    priorityInput.textContent = priority;
    updatePriorityColour(priority);



    // Calculate target date

    const targetDate = calculateTargetDate(priority);


    // Format date for HTML date input

    const year = targetDate.getFullYear();
    const month = String(targetDate.getMonth() + 1).padStart(2, "0");
    const day = String(targetDate.getDate()).padStart(2, "0");

    const formattedDate = `${year}-${month}-${day}`;

    targetDateInput.value = formattedDate;


    // Display readable date in Live Preview section

    previewDate.textContent = targetDate.toLocaleDateString(
        "en-GB",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );

}




// TOGGLE HARDWARE SECTION

function toggleHardwareSection() {

    if (categoryInput.value === "3") {
        hardwareSection.hidden = false;
    }
    else {
        hardwareSection.hidden = true;
    }

}



// ERROR MESSAGE VALIDATION

function validateForm() {

    let isValid = true;

    // REQUEST TITLE
    if (titleInput.value.trim() === "") {
        titleError.textContent = "Request title is required.";
        isValid = false;
    }
    else {
        titleError.textContent = "";
    }

    // DESCRIPTION
    if (descriptionInput.value.trim() === "") {
        descriptionError.textContent = "Description is required.";
        isValid = false;
    }
    else {
        descriptionError.textContent = "";
    }

    // CATEGORY
    if (categoryInput.value === "") {
        categoryError.textContent = "Please select a category.";
        isValid = false;
    }
    else {
        categoryError.textContent = "";
    }

    return isValid;
}



// DISPLAY MESSAGE WHEN THERE ARE NO REQUESTS

function showEmptyMessage() {
    const tableBody = document.getElementById("recentRequestsBody");

    const emptyRow = document.createElement("tr");
    const emptyCell = document.createElement("td");

    emptyCell.colSpan = 5;
    emptyCell.textContent = "No requests found.";

    emptyRow.appendChild(emptyCell);
    tableBody.appendChild(emptyRow);
}



// ADD NEW REQUEST TO RECENT REQUESTS TABLE

function addRecentRequest() {

    // Create a new table row
    const newRow = document.createElement("tr");

    // Remove empty message if it exists
    const emptyMessage = tableBody.querySelector('td[colspan="5"]');

    if (emptyMessage) {
    emptyMessage.parentElement.remove();
    }

    // Generate request ID
    const requestID = "SR-" + requestNumber++;

    // Get form details
    const title = titleInput.value.trim();

    const category = categoryInput.options[
        categoryInput.selectedIndex
    ].text;

    const priority = priorityInput.textContent;

    const targetDate = new Date(
        targetDateInput.value + "T00:00:00"
    ).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });

    // Create table cells
    const requestCell = document.createElement("td");
    const categoryCell = document.createElement("td");
    const priorityCell = document.createElement("td");
    const statusCell = document.createElement("td");
    const dateCell = document.createElement("td");

    // Add request ID and title
    const requestStrong = document.createElement("strong");
    requestStrong.textContent = requestID;

    requestCell.appendChild(requestStrong);
    requestCell.appendChild(document.createElement("br"));
    requestCell.appendChild(document.createTextNode(title));

    // Add remaining details
    categoryCell.textContent = category;
    priorityCell.textContent = priority;
    statusCell.textContent = "SUBMITTED";
    dateCell.textContent = targetDate;

    // Add cells to the row
    newRow.append(
        requestCell,
        categoryCell,
        priorityCell,
        statusCell,
        dateCell
    );

    // Insert the new row at the top
    tableBody.prepend(newRow);

}








// EVENT LISTENERS

//Listen for input changes in the form fields
titleInput.addEventListener("input", updatePreview);
descriptionInput.addEventListener("input", updatePreview);

//Listen for category changes
categoryInput.addEventListener("change", function() {

    updatePreview();
    toggleHardwareSection();
});

//Listen for asset tag input changes
assetInput.addEventListener("input", updatePreview);

//Listen for manual target date changes
targetDateInput.addEventListener("change", function () {

    previewDate.textContent = targetDateInput.value
        ? new Date(targetDateInput.value + "T00:00:00").toLocaleDateString(
            "en-GB",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        )
        : "Not selected";

});

// Listen for radio button changes
document.querySelectorAll(
    'input[name="impact"], input[name="urgency"]'
).forEach(function (radio) {

    radio.addEventListener("change", updatePriorityAndDate);

});




// LISTEN FOR FORM RESET(Timeout)
form.addEventListener("reset", function() {

    setTimeout(function() {
        updatePreview();
        toggleHardwareSection();
        updatePriorityAndDate();

        // FOR CLEARING VALIDATION-ERROR MESSAGES
        titleError.textContent = "";
        descriptionError.textContent = "";
        categoryError.textContent = "";
    }, 0);

});



// LISTEN FOR ERROR MESSAGE VALIDATION ON SUBMIT
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const isValid = validateForm();

    if (!isValid) {              
        return;                   // Stop submission if form is invalid.
    }

    addRecentRequest();          // Add the new requests to the recent requests table

    alert("Request submitted successfully!");
});




// INITIAL PREVIEW

updatePreview();
toggleHardwareSection();
showEmptyMessage();