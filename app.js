const svg = document.getElementById("chart");
const data = window.EXHIBIT9_DATA;

const width = 1357;
const height = 816;
const margin = { top: 26, right: 120, bottom: 112, left: 92 };
const plotWidth = width - margin.left - margin.right;
const plotHeight = height - margin.top - margin.bottom;
const plotLeft = margin.left;
const plotTop = margin.top;
const plotRight = plotLeft + plotWidth;
const plotBottom = plotTop + plotHeight;

const xMin = 0;
const xMax = 0.35;
const leftYMin = 0;
const leftYMax = 0.20;
const rightYMin = 0;
const rightYMax = 0.16;

const xScale     = (v) => plotLeft + ((v - xMin) / (xMax - xMin)) * plotWidth;
const leftYScale = (v) => plotBottom - ((v - leftYMin) / (leftYMax - leftYMin)) * plotHeight;
const rightYScale = (v) => plotBottom - ((v - rightYMin) / (rightYMax - rightYMin)) * plotHeight;
const formatPercent = (v, digits = 1) => `${(v * 100).toFixed(digits)}%`;

const make = (name, attrs = {}, parent = svg) => {
  const node = document.createElementNS("http://www.w3.org/2000/svg", name);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  parent.appendChild(node);
  return node;
};

const linePath = (points) => `M ${points.map(([x, y]) => `${x},${y}`).join(" L ")}`;

const series = data.series.map((d) => ({
  ...d,
  x: xScale(d.vol),
  assetY: leftYScale(d.assetRet),
  rateY: rightYScale(d.rate),
}));

make("rect", { x: plotLeft, y: plotTop, width: plotWidth, height: plotHeight, fill: "#ffffff" });

// Grid lines aligned to left axis ticks (every 2.5%)
const leftTicks = Array.from({ length: 9 }, (_, i) => i * 0.025);
leftTicks.forEach((v) => {
  make("line", { x1: plotLeft, y1: leftYScale(v), x2: plotRight, y2: leftYScale(v), stroke: "#a8a8a8", "stroke-width": "1" });
});

const defs = make("defs");

const clip = make("clipPath", { id: "plot-clip" }, defs);
make("rect", { x: plotLeft, y: plotTop, width: plotWidth, height: plotHeight }, clip);

const arrowBlue = make("marker", { id: "arrow-blue", markerWidth: "8", markerHeight: "8", refX: "7", refY: "4", orient: "auto", markerUnits: "strokeWidth" }, defs);
make("path", { d: "M 0 0 L 8 4 L 0 8 z", fill: "#3a53b0" }, arrowBlue);

const arrowGreen = make("marker", { id: "arrow-green", markerWidth: "8", markerHeight: "8", refX: "7", refY: "4", orient: "auto", markerUnits: "strokeWidth" }, defs);
make("path", { d: "M 0 0 L 8 4 L 0 8 z", fill: "#0b8b39" }, arrowGreen);

const chartGroup = make("g", { "clip-path": "url(#plot-clip)" });

// Asset-level returns line (blue, left axis)
make("path", {
  d: linePath(series.map((d) => [d.x, d.assetY])),
  fill: "none", stroke: "#3a53b0", "stroke-width": "5.5", "stroke-linejoin": "round", "stroke-linecap": "round",
}, chartGroup);

// Required mezzanine participation rate line (dark green, right axis)
make("path", {
  d: linePath(series.map((d) => [d.x, d.rateY])),
  fill: "none", stroke: "#0b8b39", "stroke-width": "5", "stroke-linejoin": "round", "stroke-linecap": "round",
}, chartGroup);

make("rect", { x: plotLeft, y: plotTop, width: plotWidth, height: plotHeight, fill: "none", stroke: "#666666", "stroke-width": "2" });

// Left y-axis ticks and labels (0–20%, every 2.5%)
leftTicks.forEach((v) => {
  const y = leftYScale(v);
  make("line", { x1: plotLeft - 8, y1: y, x2: plotLeft, y2: y, stroke: "#666666", "stroke-width": "2" });
  make("text", { x: plotLeft - 18, y: y + 6, "text-anchor": "end", "font-size": "20", "font-weight": "700", class: "label-text", fill: "#3a53b0" }).textContent = formatPercent(v, 1);
});

