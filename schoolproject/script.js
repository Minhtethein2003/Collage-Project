let tableinput = document.getElementById("tableno");
let peopleinput = document.getElementById("peopleno");
let activeInput = null; // track the active input field
let string = ""; // moved outside so buttons don't reset listeners

tableinput.addEventListener("focus", function () {
  string = "";
  typing(this);
});

peopleinput.addEventListener("focus", function () {
  string = "";
  typing(this);
});

function typing(inputField) {
  // Set this input as active
  activeInput = inputField;

  // Add the class only to the active one
  document
    .querySelectorAll(".paypad-input")
    .forEach((el) => el.classList.remove("paypad-input"));

  inputField.classList.add("paypad-input");
}

// Button logic
let buttons = document.querySelectorAll(".paypad-btn");
buttons.forEach((btn) => {
  btn.addEventListener("click", function () {
    if (!activeInput) return; // no input selected

    if (btn.dataset.id === "clear") {
      string = "";
    } else if (btn.dataset.id === "back") {
      string = string.slice(0, -1);
    } else {
      string += btn.dataset.id;
    }

    activeInput.value = string;
    console.log(string);
  });
});

document.getElementById("close-form").addEventListener("click", function () {
  document.querySelector(".homeform").style.display = "none";
});

//storing table and people number in local storage
document.getElementById("submitBtn").addEventListener("click", function (e) {
  e.preventDefault(); // stop page refresh

  const tableNo = document.getElementById("tableno").value;
  const peopleNo = document.getElementById("peopleno").value;

  // store for later
  localStorage.setItem("tableNo", tableNo);
  localStorage.setItem("peopleNo", peopleNo);

  console.log("Saved:", tableNo, peopleNo);
  document.querySelector(".homeform").style.display = "none";
});

// const savedTable = localStorage.getItem("tableNo");
// const savedPeople = localStorage.getItem("peopleNo");
// console.log(savedTable, savedPeople);
