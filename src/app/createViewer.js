export function createViewer(containerId) {
  const CesiumLib = window.Cesium;

  if (!CesiumLib) {
    throw new Error("Cesium is not loaded on window.");
  }

  const viewer = new CesiumLib.Viewer(containerId);

  return viewer;
}
