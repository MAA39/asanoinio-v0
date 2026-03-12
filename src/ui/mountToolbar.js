export function mountToolbar({ container, onRead }) {
  const toolbar = document.createElement("div");
  toolbar.className = "toolbar";

  const readButton = document.createElement("button");
  readButton.type = "button";
  readButton.textContent = "Read Camera State";
  readButton.addEventListener("click", onRead);

  toolbar.appendChild(readButton);
  container.appendChild(toolbar);

  return { toolbar, readButton };
}
