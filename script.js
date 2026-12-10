// Mobile menu
document.documentElement.classList.add("js");
const menu = document.querySelector(".menu");
menu.addEventListener("click", () => {
  const open = document.getElementById("nav").classList.toggle("open");
  menu.setAttribute("aria-expanded", String(open));
});

// Gallery viewer
const viewer = document.getElementById("viewer");
document.querySelectorAll(".thumb").forEach((thumb) => {
  thumb.addEventListener("click", () => {
    const small = thumb.querySelector("img");
    const large = viewer.querySelector("img");
    large.src = small.src;
    large.alt = small.alt;
    viewer.querySelector("p").textContent = small.alt;
    viewer.showModal();
  });
});

// Contact form validation
const form = document.getElementById("contact");
const messages = {
  name: "Enter your name (at least 2 characters).",
  email: "Enter an email address like name@example.com.",
  message: "Write a message of at least 10 characters."
};

function validate(field) {
  const length = field.value.trim().length;
  const valid = field.validity.valid && length >= Math.max(field.minLength, 1);
  field.setAttribute("aria-invalid", String(!valid));
  document.getElementById(`${field.id}-error`).textContent = valid ? "" : messages[field.id];
  return valid;
}

if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const fields = [...form.querySelectorAll("input, textarea")];
    const invalid = fields.filter((field) => !validate(field));
    const status = document.getElementById("status");
    status.textContent = "";
    if (invalid.length) {
      invalid[0].focus();
      return;
    }
    form.reset();
    status.textContent = "Thanks, your message passed all checks. This demo did not send it.";
  });
}
