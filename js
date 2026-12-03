// 300 Training - interactivity
// Loaded with "defer", so the page is ready when this runs.

// ---------- 1. Button changes content ----------
const workoutButton = document.getElementById("workout-button");
const workoutText = document.getElementById("workout-text");

const workouts = [
  "Day 1: 100 squats, 100 push-ups, 100 sit-ups",
  "Day 2: 50 lunges per leg, 3 x 1 min plank",
  "Day 3: 30 burpees, 60 jumping jacks, 40 mountain climbers",
  "Day 4: Active recovery: 20 min walk and stretching",
  "Day 5: 5 rounds of 20 squats, 15 push-ups, 10 pull-ups"
];
let workoutIndex = 0;

workoutButton.addEventListener("click", function () {
  workoutText.textContent = workouts[workoutIndex];
  workoutIndex = (workoutIndex + 1) % workouts.length; // go back to Day 1 after the last one
  workoutButton.textContent = "Next Workout";
});

// ---------- 2. Style changes on input ----------
const goalInput = document.getElementById("goal-input");
const goalPreview = document.getElementById("goal-preview");

goalInput.addEventListener("input", function () {
  const goal = goalInput.value.trim();

  if (goal.length === 0) {
    goalPreview.textContent = "Your goal will show here.";
  } else {
    goalPreview.textContent = "Your goal: " + goal;
  }

  // Short goal = orange border, goal with 10+ characters = green border
  if (goal.length >= 10) {
    goalInput.classList.add("goal-ready");
  } else {
    goalInput.classList.remove("goal-ready");
  }
});

// ---------- 3. Dynamic list (add and remove) ----------
const exerciseInput = document.getElementById("exercise-input");
const addExerciseButton = document.getElementById("add-exercise-button");
const exerciseList = document.getElementById("exercise-list");

function addExercise() {
  const exerciseName = exerciseInput.value.trim();
  if (exerciseName === "") {
    return; // do not add empty items
  }

  const listItem = document.createElement("li");

  const itemText = document.createElement("span");
  itemText.textContent = exerciseName;

  const removeButton = document.createElement("button");
  removeButton.textContent = "Remove";
  removeButton.className = "remove-button";
  removeButton.addEventListener("click", function () {
    listItem.remove();
  });

  listItem.appendChild(itemText);
  listItem.appendChild(removeButton);
  exerciseList.appendChild(listItem);

  exerciseInput.value = "";
  exerciseInput.focus();
}

addExerciseButton.addEventListener("click", addExercise);

// Pressing Enter in the box also adds the exercise
exerciseInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    addExercise();
  }
});

// ---------- 4. Form with JavaScript validation ----------
const assessmentForm = document.getElementById("assessment-form");
const formMessage = document.getElementById("form-message");
const formFields = assessmentForm.querySelectorAll("input, select");

// Shows an error message under a field and turns its border red
function showError(field, message) {
  const errorBox = document.getElementById(field.id + "-error");
  errorBox.textContent = message;
  field.classList.add("input-error");
  field.setAttribute("aria-invalid", "true");
}

// Removes the error message and the red border
function clearError(field) {
  const errorBox = document.getElementById(field.id + "-error");
  errorBox.textContent = "";
  field.classList.remove("input-error");
  field.removeAttribute("aria-invalid");
}

// Format check: email must have something@something.something
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Format check: phone must have exactly 10 digits (dashes and spaces are OK)
function isValidPhone(phone) {
  const digitsOnly = phone.replace(/\D/g, "");
  return digitsOnly.length === 10;
}

// Returns an error message for a field, or "" if the field is OK
function getErrorMessage(field) {
  const value = field.value.trim();

  // Empty field check
  if (field.required && value === "") {
    const labelText = document.querySelector('label[for="' + field.id + '"]').textContent;
    return labelText + " is required.";
  }

  // Format checks
  if (field.type === "email" && !isValidEmail(value)) {
    return "Please enter a valid email, like maria@email.com.";
  }
  if (field.type === "tel" && !isValidPhone(value)) {
    return "Please enter a 10-digit phone number.";
  }

  return "";
}

assessmentForm.addEventListener("submit", function (event) {
  event.preventDefault(); // stop the page from reloading

  let firstErrorField = null;
  formMessage.textContent = "";
  formMessage.className = "form-message";

  formFields.forEach(function (field) {
    const message = getErrorMessage(field);
    if (message !== "") {
      showError(field, message);
      if (firstErrorField === null) {
        firstErrorField = field;
      }
    } else {
      clearError(field);
    }
  });

  if (firstErrorField !== null) {
    formMessage.textContent = "Please fix the fields marked in red.";
    formMessage.classList.add("form-message-error");
    firstErrorField.focus(); // move the cursor to the first problem
    return;
  }

  // Everything is valid
  const name = document.getElementById("full-name").value.trim();
  formMessage.textContent = "Thank you, " + name + "! We will contact you soon to book your free assessment.";
  formMessage.classList.add("form-message-success");
  assessmentForm.reset();
});

// Clear a field's error as soon as the user starts correcting it
formFields.forEach(function (field) {
  const eventName = field.tagName === "SELECT" ? "change" : "input";

  field.addEventListener(eventName, function () {
    clearError(field);

    // If no errors are left, also clear the message at the bottom
    if (assessmentForm.querySelector(".input-error") === null &&
        formMessage.classList.contains("form-message-error")) {
      formMessage.textContent = "";
      formMessage.className = "form-message";
    }
  });
});

// ---------- 5. Bonus: fetch() from a free public API ----------
const tipButton = document.getElementById("tip-button");
const tipText = document.getElementById("tip-text");

function getTip() {
  tipText.textContent = "Loading...";
  tipText.classList.remove("tip-error");

  // Advice Slip API: free, no key needed
  fetch("https://api.adviceslip.com/advice", { cache: "no-store" })
    .then(function (response) {
      if (!response.ok) {
        throw new Error("Server error: " + response.status);
      }
      return response.json();
    })
    .then(function (data) {
      tipText.textContent = '"' + data.slip.advice + '"';
    })
    .catch(function (error) {
      tipText.textContent = "Sorry, we could not load a tip right now. Please try again.";
      tipText.classList.add("tip-error");
      console.error(error);
    });
}
