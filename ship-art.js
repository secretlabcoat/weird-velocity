import { shipById } from "./data/ships.js";

const designs = {
  needle: {
    hull: [[0, -25], [6, -7], [5, 14], [0, 20], [-5, 14], [-6, -7]],
    wings: [
      [[-5, -4], [-13, 0], [-24, 13], [-10, 10], [-5, 15]],
      [[5, -4], [13, 0], [24, 13], [10, 10], [5, 15]],
    ],
    modules: [],
    panels: [[[-3, 0], [-3, 10]], [[3, 0], [3, 10]]],
    engines: [-3.5, 3.5],
  },
  courier: {
    hull: [[0, -24], [5, -9], [4, 17], [0, 21], [-4, 17], [-5, -9]],
    wings: [
      [[-4, -2], [-15, 2], [-26, 11], [-12, 12], [-5, 16]],
      [[4, -2], [15, 2], [26, 11], [12, 12], [5, 16]],
    ],
    modules: [[-18, 5, 4, 5], [14, 5, 4, 5]],
    panels: [[[-2, 1], [-2, 14]], [[2, 1], [2, 14]]],
    engines: [-3, 3],
  },
  freighter: {
    hull: [[0, -20], [9, -10], [10, 14], [5, 21], [-5, 21], [-10, 14], [-9, -10]],
    wings: [
      [[-8, -4], [-21, -1], [-25, 16], [-11, 12]],
      [[8, -4], [21, -1], [25, 16], [11, 12]],
    ],
    modules: [[-22, -1, 7, 13], [15, -1, 7, 13]],
    panels: [[[-6, 7], [6, 7]], [[-6, 12], [6, 12]], [[-5, 17], [5, 17]]],
    engines: [-5, 5],
  },
  interceptor: {
    hull: [[0, -27], [5, -12], [4, 14], [0, 19], [-4, 14], [-5, -12]],
    wings: [
      [[-4, -8], [-12, -3], [-28, 17], [-15, 13], [-5, 8]],
      [[4, -8], [12, -3], [28, 17], [15, 13], [5, 8]],
    ],
    modules: [],
    panels: [[[-2, -3], [-2, 11]], [[2, -3], [2, 11]], [[-17, 7], [-8, 2]], [[17, 7], [8, 2]]],
    engines: [-3, 3],
  },
  explorer: {
    hull: [[0, -23], [7, -7], [6, 15], [0, 20], [-6, 15], [-7, -7]],
    wings: [
      [[-6, -4], [-13, 0], [-27, 7], [-23, 12], [-9, 10], [-5, 15]],
      [[6, -4], [13, 0], [27, 7], [23, 12], [9, 10], [5, 15]],
    ],
    modules: [[-23, -5, 3, 9], [20, -5, 3, 9]],
    panels: [[[-4, 5], [-10, 6]], [[4, 5], [10, 6]], [[0, 17], [0, 23]]],
    engines: [-3, 3],
  },
  gunship: {
    hull: [[0, -22], [10, -12], [10, 12], [6, 20], [-6, 20], [-10, 12], [-10, -12]],
    wings: [
      [[-9, -5], [-20, -5], [-26, 12], [-12, 15]],
      [[9, -5], [20, -5], [26, 12], [12, 15]],
    ],
    modules: [[-19, 0, 6, 12], [13, 0, 6, 12]],
    panels: [[[-6, -5], [6, -5]], [[-6, 4], [6, 4]], [[-6, 13], [6, 13]]],
    engines: [-5, 5],
  },
  capital: {
    hull: [[0, -22], [10, -15], [13, 11], [8, 21], [-8, 21], [-13, 11], [-10, -15]],
    wings: [
      [[-9, -10], [-24, -6], [-28, 13], [-17, 19], [-10, 12]],
      [[9, -10], [24, -6], [28, 13], [17, 19], [10, 12]],
    ],
    modules: [[-22, 0, 7, 10], [15, 0, 7, 10], [-6, -16, 12, 6]],
    panels: [[[-7, -7], [7, -7]], [[-8, 0], [8, 0]], [[-7, 8], [7, 8]], [[-5, 15], [5, 15]]],
    engines: [-6, 0, 6],
  },
};

function polygon(ctx, points, fill, stroke) {
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

export function drawShipHull(ctx, id) {
  const ship = shipById(id);
  const design = designs[ship.shape] || designs.needle;
  ctx.save();
  ctx.scale(ship.radius / 15, ship.radius / 15);
  ctx.lineJoin = "round";
  for (const shape of design.wings) polygon(ctx, shape, "#202b36", ship.trim);
  for (const [x, y, w, h] of design.modules) {
    ctx.fillStyle = "#35414d";
    ctx.strokeStyle = ship.trim;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 2);
    ctx.fill();
    ctx.stroke();
  }
  polygon(ctx, design.hull, ship.color, ship.trim);
  ctx.strokeStyle = ship.trim;
  ctx.lineWidth = 1.2;
  for (const [[x1, y1], [x2, y2]] of design.panels) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.fillStyle = "#bdf8ee";
  ctx.beginPath();
  ctx.ellipse(0, -7, 3.1, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const x of design.engines) {
    ctx.fillStyle = "#101923";
    ctx.beginPath();
    ctx.arc(x, 17, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < ship.hardpoints; i++) {
    const x = (i - (ship.hardpoints - 1) / 2) * 8;
    ctx.strokeStyle = ship.trim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, -10);
    ctx.lineTo(x, -20);
    ctx.stroke();
  }
  ctx.restore();
}

function svgPolygon(points, fill, stroke, width = 1.6) {
  const coords = points.map(([x, y]) => `${x},${y}`).join(" ");
  return `<polygon points="${coords}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
}

export function shipSvg(id) {
  const ship = shipById(id);
  const design = designs[ship.shape] || designs.needle;
  const wings = design.wings.map((points) => svgPolygon(points, "#202b36", ship.trim)).join("");
  const modules = design.modules.map(([x, y, w, h]) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#35414d" stroke="${ship.trim}" stroke-width="1.4"/>`
  ).join("");
  const panels = design.panels.map(([[x1, y1], [x2, y2]]) =>
    `<path d="M${x1} ${y1}L${x2} ${y2}"/>`
  ).join("");
  const engines = design.engines.map((x) =>
    `<circle cx="${x}" cy="17" r="2.2" fill="#101923"/>`
  ).join("");
  const guns = Array.from({ length: ship.hardpoints }, (_, i) => {
    const x = (i - (ship.hardpoints - 1) / 2) * 8;
    return `<path d="M${x} -10V-20" stroke="${ship.trim}" stroke-width="2"/>`;
  }).join("");
  return `<svg viewBox="-32 -32 64 64" aria-hidden="true" focusable="false">
    ${wings}${modules}
    ${svgPolygon(design.hull, ship.color, ship.trim)}
    <g fill="none" stroke="${ship.trim}" stroke-width="1.2">${panels}</g>
    <ellipse cx="0" cy="-7" rx="3.1" ry="5.2" fill="#bdf8ee"/>
    ${engines}${guns}
  </svg>`;
}
