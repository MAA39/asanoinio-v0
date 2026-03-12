function round(value, digits = 6) {
  return Number(value.toFixed(digits));
}

export function formatCameraState(state) {
  const rounded = {
    position: {
      x: round(state.position.x, 3),
      y: round(state.position.y, 3),
      z: round(state.position.z, 3),
    },
    orientation: {
      heading: round(state.orientation.heading, 6),
      pitch: round(state.orientation.pitch, 6),
      roll: round(state.orientation.roll, 6),
    },
    fovy: round(state.fovy, 6),
    aspect: round(state.aspect, 6),
  };

  return JSON.stringify(rounded, null, 2);
}
