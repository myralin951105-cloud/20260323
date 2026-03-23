let grasses = [];
let bubbles = [];
let iframe;

function setup() {
  let canvas = createCanvas(windowWidth, windowHeight);
  canvas.position(0, 0);
  canvas.style('pointer-events', 'none'); // 讓滑鼠事件穿透畫布，以操作後方的 iframe
  canvas.style('z-index', '1'); // 畫布在最上層

  iframe = createElement('iframe');
  iframe.position(0, 0);
  iframe.size(windowWidth, windowHeight);
  iframe.attribute('src', 'https://www.et.tku.edu.tw');
  iframe.style('border', 'none');
  iframe.style('z-index', '-1'); // 網頁在最底層

  let colors = ['#ffd6ff', '#e7c6ff', '#c8b6ff', '#b8c0ff', '#bbd0ff'];
  for (let i = 0; i < 50; i++) {
    grasses.push(new Grass(i, colors));
  }
}

function draw() {
  // 設定背景顏色，並給予 0.2 的透明度 (255 * 0.2 = 51)
  let bg = color('#caf0f8');
  bg.setAlpha(51);
  background(bg);

  // 產生氣泡
  if (random(1) < 0.05) {
    bubbles.push(new Bubble());
  }
  for (let i = bubbles.length - 1; i >= 0; i--) {
    bubbles[i].update();
    bubbles[i].display();
    if (bubbles[i].isFinished()) {
      bubbles.splice(i, 1);
    }
  }

  for (let grass of grasses) {
    grass.display();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  if (iframe) {
    iframe.size(windowWidth, windowHeight);
  }
}

class Grass {
  constructor(id, colors) {
    this.id = id;
    this.x = random(width); // 隨機 X 座標，允許重疊
    this.color = random(colors);
    this.noiseOffset = random(1000); // 擺動的起始位置
    this.grassHeight = random(height * 0.3, height * 0.65); // 屬性：高度 (0.3 ~ 0.65 倍視窗高)
    this.thickness = random(30, 60); // 屬性：粗細
    this.swayFreq = random(0.002, 0.015); // 屬性：搖晃的頻率
  }

  display() {
    let startX = this.x;
    let startY = height;
    let segments = 30;

    blendMode(BLEND);
    let c = color(this.color);
    c.setAlpha(150); // 設定透明度，產生半透明重疊效果
    fill(c);
    noStroke();

    beginShape();
    // 左側頂點
    for (let i = 0; i <= segments; i++) {
      let t = i / segments;
      let y = lerp(startY, startY - this.grassHeight, t);
      let xOffset = map(noise(frameCount * this.swayFreq + t * 2 + this.noiseOffset), 0, 1, -120, 120) * t;
      let w = map(t, 0, 1, this.thickness, this.thickness * 0.3); // 寬度隨高度變細
      curveVertex(startX + xOffset - w, y);
    }

    // 繪製頂部圓形
    let topT = 1;
    let topY = startY - this.grassHeight;
    let topXOffset = map(noise(frameCount * this.swayFreq + topT * 2 + this.noiseOffset), 0, 1, -120, 120) * topT;
    let topW = this.thickness * 0.3;
    for (let a = PI; a <= TWO_PI; a += 0.1) {
      curveVertex(startX + topXOffset + cos(a) * topW, topY + sin(a) * topW);
    }

    // 右側頂點
    for (let i = segments; i >= 0; i--) {
      let t = i / segments;
      let y = lerp(startY, startY - this.grassHeight, t);
      let xOffset = map(noise(frameCount * this.swayFreq + t * 2 + this.noiseOffset), 0, 1, -120, 120) * t;
      let w = map(t, 0, 1, this.thickness, this.thickness * 0.3);
      curveVertex(startX + xOffset + w, y);
    }
    endShape(CLOSE);
  }
}

class Bubble {
  constructor() {
    this.x = random(width);
    this.y = height + random(10, 50);
    this.size = random(5, 15);
    this.speed = random(1, 3);
    this.popHeight = random(height * 0.2, height * 0.8); // 破掉的高度
    this.popped = false;
    this.popTimer = 10; // 破掉動畫的時間
  }

  update() {
    if (!this.popped) {
      this.y -= this.speed;
      this.x += sin(frameCount * 0.05 + this.y * 0.01) * 0.5; // 輕微左右飄動
      if (this.y < this.popHeight) {
        this.popped = true;
      }
    } else {
      this.popTimer--;
    }
  }

  display() {
    if (!this.popped) {
      stroke(255);
      strokeWeight(2);
      fill(255, 50);
      circle(this.x, this.y, this.size);
      // 高光
      noStroke();
      fill(255, 200);
      circle(this.x + this.size * 0.25, this.y - this.size * 0.25, this.size * 0.3);
    } else {
      // 破掉的效果
      if (this.popTimer > 0) {
        noFill();
        stroke(255, map(this.popTimer, 10, 0, 200, 0));
        strokeWeight(2);
        let r = this.size + map(this.popTimer, 10, 0, 0, 15);
        circle(this.x, this.y, r);
      }
    }
  }

  isFinished() {
    return this.popped && this.popTimer <= 0;
  }
}
