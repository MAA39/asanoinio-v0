export function captureCameraState(viewer) {
  const camera = viewer.camera;
  const frustum = camera.frustum;

  return {
    position: {
      x: camera.positionWC.x,
      y: camera.positionWC.y,
      z: camera.positionWC.z,
    },
    orientation: {
      heading: camera.heading,
      pitch: camera.pitch,
      roll: camera.roll,
    },
    fovy: frustum.fovy,
    aspect: frustum.aspectRatio,
  };
}