// Right y-axis ticks and labels (0–16%, every 2%)
const rightTicks = Array.from({ length: 9 }, (_, i) => i * 0.02);
rightTicks.forEach((v) => {
  const y = rightYScale(v);
  make("line", { x1: plotRight, y1: y, x2: plotRight + 8, y2: y, stroke: "#666666", "stroke-width": "2" });
  make("text", { x: plotRight + 18, y: y + 6, "text-anchor": "start", "font-size": "20", "font-weight": "700", class: "label-text", fill: "#0b8b39" }).textContent = formatPercent(v, 0);
});

// X-axis ticks and labels (0–35%, every 5%)
const xTicks = [];
for (let v = 0; v <= 0.3500001; v += 0.05) xTicks.push(Number(v.toFixed(3)));
xTicks.forEach((tick) => {
  const x = xScale(tick);
  make("line", { x1: x, y1: plotBottom, x2: x, y2: plotBottom + 7, stroke: "#666666", "stroke-width": "1.8" });
  make("text", { x, y: plotBottom + 32, "text-anchor": "middle", "font-size": "20", "font-weight": "700", class: "label-text" }).textContent = formatPercent(tick, 0);
});

const text = (content, x, y, options = {}) => {
  const node = make("text", { x, y, "font-size": options.fontSize ?? 20, "font-weight": options.weight ?? 700, "text-anchor": options.anchor ?? "middle", class: "label-text", fill: options.fill ?? "#111111" });
  node.textContent = content;
  return node;
};

// Axis titles
make("text", { x: width / 2, y: height - 22, "text-anchor": "middle", "font-size": "22", class: "title-text" }).textContent = "Asset- and Debt-Level Volatility";
make("text", { x: 18, y: height / 2, transform: `rotate(-90 18 ${height / 2})`, "text-anchor": "middle", "font-size": "22", class: "title-text", fill: "#3a53b0" }).textContent = "Expected Asset-Level Return";
make("text", { x: width - 18, y: height / 2, transform: `rotate(90 ${width - 18} ${height / 2})`, "text-anchor": "middle", "font-size": "22", class: "title-text", fill: "#0b8b39" }).textContent = "Required Mezzanine Participation Rate";

// Inline annotations with arrows
text("Asset-Level Characteristics", xScale(0.125), leftYScale(0.128), { fontSize: 18, fill: "#3a53b0" });
make("line", { x1: xScale(0.16), y1: leftYScale(0.124), x2: xScale(0.097), y2: leftYScale(0.124), stroke: "#3a53b0", "stroke-width": "2", "marker-end": "url(#arrow-blue)" });

text("Required Mezzanine Participation", xScale(0.261), rightYScale(0.056), { fontSize: 18, fill: "#0b8b39" });
make("line", { x1: xScale(0.230), y1: rightYScale(0.064), x2: xScale(0.292), y2: rightYScale(0.064), stroke: "#0b8b39", "stroke-width": "2", "marker-end": "url(#arrow-green)" });

// Legend
const legendX = plotLeft + 45;
const legendY = plotBottom - 108;
make("rect", { x: legendX, y: legendY, width: 530, height: 98, fill: "rgba(255,255,255,0.92)", stroke: "#a3a3a3", "stroke-width": "1.5" });

const r1y = legendY + 22;
make("line", { x1: legendX + 28, y1: r1y, x2: legendX + 92, y2: r1y, stroke: "#3a53b0", "stroke-width": "5", "stroke-linecap": "round" });
text("Asset-Level Characteristics", legendX + 295, r1y + 5, { fontSize: 13, anchor: "middle" });

const r2y = legendY + 58;
make("line", { x1: legendX + 28, y1: r2y + 8, x2: legendX + 92, y2: r2y + 8, stroke: "#0b8b39", "stroke-width": "5", "stroke-linecap": "round" });
const mezzText = make("text", { x: `${legendX + 295}`, y: `${r2y}`, "font-size": "13", "text-anchor": "middle", class: "label-text" });
const tspan1 = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
tspan1.setAttribute("x", `${legendX + 295}`); tspan1.setAttribute("dy", "0");
tspan1.textContent = "Mezzanine Participation Rate with Expected";
const tspan2 = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
tspan2.setAttribute("x", `${legendX + 295}`); tspan2.setAttribute("dy", "16");
tspan2.textContent = "Return = 9.92% and Mezz Coupon at 10%";
mezzText.appendChild(tspan1);
mezzText.appendChild(tspan2);

