// Harvest Hollow — keyboard and mouse handling. The mouse moves the
// gardener along the paths, the arrow keys or W A S D move the gardener
// too, and every key answers in the same frame it is pressed.

export function makeInput() {
  return {
    keys: new Set(),
    mouseX: 640,
    mouseY: 560,
    mouseMoved: false,
    clicked: null,
    pressedKeys: [],
  };
}

export function attachInput(input, canvas) {
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);
    input.mouseY = (event.clientY - rect.top) * (canvas.height / rect.height);
    input.mouseMoved = true;
  });
  canvas.addEventListener('mousedown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    input.clicked = { x, y };
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
      event.preventDefault();
    }
    if (!event.repeat) input.pressedKeys.push(key);
    input.keys.add(key);
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.key.toLowerCase());
  });
}

// Keys pressed since the last frame, consumed once.
export function takePressedKeys(input) {
  const pressed = input.pressedKeys;
  input.pressedKeys = [];
  return pressed;
}

export function takeClick(input) {
  const click = input.clicked;
  input.clicked = null;
  return click;
}
