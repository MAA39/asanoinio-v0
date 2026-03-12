import { createViewer } from "./app/createViewer.js";
import { readCameraState } from "./camera/readCameraState.js";
import { formatCameraState } from "./camera/formatCameraState.js";
import { mountToolbar } from "./ui/mountToolbar.js";
import { mountDebugPanel } from "./ui/mountDebugPanel.js";

const viewer = createViewer("cesiumContainer");
const overlay = document.getElementById("appOverlay");

const debugPanel = mountDebugPanel(overlay);

function handleReadCameraState() {
  const state = readCameraState(viewer);
  const text = formatCameraState(state);

  console.log("cameraState", state);
  debugPanel.setText(text);
}

mountToolbar({
  container: overlay,
  onRead: handleReadCameraState,
});

window.viewer = viewer;
window.readCameraState = () => readCameraState(viewer);
