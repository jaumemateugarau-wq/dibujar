
const canvas = document.getElementById("drawingCanvas");
const ctx = canvas.getContext("2d");

const colorPicker = document.getElementById("colorPicker");
const brushSize = document.getElementById("brushSize");

const brushBtn = document.getElementById("brushBtn");
const highlighterBtn = document.getElementById("highlighterBtn");
const eraserBtn = document.getElementById("eraserBtn");

const lineBtn = document.getElementById("lineBtn");
const rectBtn = document.getElementById("rectBtn");
const squareBtn = document.getElementById("squareBtn");
const circleBtn = document.getElementById("circleBtn");

const undoBtn = document.getElementById("undoBtn");
const redoBtn = document.getElementById("redoBtn");
const clearBtn = document.getElementById("clearBtn");
const saveBtn = document.getElementById("saveBtn");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight - 120;

window.addEventListener("resize", () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight - 120;
});

let drawing = false;
let tool = "brush";
let startX = 0;
let startY = 0;
let snapshot;

let undoStack = [];
let redoStack = [];

function saveState() {
  undoStack.push(canvas.toDataURL());

  if (undoStack.length > 30) {
    undoStack.shift();
  }

  redoStack = [];
}

function restoreState(fromStack, toStack) {
  if (fromStack.length === 0) return;

  toStack.push(canvas.toDataURL());

  const img = new Image();
  img.src = fromStack.pop();

  img.onload = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
  };
}

function getPosition(e) {
  const rect = canvas.getBoundingClientRect();

  if (e.touches) {
    return {
      x: e.touches[0].clientX - rect.left,
      y: e.touches[0].clientY - rect.top
    };
  }

  return {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top
  };
}

function startDraw(e) {
  drawing = true;
  saveState();

  const pos = getPosition(e);
  startX = pos.x;
  startY = pos.y;

  snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);

  ctx.beginPath();
  ctx.moveTo(startX, startY);
}

function draw(e) {
  if (!drawing) return;

  const pos = getPosition(e);

  ctx.lineWidth = brushSize.value;
  ctx.lineCap = "round";
  ctx.strokeStyle = colorPicker.value;
  ctx.globalAlpha = 1;

  if (tool === "brush") {
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  }

  else if (tool === "highlighter") {
    ctx.globalAlpha = 0.3;
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  }

  else if (tool === "eraser") {
    ctx.strokeStyle = "white";
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  }

  else {
    ctx.putImageData(snapshot, 0, 0);

    if (tool === "line") {
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    }

    if (tool === "rect") {
      ctx.strokeRect(startX, startY, pos.x - startX, pos.y - startY);
    }

    if (tool === "square") {
      const size = Math.max(
        Math.abs(pos.x - startX),
        Math.abs(pos.y - startY)
      );

      ctx.strokeRect(startX, startY, size, size);
    }

    if (tool === "circle") {
      const radius = Math.sqrt(
        Math.pow(pos.x - startX, 2) +
        Math.pow(pos.y - startY, 2)
      );

      ctx.beginPath();
      ctx.arc(startX, startY, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function stopDraw() {
  drawing = false;
  ctx.beginPath();
}

brushBtn.onclick = () => tool = "brush";
highlighterBtn.onclick = () => tool = "highlighter";
eraserBtn.onclick = () => tool = "eraser";

lineBtn.onclick = () => tool = "line";
rectBtn.onclick = () => tool = "rect";
squareBtn.onclick = () => tool = "square";
circleBtn.onclick = () => tool = "circle";

undoBtn.onclick = () => restoreState(undoStack, redoStack);
redoBtn.onclick = () => restoreState(redoStack, undoStack);

clearBtn.onclick = () => {
  saveState();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
};

saveBtn.onclick = () => {
  const link = document.createElement("a");
  link.download = "dibujo.png";
  link.href = canvas.toDataURL();
  link.click();
};

canvas.addEventListener("mousedown", startDraw);
canvas.addEventListener("mousemove", draw);
canvas.addEventListener("mouseup", stopDraw);
canvas.addEventListener("mouseleave", stopDraw);

canvas.addEventListener("touchstart", startDraw);
canvas.addEventListener("touchmove", draw);
canvas.addEventListener("touchend", stopDraw);

