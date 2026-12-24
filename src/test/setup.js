import '@testing-library/jest-dom';

if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = () => ({
    clearRect: () => {},
    strokeRect: () => {},
    fillRect: () => {},
    fillText: () => {},
    beginPath: () => {},
    roundRect: () => {},
    rect: () => {},
    stroke: () => {},
    moveTo: () => {},
    lineTo: () => {},
    arc: () => {},
    fill: () => {},
  });
}
