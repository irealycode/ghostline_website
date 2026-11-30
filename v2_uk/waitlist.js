"use strict";

const settings = window.GHOSTLINE_WAITLIST || {};
const form = document.querySelector(".wl-form");
const steps = [...document.querySelectorAll(".wl-question")];
const email = form.elements.email;
const previous = document.querySelector(".wl-back");
const track = document.querySelector(".wl-track");
const counter = document.querySelector(".wl-count");
const error = document.querySelector("#email-error");
const status = document.querySelector(".wl-status");
const submit = document.querySelector(".wl-submit");
const delivery = document.querySelector(".wl-delivery");
const done = document.querySelector(".wl-done");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let active = 0;
let moving = false;
let sending = false;
let emailTried = false;
let walkTimer;

delivery.textContent = settings.endpoint
  ? "We will use your email to contact you about early access."
  : "This opens an email draft with your answers. Send it to request early access.";
if (!settings.endpoint) submit.textContent = "Send request by email";

function validEmail() {
  return email.validity.valid && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
}

function checkEmail() {
  const valid = validEmail();
  email.setAttribute("aria-invalid", String(!valid));
  error.hidden = valid;
  return valid;
}

function progress(completed = active) {
  track.style.setProperty("--progress", completed / steps.length);
  track.setAttribute("aria-valuenow", String(completed));
  document.querySelectorAll(".wl-dots i").forEach((dot, index) => {
    dot.toggleAttribute("data-complete", index <= completed);
  });
  counter.textContent = completed === steps.length ? "Done" : (active + 1) + " of " + steps.length;
  previous.disabled = active === 0 || sending || completed === steps.length;
  clearTimeout(walkTimer);
  track.removeAttribute("data-walking");
  requestAnimationFrame(() => {
    if (!reduced.matches) track.setAttribute("data-walking", "");
  });
  walkTimer = setTimeout(() => track.removeAttribute("data-walking"), 600);
}

async function go(next, animate = true) {
  if (moving || sending || next < 0 || next >= steps.length || next === active) return;
  moving = true;
  const outgoing = steps[active];
  const incoming = steps[next];
  const direction = next > active ? 1 : -1;
  if (animate && !reduced.matches) {
    const exit = outgoing.animate(
      [{ opacity: 1, transform: "translateX(0)" }, { opacity: 0, transform: "translateX(" + -direction * 15 + "px)" }],
      { duration: 140, easing: "ease-out" }
    );
    await exit.finished;
  }
  outgoing.hidden = true;
  incoming.hidden = false;
  active = next;
  progress();
  if (animate && !reduced.matches) {
    incoming.animate(
      [{ opacity: .25, transform: "translateX(" + direction * 15 + "px)" }, { opacity: 1, transform: "translateX(0)" }],
      { duration: 230, easing: "cubic-bezier(.23,1,.32,1)" }
    );
  }
  incoming.querySelector("input,button").focus({ preventScroll: true });
  moving = false;
}

function advance(animate = true) {
  if (active === 0) {
    emailTried = true;
    if (!checkEmail()) {
      email.focus();
      return;
    }
  }
  go(active + 1, animate);
}

document.querySelectorAll("[data-next]").forEach((button) => {
  button.addEventListener("click", (event) => advance(event.detail > 0));
});
previous.addEventListener("click", (event) => go(active - 1, event.detail > 0));
email.addEventListener("input", () => {
  if (emailTried) checkEmail();
});
form.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" || !event.target.matches("input") || active === steps.length - 1) return;
  event.preventDefault();
  advance(false);
});
form.addEventListener("click", (event) => {
  if (!event.target.matches('input[type="radio"]') || event.detail === 0 || active === steps.length - 1) return;
  const currentStep = active;
  setTimeout(() => {
    if (active === currentStep && !moving) advance();
  }, 220);
});

function requestData() {
  const raw = new FormData(form);
  const data = { _subject: "Ghostline early access request" };
  for (const key of new Set(raw.keys())) {
    if (key === "_gotcha") continue;
    data[key] = raw.getAll(key).map((value) => String(value).trim()).filter(Boolean).join(", ");
  }
  return data;
}

function showDone(title, description) {
  form.hidden = true;
  done.hidden = false;
  done.querySelector("h2").textContent = title;
  done.querySelector(".wl-done-description").textContent = description;
  progress(steps.length);
  done.focus({ preventScroll: true });
}

function emailRequest(data) {
  const body = [
    "Ghostline early access request",
    "",
    "Email: " + data.email,
    "First name: " + (data.name || "Not provided"),
    "Work: " + (data.role || "Not provided"),
    "Interests: " + (data.interests || "Not provided"),
    "Computer: " + (data.computer || "Not provided"),
    "Heard about Ghostline: " + (data.heard || "Not provided"),
  ].join("\n");
  const mailto = "mailto:" + encodeURIComponent(settings.email)
    + "?subject=" + encodeURIComponent(data._subject) + "&body=" + encodeURIComponent(body);
  const fallback = document.querySelector(".wl-email-fallback");
  fallback.hidden = false;
  fallback.querySelector("textarea").value = body;
  const emailLink = fallback.querySelector(".wl-email-link");
  emailLink.textContent = settings.email;
  emailLink.href = mailto;
  showDone("Finish in your email app.", "Send the prepared email to request early access. If your email app did not open, use the email link or copy your request below.");
  location.href = mailto;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (sending || moving || form.elements._gotcha.value) return;
  if (!validEmail()) {
    emailTried = true;
    checkEmail();
    await go(0, false);
    email.focus();
    return;
  }
  if (active !== steps.length - 1) {
    advance(false);
    return;
  }
  status.hidden = true;
  const data = requestData();
  if (!settings.endpoint) {
    if (settings.email) emailRequest(data);
    else {
      status.textContent = "Waitlist sign-ups are not open yet. Please check back soon.";
      status.hidden = false;
    }
    return;
  }
  sending = true;
  form.querySelectorAll('[type="submit"]').forEach((button) => { button.disabled = true; });
  previous.disabled = true;
  const label = submit.textContent;
  submit.textContent = "Sending...";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(settings.endpoint, {
      method: "POST",
      body: JSON.stringify(data),
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error("Request failed");
    showDone("You are on the list" + (data.name ? ", " + data.name : "") + ".", "We will email you when your Ghostline invite is ready.");
  } catch {
    status.textContent = "Your request could not be sent. Please check your connection and try again. Your answers are still here.";
    status.hidden = false;
  } finally {
    clearTimeout(timeout);
    sending = false;
    form.querySelectorAll('[type="submit"]').forEach((button) => { button.disabled = false; });
    submit.textContent = label;
    previous.disabled = done.hidden ? active === 0 : true;
  }
});

document.querySelector(".wl-copy").addEventListener("click", async () => {
  const text = document.querySelector(".wl-email-fallback textarea");
  const message = document.querySelector(".wl-copy-status");
  try {
    await navigator.clipboard.writeText(text.value);
    message.textContent = "Request copied.";
  } catch {
    text.focus();
    text.select();
    message.textContent = "Your request is selected. Copy it and paste it into an email.";
  }
});

progress();
