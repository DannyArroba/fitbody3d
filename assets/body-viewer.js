(() => {
  "use strict";

  // The model faces +Z. Its anatomical left appears on the viewer's right.
  const maleZones = {
    cuello: [0, 3.3, -0.027, 0.155, 0.143],
    hombros: [0, 2.94, -0.018, 0.742, 0.278],
    pecho: [0, 2.8, 0.005, 0.535, 0.328],
    bicepI: [0.654, 2.64, -0.025, 0.151, 0.145],
    bicepD: [-0.654, 2.64, -0.025, 0.151, 0.145],
    antebrazoI: [0.72, 2.39, -0.047, 0.134, 0.127],
    antebrazoD: [-0.72, 2.39, -0.047, 0.134, 0.127],
    cintura: [0, 2.27, -0.028, 0.386, 0.234],
    cadera: [0, 1.91, -0.058, 0.487, 0.304],
    musloI: [0.24, 1.62, -0.05, 0.235, 0.26],
    musloD: [-0.24, 1.62, -0.05, 0.235, 0.26],
    pantorrillaI: [0.25, 0.8, -0.107, 0.166, 0.178],
    pantorrillaD: [-0.25, 0.8, -0.107, 0.166, 0.178],
  };
  const femaleZones = {
    cuello: [0, 3.3, -0.027, 0.136, 0.143],
    hombros: [0, 2.94, -0.018, 0.632, 0.278],
    pecho: [0, 2.73, 0.032, 0.464, 0.391],
    bicepI: [0.556, 2.64, -0.025, 0.129, 0.145],
    bicepD: [-0.556, 2.64, -0.025, 0.129, 0.145],
    antebrazoI: [0.612, 2.39, -0.047, 0.115, 0.127],
    antebrazoD: [-0.612, 2.39, -0.047, 0.115, 0.127],
    cintura: [0, 2.27, -0.028, 0.337, 0.234],
    cadera: [0, 1.91, -0.058, 0.534, 0.313],
    musloI: [0.247, 1.62, -0.05, 0.249, 0.268],
    musloD: [-0.247, 1.62, -0.05, 0.249, 0.268],
    pantorrillaI: [0.23, 0.8, -0.107, 0.154, 0.178],
    pantorrillaD: [-0.23, 0.8, -0.107, 0.154, 0.178],
  };

  const models = {
    male: {
      zones: maleZones,
      mesh: window.fitBodyMeshData,
      reference: "./assets/body-reference.webp",
      label: "masculino",
    },
    female: {
      zones: femaleZones,
      mesh: window.fitBodyFemaleMeshData,
      reference: "./assets/body-reference-female.webp",
      label: "femenino",
    },
  };

  const vertexShader = `
    attribute vec3 position;
    attribute vec3 normal;
    uniform vec2 rotation;
    uniform vec2 aspect;
    uniform float scale;
    uniform mediump float isRing;
    varying vec3 world;
    varying vec3 facing;

    vec3 rotate(vec3 p) {
      vec3 upright = vec3(p.x * rotation.x + p.z * rotation.y,
                         p.y, p.z * rotation.x - p.x * rotation.y);
      return vec3(upright.x, upright.y * .9982 - upright.z * .06,
                            upright.y * .06 + upright.z * .9982);
    }

    void main() {
      world = position * mix(1.0 / 4096.0, 1.0, isRing);
      facing = rotate(normal);
      vec3 p = rotate(world - vec3(0.0, 1.98, 0.0));
      gl_Position = vec4(p.xy * scale * aspect, -.32 * p.z, 1.0);
    }`;

  const fragmentShader = `
    precision mediump float;
    varying vec3 world;
    varying vec3 facing;
    uniform mediump float isRing;
    uniform float female;

    void main() {
      if (isRing > .5) {
        gl_FragColor = vec4(.88, .98, .55, 1.0);
        return;
      }
      vec3 n = normalize(facing);
      float key = max(0.0, dot(n, normalize(vec3(-.53, .62, .68))));
      float fill = max(0.0, dot(n, normalize(vec3(.87, .18, -.2))));
      float rim = pow(1.0 - abs(n.z), 2.0);
      float hem = 1.41 + .045 * abs(world.x);
      float shorts = smoothstep(hem, hem + .008, world.y) *
                     (1.0 - smoothstep(2.095, 2.104, world.y)) *
                     (1.0 - smoothstep(.55, .60, abs(world.x)));
      vec3 clay = vec3(.72, .48, .35) * (.46 + .70 * key);
      clay += fill * vec3(.18, .21, .26) + rim * vec3(.13, .07, .04);
      float neck = mix(2.89, 3.03, smoothstep(.08, .26, abs(world.x)));
      float armhole = mix(.40, .37, smoothstep(2.65, 2.86, world.y));
      float top = female * smoothstep(2.49, 2.50, world.y) *
                  (1.0 - smoothstep(neck, neck + .01, world.y)) *
                  (1.0 - smoothstep(armhole, armhole + .012, abs(world.x)));
      vec3 fabricColor = mix(vec3(.15, .18, .18), vec3(.25, .19, .27), female);
      vec3 fabric = fabricColor * (.73 + .8 * key) +
                    fill * vec3(.09, .12, .10) + rim * vec3(.05, .07, .06);
      float seam = (1.0 - smoothstep(0.0, .007, abs(world.y - 2.064))) +
                   (1.0 - smoothstep(0.0, .006, abs(world.y - hem - .025)));
      vec3 topFabric = fabric + vec3(.14, .09, .11) * (.58 + key * .55);
      gl_FragColor = vec4(mix(mix(clay, fabric + seam * .045, shorts), topFabric, top), 1.0);
    }`;

  function createRenderer(canvas) {
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
    if (!gl || !window.fitBodyMeshData) throw new Error("El visor 3D no está disponible.");

    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertexShader],
      [gl.FRAGMENT_SHADER, fragmentShader],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);

    const pos = gl.getAttribLocation(program, "position");
    const norm = gl.getAttribLocation(program, "normal");
    const uniforms = Object.fromEntries(
      ["rotation", "aspect", "scale", "isRing", "female"].map((name) => [
        name,
        gl.getUniformLocation(program, name),
      ]),
    );
    const bindBuffer = (target, data) => {
      const buffer = gl.createBuffer();
      gl.bindBuffer(target, buffer);
      gl.bufferData(target, data, gl.STATIC_DRAW);
      return buffer;
    };
    const buffers = new Map();
    function getBuffers(type) {
      if (buffers.has(type)) return buffers.get(type);
      const bytes = Uint8Array.from(atob(models[type].mesh), (char) => char.charCodeAt(0));
      const header = new DataView(bytes.buffer);
      const vertices = header.getUint32(0, true);
      const positions = new Int16Array(bytes.buffer, 8, vertices * 3);
      const normals = new Int8Array(bytes.buffer, 8 + vertices * 6, vertices * 3);
      // Copy the index bytes since the quantized normals can end on an odd offset.
      const faces = new Uint16Array(bytes.buffer.slice(8 + vertices * 9));
      const modelBuffers = {
        position: bindBuffer(gl.ARRAY_BUFFER, positions),
        normal: bindBuffer(gl.ARRAY_BUFFER, normals),
        faces: bindBuffer(gl.ELEMENT_ARRAY_BUFFER, faces),
        count: header.getUint32(4, true),
      };
      buffers.set(type, modelBuffers);
      return modelBuffers;
    }
    const ringBuffer = gl.createBuffer();

    return (type, cos, sin, width, height, scale, target) => {
      const buffers = getBuffers(type);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(uniforms.rotation, cos, sin);
      gl.uniform2f(uniforms.aspect, 2 / width, 2 / height);
      gl.uniform1f(uniforms.scale, scale);
      gl.uniform1f(uniforms.isRing, 0);
      gl.uniform1f(uniforms.female, type === "female" ? 1 : 0);
      gl.enableVertexAttribArray(pos);
      gl.enableVertexAttribArray(norm);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers.position);
      gl.vertexAttribPointer(pos, 3, gl.SHORT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers.normal);
      gl.vertexAttribPointer(norm, 3, gl.BYTE, true, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.faces);
      gl.drawElements(gl.TRIANGLES, buffers.count, gl.UNSIGNED_SHORT, 0);

      if (target) {
        const [x, y, z, rx, rz] = target;
        const steps = 96;
        const ring = new Float32Array((steps + 1) * 6);
        for (let i = 0; i <= steps; i++) {
          const bearing = (i * 2 * Math.PI) / steps;
          const px = x + rx * Math.cos(bearing);
          const pz = z + rz * Math.sin(bearing);
          ring.set([px, y - 0.014, pz, px, y + 0.014, pz], i * 6);
        }
        gl.uniform1f(uniforms.isRing, 1);
        gl.disableVertexAttribArray(norm);
        gl.bindBuffer(gl.ARRAY_BUFFER, ringBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, ring, gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(pos, 3, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, (steps + 1) * 2);
      }
    };
  }

  window.createBodyViewer = function createBodyViewer({
    canvas,
    mesh,
    fallback,
    hint,
    front,
    back,
    reset,
    type,
    zoomIn,
    zoomOut,
    rotation,
    onSelect,
  }) {
    const ctx = canvas.getContext("2d");
    let drawMesh;
    let width = 0,
      height = 0,
      angle = 0,
      zoom = 1,
      selected = "cintura";
    let frame = 0,
      drag = null,
      hotspots = [];

    const modelKey = "fitbody3d-model-v1";
    try {
      type.value = localStorage.getItem(modelKey) === "female" ? "female" : "male";
    } catch {
      type.value = "male";
    }

    function updateReference() {
      const { reference, label } = models[type.value];
      const image = fallback.querySelector("img");
      image.src = reference;
      image.alt = `Vista frontal del modelo corporal ${label}`;
    }

    type.addEventListener("change", () => {
      try {
        localStorage.setItem(modelKey, type.value);
      } catch {
        // The selector remains usable when browser storage is unavailable.
      }
      if (drawMesh) schedule();
      else updateReference();
    });

    function showFallback() {
      drawMesh = null;
      updateReference();
      canvas.hidden = mesh.hidden = hint.hidden = true;
      fallback.classList.remove("hidden");
      [front, back, reset, zoomIn, zoomOut].forEach((control) => (control.disabled = true));
    }

    try {
      drawMesh = createRenderer(mesh);
    } catch {
      showFallback();
      return { select() {} };
    }
    mesh.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      showFallback();
    });

    function draw() {
      frame = 0;
      if (!width || !height || !drawMesh) return;
      const scale = Math.min(width / 2.5, height / 4.26) * zoom;
      const cos = Math.cos(angle),
        sin = Math.sin(angle);
      const { zones } = models[type.value];
      drawMesh(type.value, cos, sin, width, height, scale, zones[selected]);
      ctx.clearRect(0, 0, width, height);
      hotspots = Object.entries(zones).map(([key, [x, y, z, rx, rz]]) => {
        const rotatedX = x * cos + z * sin;
        const rotatedZ = z * cos - x * sin + Math.hypot(rx * sin, rz * cos) + 0.018;
        return {
          key,
          x: width / 2 + rotatedX * scale,
          y: height / 2 - ((y - 1.98) * 0.9982 - rotatedZ * 0.06) * scale,
        };
      });
      for (const point of hotspots) {
        const active = point.key === selected;
        ctx.beginPath();
        ctx.arc(point.x, point.y, active ? 5 : 3.3, 0, 2 * Math.PI);
        ctx.fillStyle = active ? "#e3f793" : "#f7dbc4";
        ctx.strokeStyle = "#232721";
        ctx.lineWidth = 1.5;
        ctx.fill();
        ctx.stroke();
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height || (rect.width === width && rect.height === height)) return;
      width = rect.width;
      height = rect.height;
      const density = Math.min(devicePixelRatio, 2);
      for (const layer of [mesh, canvas]) {
        layer.width = Math.round(width * density);
        layer.height = Math.round(height * density);
      }
      ctx.setTransform(density, 0, 0, density, 0, 0);
      schedule();
    }

    function turn(value) {
      angle = value % (Math.PI * 2);
      rotation.textContent = `${(Math.round((angle * 180) / Math.PI) + 360) % 360}°`;
      const isFront = Math.cos(angle) >= 0;
      front.classList.toggle("active", isFront);
      front.setAttribute("aria-pressed", isFront);
      back.classList.toggle("active", !isFront);
      back.setAttribute("aria-pressed", !isFront);
      schedule();
    }

    function zoomBy(delta) {
      zoom = Math.max(0.8, Math.min(1.55, zoom + delta));
      zoomOut.disabled = zoom <= 0.8;
      zoomIn.disabled = zoom >= 1.55;
      schedule();
    }

    front.onclick = () => turn(0);
    back.onclick = () => turn(Math.PI);
    reset.onclick = () => {
      zoom = 1;
      zoomBy(0);
      turn(0);
    };
    zoomOut.onclick = () => zoomBy(-0.12);
    zoomIn.onclick = () => zoomBy(0.12);
    canvas.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, start: event.clientX, moved: false };
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener("pointermove", (event) => {
      if (drag?.id !== event.pointerId) return;
      if (Math.abs(event.clientX - drag.start) > 6) drag.moved = true;
      if (!drag.moved) return;
      turn(angle + (event.clientX - drag.x) * 0.012);
      drag.x = event.clientX;
    });
    canvas.addEventListener("pointerup", (event) => {
      if (drag?.id !== event.pointerId) return;
      const moved = drag.moved;
      drag = null;
      if (moved) return;
      const rect = canvas.getBoundingClientRect();
      const nearby = hotspots
        .map((point) => ({
          key: point.key,
          distance: Math.hypot(event.clientX - rect.left - point.x, event.clientY - rect.top - point.y),
        }))
        .sort((a, b) => a.distance - b.distance)[0];
      if (nearby?.distance < 16) onSelect(nearby.key);
    });
    canvas.addEventListener("lostpointercapture", () => {
      drag = null;
    });
    canvas.addEventListener("keydown", (event) => {
      const actions = {
        ArrowLeft: () => turn(angle - 0.18),
        ArrowRight: () => turn(angle + 0.18),
        "+": () => zoomBy(0.12),
        "-": () => zoomBy(-0.12),
      };
      if (!Object.hasOwn(actions, event.key)) return;
      event.preventDefault();
      actions[event.key]();
    });
    new ResizeObserver(resize).observe(canvas);
    resize();

    return {
      select(key) {
        selected = key;
        schedule();
      },
    };
  };
})();
