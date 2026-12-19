"use strict";

const access = document.getElementById("app-access");
const form = document.getElementById("app-access-form");
const projectName = document.getElementById("app-access-project");
const input = document.getElementById("app-access-code");
const feedback = document.getElementById("app-access-feedback");
const submit = form.querySelector('button[type="submit"]');
let project = "";
let pending;

for (const button of document.querySelectorAll("[data-app-key]")) {
  button.addEventListener("click", () => {
    project = button.dataset.appKey;
    projectName.textContent = button.dataset.appName;
    feedback.textContent = "";
    input.removeAttribute("aria-invalid");
    access.showModal();
    input.focus();
  });
}

document.getElementById("app-access-cancel").addEventListener("click", () => access.close());
access.addEventListener("close", () => {
  pending?.abort();
  form.reset();
  feedback.textContent = "";
  input.removeAttribute("aria-invalid");
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (pending) return;
  pending = new AbortController();
  submit.disabled = true;
  feedback.textContent = "";
  input.removeAttribute("aria-invalid");
  try {
    const response = await fetch("https://ku-bsan750-fall-2026.business-ana-6802.chatgpt.site/api/launch", {
      method: "POST",
      mode: "cors",
      credentials: "omit",
      redirect: "error",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ project, code: input.value }),
      signal: pending.signal,
    });
    const result = await response.json();
    if (!response.ok) {
      feedback.textContent = result.message || "App access is temporarily unavailable.";
      if (response.status === 403) {
        input.setAttribute("aria-invalid", "true");
        input.focus();
        input.select();
      }
      return;
    }
    const destination = new URL(result.url);
    if (destination.protocol !== "https:" || !destination.hostname.endsWith(".streamlit.app")
        || destination.username || destination.password) {
      throw new Error("Invalid app address");
    }
    input.value = "";
    access.close();
    window.location.assign(destination.href);
  } catch (error) {
    if (error.name !== "AbortError") {
      feedback.textContent = "App access is temporarily unavailable. Please try again.";
    }
  } finally {
    pending = undefined;
    submit.disabled = false;
  }
});
