// lib/custom-effects/CodeComponentId_1051bf24f36ecdc30e0097f38b78b7f02d07fe1e_637.ts
// @ts-nocheck

// Property metadata is only used in Figma Design, so this is a no-op.
function defineProperties(
  _component: unknown,
  _properties: unknown,
): void {}

export default function Effect() { }
export function setup(device, frame) {
    frame.state.shaderModule = device.createShaderModule({
        code: `
diagnostic(off,derivative_uniformity);

struct Uniforms {
  values0: vec4f,
  values1: vec4f,
  values2: vec4f,
}

@group(0) @binding(0) var<uniform> u: Uniforms;
@group(0) @binding(1) var texSampler: sampler;
@group(0) @binding(2) var inputTex: texture_2d<f32>;

struct VsIn {
  @location(0) pos: vec2f,
  @location(1) uv: vec2f,
};

struct VsOut {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
};

@vertex fn vs_main(in: VsIn) -> VsOut {
  var out: VsOut;
  out.position = vec4f(in.pos, 0.0, 1.0);
  out.uv = in.uv;
  return out;
}

// Procedural glyph renderer.
// charSet: 0=Standard, 1=Blocks, 2=Binary, 3=Dots, 4=Minimal
// level: 0..N-1 index into the chosen character set (0=darkest/densest, N-1=lightest/emptiest)
// cx,cy: local position within cell [0,1]
fn glyphCoverage(charSet: i32, level: i32, cx: f32, cy: f32) -> f32 {
  let margin = 0.08;
  let lx = (cx - margin) / (1.0 - 2.0 * margin);
  let ly = (cy - margin) / (1.0 - 2.0 * margin);
  let inside = lx >= 0.0 && lx <= 1.0 && ly >= 0.0 && ly <= 1.0;

  // Standard: space . : - = + * # @  (density low→high, level 0=space, 8=@)
  // We render dark image areas with high density chars, so invertedBrightness → level
  if (charSet == 0) {
    // 9 levels: 0=space,1=.,2=:,3=-,4==,5=+,6=*,7=#,8=@
    if (level == 0) { return 0.0; }
    if (level == 1) {
      // . single dot
      let dx = lx - 0.5; let dy = ly - 0.7;
      return select(0.0, 1.0, inside && sqrt(dx*dx + dy*dy) < 0.08);
    }
    if (level == 2) {
      // : two dots
      let dx = lx - 0.5;
      let dy1 = ly - 0.3; let dy2 = ly - 0.7;
      return select(0.0, 1.0, inside && (sqrt(dx*dx+dy1*dy1) < 0.08 || sqrt(dx*dx+dy2*dy2) < 0.08));
    }
    if (level == 3) {
      // - horizontal bar
      return select(0.0, 1.0, inside && abs(ly - 0.5) < 0.09 && lx > 0.15 && lx < 0.85);
    }
    if (level == 4) {
      // = two horizontal bars
      return select(0.0, 1.0, inside && (abs(ly - 0.35) < 0.08 || abs(ly - 0.65) < 0.08) && lx > 0.1 && lx < 0.9);
    }
    if (level == 5) {
      // + cross
      let hbar = abs(ly - 0.5) < 0.09 && lx > 0.1 && lx < 0.9;
      let vbar = abs(lx - 0.5) < 0.09 && ly > 0.1 && ly < 0.9;
      return select(0.0, 1.0, inside && (hbar || vbar));
    }
    if (level == 6) {
      // * asterisk: cross + diagonals
      let hbar = abs(ly - 0.5) < 0.08 && lx > 0.1 && lx < 0.9;
      let vbar = abs(lx - 0.5) < 0.08 && ly > 0.1 && ly < 0.9;
      let d1 = abs(lx - ly) < 0.1;
      let d2 = abs(lx + ly - 1.0) < 0.1;
      return select(0.0, 1.0, inside && (hbar || vbar || d1 || d2));
    }
    if (level == 7) {
      // # grid: two h-bars + two v-bars
      let h1 = abs(ly - 0.33) < 0.08; let h2 = abs(ly - 0.67) < 0.08;
      let v1 = abs(lx - 0.33) < 0.08; let v2 = abs(lx - 0.67) < 0.08;
      return select(0.0, 1.0, inside && (h1 || h2 || v1 || v2));
    }
    // level 8: @ — filled ring + inner blob
    let dx = lx - 0.5; let dy = ly - 0.5;
    let r = sqrt(dx*dx + dy*dy);
    let ring = r > 0.25 && r < 0.45;
    let inner = r < 0.2 && lx > 0.45;
    return select(0.0, 1.0, inside && (ring || inner));
  }

  // Blocks: space ░ ▒ ▓ █  (5 levels, 0=space, 4=full)
  if (charSet == 1) {
    if (level == 0) { return 0.0; }
    // Approximate block fill via grid density
    let gridX = floor(lx * 4.0);
    let gridY = floor(ly * 4.0);
    let cell16 = i32(gridX) + i32(gridY) * 4;
    if (level == 1) {
      // ░ ~25% fill: every 4th cell in a checkerboard pattern
      return select(0.0, 1.0, inside && (cell16 % 4 == 0));
    }
    if (level == 2) {
      // ▒ ~50% fill: checkerboard
      return select(0.0, 1.0, inside && ((i32(gridX) + i32(gridY)) % 2 == 0));
    }
    if (level == 3) {
      // ▓ ~75% fill: inverse of ░
      return select(0.0, 1.0, inside && (cell16 % 4 != 0));
    }
    // level 4: █ full fill
    return select(0.0, 1.0, inside);
  }

  // Binary: 0, 1  (2 levels; 0=zero glyph, 1=one glyph)
  if (charSet == 2) {
    if (level == 0) {
      // 0: oval ring
      let dx = lx - 0.5; let dy = (ly - 0.5) * 0.7;
      let r = sqrt(dx*dx + dy*dy);
      return select(0.0, 1.0, inside && r > 0.25 && r < 0.42);
    }
    // 1: vertical bar with serif
    let vbar = abs(lx - 0.5) < 0.09 && ly > 0.1 && ly < 0.9;
    let serif = abs(ly - 0.9) < 0.08 && lx > 0.25 && lx < 0.75;
    let top = abs(ly - 0.1) < 0.08 && lx > 0.3 && lx < 0.6;
    return select(0.0, 1.0, inside && (vbar || serif || top));
  }

  // Dots: .  :  ;  |  !  (5 levels, sparse to dense)
  if (charSet == 3) {
    if (level == 0) { return 0.0; }
    if (level == 1) {
      // . single dot at bottom
      let dx = lx - 0.5; let dy = ly - 0.75;
      return select(0.0, 1.0, inside && sqrt(dx*dx+dy*dy) < 0.09);
    }
    if (level == 2) {
      // : two dots
      let dx = lx - 0.5;
      let r1 = sqrt(dx*dx + (ly-0.28)*(ly-0.28));
      let r2 = sqrt(dx*dx + (ly-0.72)*(ly-0.72));
      return select(0.0, 1.0, inside && (r1 < 0.09 || r2 < 0.09));
    }
    if (level == 3) {
      // | vertical bar
      return select(0.0, 1.0, inside && abs(lx-0.5) < 0.07 && ly > 0.1 && ly < 0.9);
    }
    // level 4: ! vertical bar + dot
    let vbar = abs(lx-0.5) < 0.07 && ly > 0.1 && ly < 0.75;
    let dot = sqrt((lx-0.5)*(lx-0.5)+(ly-0.88)*(ly-0.88)) < 0.09;
    return select(0.0, 1.0, inside && (vbar || dot));
  }

  // Minimal: space . @  (3 levels)
  if (charSet == 4) {
    if (level == 0) { return 0.0; }
    if (level == 1) {
      let dx = lx - 0.5; let dy = ly - 0.7;
      return select(0.0, 1.0, inside && sqrt(dx*dx+dy*dy) < 0.09);
    }
    // level 2: @ filled ring
    let dx = lx - 0.5; let dy = ly - 0.5;
    let r = sqrt(dx*dx + dy*dy);
    let ring = r > 0.25 && r < 0.45;
    let inner = r < 0.2 && lx > 0.45;
    return select(0.0, 1.0, inside && (ring || inner));
  }

  return select(0.0, 1.0, inside);
}

fn charSetLevels(charSet: i32) -> i32 {
  if (charSet == 0) { return 9; }
  if (charSet == 1) { return 5; }
  if (charSet == 2) { return 2; }
  if (charSet == 3) { return 5; }
  return 3; // Minimal
}

@fragment fn fs_main(in: VsOut) -> @location(0) vec4f {
  let cellSizePx = u.values0.x;
  let contrast = u.values0.y;
  let charSet = i32(u.values0.z);
  let charColorMode = i32(u.values0.w);

  let glyphColorR = u.values1.x;
  let glyphColorG = u.values1.y;
  let glyphColorB = u.values1.z;
  let glyphColorA = u.values1.w;

  let outW = u.values2.x;
  let outH = u.values2.y;

  let uv = in.uv;

  let origColor = textureSample(inputTex, texSampler, uv);

  let pixelPos = uv * vec2f(outW, outH);
  let cellIndex = floor(pixelPos / cellSizePx);
  let cellStart = cellIndex * cellSizePx;
  let cellCenter = (cellStart + cellSizePx * 0.5) / vec2f(outW, outH);
  let localPos = (pixelPos - cellStart) / cellSizePx;

  let cellColor = textureSample(inputTex, texSampler, clamp(cellCenter, vec2f(0.0), vec2f(1.0)));
  let brightness = dot(cellColor.rgb, vec3f(0.299, 0.587, 0.114));

  let remapped = pow(clamp(brightness, 0.0, 1.0), 1.0 - contrast * 0.8);
  let invertedBrightness = 1.0 - remapped;
  let numLevels = charSetLevels(charSet);
  let levelF = invertedBrightness * f32(numLevels);
  let level = i32(clamp(floor(levelF), 0.0, f32(numLevels - 1)));

  let coverage = glyphCoverage(charSet, level, localPos.x, localPos.y);

  var glyphRgb: vec3f;
  if (charColorMode == 0) {
    // Solid color mode: use user-picked glyph color
    glyphRgb = vec3f(glyphColorR, glyphColorG, glyphColorB) * glyphColorA;
  } else {
    // Image color mode: inherit cell image color
    glyphRgb = cellColor.rgb;
  }

  return vec4f(glyphRgb * coverage, origColor.a * coverage);
}
`,
    });
    frame.state.quad = device.createBuffer({
        size: 6 * 4 * 4,
        usage: GPUBufferUsage.VERTEX,
        mappedAtCreation: true,
    });
    new Float32Array(frame.state.quad.getMappedRange()).set([
        -1, -1, 0, 1,
        1, -1, 1, 1,
        -1, 1, 0, 0,
        -1, 1, 0, 0,
        1, -1, 1, 1,
        1, 1, 1, 0,
    ]);
    frame.state.quad.unmap();
    frame.state.uniformBuf = device.createBuffer({
        size: 48,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    frame.state.sampler = device.createSampler({
        magFilter: 'linear',
        minFilter: 'linear',
    });
}
export function render(device, frame) {
    if (frame.input == null) {
        return;
    }
    if (frame.state.pipelineFormat !== frame.output.format) {
        frame.state.pipeline = device.createRenderPipeline({
            layout: 'auto',
            vertex: {
                module: frame.state.shaderModule,
                entryPoint: 'vs_main',
                buffers: [{
                        arrayStride: 16,
                        attributes: [
                            { shaderLocation: 0, format: 'float32x2', offset: 0 },
                            { shaderLocation: 1, format: 'float32x2', offset: 8 },
                        ],
                    }],
            },
            fragment: {
                module: frame.state.shaderModule,
                entryPoint: 'fs_main',
                targets: [{ format: frame.output.format }],
            },
            primitive: { topology: 'triangle-list' },
        });
        frame.state.pipelineFormat = frame.output.format;
    }
    var cellSize = frame.params.cellSize;
    var contrast = frame.params.contrast;
    var charSet = frame.params.charSet;
    var charColorMode = frame.params.charColorMode;
    var glyphColor = frame.params.glyphColor;
    device.queue.writeBuffer(frame.state.uniformBuf, 0, new Float32Array([
        cellSize, contrast, charSet, charColorMode,
        glyphColor.r, glyphColor.g, glyphColor.b, glyphColor.a,
        frame.output.width, frame.output.height, 0.0, 0.0,
    ]));
    var bindGroup = device.createBindGroup({
        layout: frame.state.pipeline.getBindGroupLayout(0),
        entries: [
            { binding: 0, resource: { buffer: frame.state.uniformBuf } },
            { binding: 1, resource: frame.state.sampler },
            { binding: 2, resource: frame.input.createView() },
        ],
    });
    var encoder = device.createCommandEncoder();
    var pass = encoder.beginRenderPass({
        colorAttachments: [{
                view: frame.output.createView(),
                loadOp: 'clear',
                clearValue: { r: 0, g: 0, b: 0, a: 0 },
                storeOp: 'store',
            }],
    });
    pass.setPipeline(frame.state.pipeline);
    pass.setBindGroup(0, bindGroup);
    pass.setVertexBuffer(0, frame.state.quad);
    pass.draw(6);
    pass.end();
    device.queue.submit([encoder.finish()]);
}
defineProperties(Effect, {
    cellSize: {
        type: "number",
        label: "Cell Size",
        defaultValue: 10,
        control: "slider",
        min: 4,
        max: 32,
        step: 1,
        unit: "px",
    },
    contrast: {
        type: "number",
        label: "Contrast",
        defaultValue: 0.5,
        control: "slider",
        min: 0,
        max: 1,
        step: 0.01,
    },
    charSet: {
        type: "number",
        label: "Character Set",
        defaultValue: 0,
        control: "select",
        options: [
            { value: 0, label: "Standard" },
            { value: 1, label: "Blocks" },
            { value: 2, label: "Binary" },
            { value: 3, label: "Dots" },
            { value: 4, label: "Minimal" },
        ],
    },
    charColorMode: {
        type: "number",
        label: "Character Color",
        defaultValue: 0,
        control: "select",
        options: [
            { value: 0, label: "Solid Color" },
            { value: 1, label: "Image Color" },
        ],
    },
    glyphColor: {
        type: "color",
        label: "Glyph Color",
        defaultValue: { r: 1, g: 1, b: 1, a: 1 },
    },
});

export const manifest = {
  "name": "ASCII Art",
  "version": 2,
  "isAnimated": false,
  "usesMouse": false
}
