// FORM ELEMENTS

const titleInput = document.getElementById("requestTitle");
const descriptionInput = document.getElementById("description");
const descriptionCount = document.getElementById("descriptionCount");
const categoryInput = document.getElementById("category");
const assetInput = document.getElementById("assetTag");
const targetDateInput = document.getElementById("targetDate");
const priorityInput = document.getElementById("priorityInput");

const form = document.querySelector(".form-layout form");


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

    // DESCRIPTION CHARACTER COUNT    
    descriptionCount.textContent = descriptionInput.value.length;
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

    const impact = document.querySelector(
        'input[name="impact"]:checked'
    );

    const urgency = document.querySelector(
        'input[name="urgency"]:checked'
    );


    // Check whether both options are selected

    if (!impact || !urgency) {

        previewPriority.textContent = "Not calculated";
        priorityInput.textContent = "LOW";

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


    // Display readable date in preview

    previewDate.textContent = targetDate.toLocaleDateString(
        "en-GB",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );

}


function updateAssetRequirement() {
    assetInput.required = categoryInput.value === "3";
}


// LISTEN FOR FORM CHANGES

titleInput.addEventListener("input", updatePreview);

descriptionInput.addEventListener("input", updatePreview);

categoryInput.addEventListener("change", function() {
    updatePreview();
    updateAssetRequirement();
});

assetInput.addEventListener("input", updatePreview);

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


// LISTEN FOR RADIO BUTTON CHANGES

document.querySelectorAll(
    'input[name="impact"], input[name="urgency"]'
).forEach(function (radio) {

    radio.addEventListener("change", updatePriorityAndDate);

});


// LISTEN FOR FORM RESET
form.addEventListener("reset", function() {

    setTimeout(function() {
        updatePreview();
        updateAssetRequirement();
        updatePriorityAndDate();
    }, 0);

});


// INITIAL PREVIEW

updatePreview();
updateAssetRequirement();