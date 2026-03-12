import { createViewer } from "./app/createViewer.js";
import { captureCameraState } from "./camera/captureCameraState.js";
import { formatCameraState } from "./camera/formatCameraState.js";
import { mountToolbar } from "./ui/mountToolbar.js";
import { mountDebugPanel } from "./ui/mountDebugPanel.js";

console.log("[boot] main.js loaded", {
  hasCesium: !!window.Cesium,
});

try {
  const viewer = createViewer("cesiumContainer");
  console.log("[boot] viewer created");

  const overlay = document.getElementById("appOverlay");
  if (!overlay) {
    throw new Error("#appOverlay not found");
  }
  console.log("[boot] overlay found");

  const debugPanel = mountDebugPanel(overlay);
  console.log("[boot] debug panel mounted");

  function handleReadCameraState() {
    const state = captureCameraState(viewer);
    const text = formatCameraState(state);

    console.log("[boot] cameraState", state);
    debugPanel.setText(text);
  }

  mountToolbar({
    container: overlay,
    onRead: handleReadCameraState,
  });
  console.log("[boot] toolbar mounted");

  window.viewer = viewer;
  window.captureCameraState = () => captureCameraState(viewer);
  console.log("[boot] complete");
} catch (error) {
  console.error("[boot] failed", error);
}