// Hover
const getClosest = (x) => {
  let closest = series[0];
  let minDist = Math.abs(series[0].x - x);
  for (let i = 1; i < series.length; i++) {
    const d = Math.abs(series[i].x - x);
    if (d < minDist) { closest = series[i]; minDist = d; }
  }
  return closest;
};

const hoverLayer = make("g", { opacity: "0", "pointer-events": "none" });

const hoverGuide = make("line", {
  y1: plotTop, y2: plotBottom,
  stroke: "#1f1f1f", "stroke-width": "1", "stroke-dasharray": "4 4",
}, hoverLayer);

const assetDot = make("circle", { r: "5", fill: "#3a53b0", stroke: "#fbfaf7", "stroke-width": "2" }, hoverLayer);
const rateDot  = make("circle", { r: "5", fill: "#0b8b39", stroke: "#fbfaf7", "stroke-width": "2" }, hoverLayer);

const tooltip = make("g", { "pointer-events": "none" }, hoverLayer);
const tooltipShadow = make("rect", { width: "220", height: "110", rx: "8", ry: "8", fill: "rgba(0,0,0,0.08)" }, tooltip);
make("rect", { width: "220", height: "110", rx: "8", ry: "8", fill: "rgba(255,255,255,0.96)", stroke: "#1e1e1e", "stroke-width": "1" }, tooltip);
const tooltipTitle = make("text", { x: "14", y: "22", "font-size": "15", "font-weight": "700", class: "label-text" }, tooltip);

const tooltipLineDefs = ["Asset Volatility", "Asset Return", "Mezz Participation"];
const tooltipLines = [];
tooltipLineDefs.forEach((label, i) => {
  const yPos = 42 + i * 22;
  const lbl = make("text", { x: "14", y: `${yPos}`, "font-size": "12", class: "label-text" }, tooltip);
  lbl.textContent = label;
  const val = make("text", { x: "206", y: `${yPos}`, "font-size": "12", "text-anchor": "end", class: "label-text" }, tooltip);
  tooltipLines.push(val);
});

const overlay = make("rect", {
  x: plotLeft, y: plotTop, width: plotWidth, height: plotHeight,
  fill: "transparent", style: "cursor: crosshair;",
});

const toSvgPoint = (event) => {
  const pt = svg.createSVGPoint();
  pt.x = event.clientX;
  pt.y = event.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
};

const showHover = (event) => {
  const pt = toSvgPoint(event);
  const x = Math.max(plotLeft, Math.min(plotRight, pt.x));
  const d = getClosest(x);

  hoverGuide.setAttribute("x1", d.x);
  hoverGuide.setAttribute("x2", d.x);
  assetDot.setAttribute("cx", d.x); assetDot.setAttribute("cy", d.assetY);
  rateDot.setAttribute("cx", d.x);  rateDot.setAttribute("cy", d.rateY);

  tooltipTitle.textContent = `Asset vol: ${formatPercent(d.vol, 1)}`;
  tooltipLines[0].textContent = formatPercent(d.vol, 1);
  tooltipLines[1].textContent = formatPercent(d.assetRet);
  tooltipLines[2].textContent = formatPercent(d.rate);

  const tooltipWidth = 220;
  const tooltipHeight = 110;
  const preferredX = d.x + 14;
  const tooltipX = preferredX + tooltipWidth > plotRight - 4 ? d.x - tooltipWidth - 14 : preferredX;
  const tooltipY = Math.max(plotTop + 8, Math.min(d.assetY - 55, plotBottom - tooltipHeight - 8));
  tooltip.setAttribute("transform", `translate(${tooltipX}, ${tooltipY})`);
  tooltipShadow.setAttribute("transform", "translate(4, 5)");

  hoverLayer.setAttribute("opacity", "1");
};

overlay.addEventListener("mousemove", showHover);
overlay.addEventListener("mouseenter", showHover);
overlay.addEventListener("mouseleave", () => hoverLayer.setAttribute("opacity", "0"));
