export function mountDebugPanel(container) {
  const panel = document.createElement("section");
  panel.className = "debug-panel";

  const title = document.createElement("h2");
  title.textContent = "Camera State";

  const pre = document.createElement("pre");
  pre.textContent = "No shot captured yet. Press \"Capture Current Shot\".";

  panel.appendChild(title);
  panel.appendChild(pre);
  container.appendChild(panel);

  function setText(text) {
    pre.textContent = text;
  }

  return {
    panel,
    setText,
  };
}
