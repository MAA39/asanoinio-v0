export function applyCameraState(viewer, state) {
  const Cesium = window.Cesium;

  if (!Cesium) {
    throw new Error("Cesium is not loaded on window.");
  }

  viewer.camera.setView({
    destination: new Cesium.Cartesian3(
      state.position.x,
      state.position.y,
      state.position.z
    ),
    orientation: {
      heading: state.orientation.heading,
      pitch: state.orientation.pitch,
      roll: state.orientation.roll,
    },
  });

  // fovy/aspect の復元は、frustum の種類によって挙動が異なる可能性があるため、
  // 現時点では position/orientation の復元を優先し、fovy/aspect はオプションとする。
  // 必要に応じて、実機での検証後に実装を調整する。
  // if (viewer.camera.frustum && "fov" in viewer.camera.frustum) {
  //   viewer.camera.frustum.fov = state.fovy;
  //   viewer.camera.frustum.aspectRatio = state.aspect;
  // }
}
