/* Live visuals: WebGL aurora shader, cursor glow, spotlight cards, tilt, magnetic buttons,
   split-text, counters, scroll progress and the hero machine stage. Respects reduced motion. */
(function () {
  'use strict';
  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = window.matchMedia('(pointer: fine)').matches;
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------------- WebGL aurora ---------------- */
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = [
    'precision mediump float;',
    'uniform vec2 r;uniform float t;uniform vec2 m;uniform float k;',
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    ' return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
    'float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}',
    'void main(){',
    ' vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.)*1.6;',
    ' float tt=t*.045;',
    ' vec2 q=vec2(fbm(p+tt),fbm(p+vec2(5.2,1.3)-tt));',
    ' vec2 w=vec2(fbm(p+3.*q+vec2(1.7,9.2)+tt*1.3),fbm(p+3.*q+vec2(8.3,2.8)-tt));',
    ' float f=fbm(p+2.6*w);',
    ' float md=1.-smoothstep(0.,.75,distance(uv,m));',
    ' vec3 navy=vec3(.022,.008,.055);vec3 deep=vec3(.075,.025,.17);vec3 blue=vec3(.36,.20,.78);',
    ' vec3 mar=vec3(.46,.10,.72);vec3 rose=vec3(.95,.25,.42);',
    ' vec3 c=mix(navy,deep,smoothstep(.2,.8,f));',
    ' c=mix(c,blue,smoothstep(.55,.95,w.x)*.55);',
    ' c=mix(c,mar,smoothstep(.45,.9,q.y*f*1.6)*.85);',
    ' c+=rose*pow(smoothstep(.62,1.,f*w.y*1.5),2.)*.55;',
    ' c+=mix(blue,rose,.5)*md*.18;',
    ' float vig=smoothstep(1.25,.25,distance(uv,vec2(.55,.5)));',
    ' c*=mix(.55,1.,vig);c*=k;',
    ' c+=(h(gl_FragCoord.xy+t)-.5)*.025;',
    ' gl_FragColor=vec4(c,1.);}'
  ].join('\n');

  function shader(canvas) {
    if (REDUCED || !FINE) { canvas.classList.add('is-fallback'); return; }
    var gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) { canvas.classList.add('is-fallback'); return; }
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { canvas.classList.add('is-fallback'); return; }
    gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uM = gl.getUniformLocation(pr, 'm'), uK = gl.getUniformLocation(pr, 'k');
    var soft = canvas.getAttribute('data-shader') === 'soft';
    var scale = soft ? 0.35 : 0.5;
    var mx = 0.7, my = 0.6, tx = 0.7, ty = 0.6, visible = false, raf = 0, t0 = performance.now() - Math.random() * 40000;
    function size() {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = Math.max(2, Math.round(w * scale)); canvas.height = Math.max(2, Math.round(h * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    function draw(now) {
      mx += (tx - mx) * 0.04; my += (ty - my) * 0.04;
      gl.uniform2f(uR, canvas.width, canvas.height);
      gl.uniform1f(uT, (now - t0) / 1000);
      gl.uniform2f(uM, mx, my);
      gl.uniform1f(uK, soft ? 0.8 : 1.0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    function loop(now) { draw(now); raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0; }
    size(); draw(performance.now() + 12000);
    canvas.classList.add('is-ready');
    window.addEventListener('resize', size);
    if (FINE) window.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width; ty = 1 - (e.clientY - r.top) / r.height;
    }, { passive: true });
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    }).observe(canvas);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && visible && !raf) raf = requestAnimationFrame(loop); });
  }

  /* ---------------- split text ---------------- */
  function split(el) {
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            var o = document.createElement('span'); o.className = 'w';
            var i = document.createElement('span'); i.className = 'wi'; i.textContent = w;
            o.appendChild(i); frag.appendChild(o);
          });
          c.parentNode.replaceChild(frag, c);
        } else if (c.nodeType === 1) walk(c);
      });
    };
    walk(el);
    $$('.wi', el).forEach(function (w, i) { w.style.transitionDelay = (i * 45) + 'ms'; });
    el.classList.add('is-split');
  }

  /* ---------------- counters ---------------- */
  function count(el) {
    var end = parseFloat(el.getAttribute('data-count')), nosep = el.hasAttribute('data-nosep');
    var fmt = function (v) { v = Math.round(v); return nosep ? String(v) : v.toLocaleString('en-US'); };
    if (REDUCED) { el.textContent = fmt(end); return; }
    var start = nosep ? end - 25 : 0, t0 = performance.now(), d = 1600;
    (function step(now) {
      var p = Math.min(1, (now - t0) / d); p = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(start + (end - start) * p);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------------- hero stage ---------------- */
  function stage(root) {
    var data; try { data = JSON.parse(root.querySelector('[data-stage-json]').textContent); } catch (e) { return; }
    var imgs = $$('[data-stage-img]', root), dots = $$('[data-stage-dot]', root);
    var metric = root.querySelector('[data-stage-metric]'), unit = root.querySelector('[data-stage-unit]'),
        label = root.querySelector('[data-stage-label]'), chips = root.querySelector('[data-stage-chips]'),
        name = root.querySelector('[data-stage-name]'), quick = root.querySelector('[data-stage-quick]');
    var i = 0, timer = 0, anim = 0;
    function tick(to) {
      cancelAnimationFrame(anim);
      if (REDUCED) { metric.textContent = to.toLocaleString('en-US'); return; }
      var t0 = performance.now();
      (function s(now) {
        var p = Math.min(1, (now - t0) / 1300); p = 1 - Math.pow(1 - p, 3);
        metric.textContent = Math.round(to * p).toLocaleString('en-US');
        if (p < 1) anim = requestAnimationFrame(s);
      })(t0);
    }
    function show(n) {
      i = (n + data.length) % data.length; var d = data[i];
      var image = imgs[i];
      function activate() {
        imgs.forEach(function (im, k) { im.classList.toggle('is-on', k === i); });
      }
      if (!image.getAttribute('src')) {
        image.setAttribute('src', image.getAttribute('data-src'));
        image.addEventListener('load', function () {
          if (image === imgs[i]) activate();
        }, { once: true });
      }
      if (image.complete && image.naturalWidth) activate();
      dots.forEach(function (b, k) { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      unit.textContent = d.unit; label.textContent = d.label; name.textContent = d.name;
      quick.setAttribute('data-quick', d.id);
      chips.innerHTML = ''; d.chips.forEach(function (c, k) { var s = document.createElement('span'); s.textContent = c; s.style.animationDelay = (k * 0.35) + 's'; chips.appendChild(s); });
      root.classList.remove('is-scan'); void root.offsetWidth; root.classList.add('is-scan');
      tick(d.metric);
    }
    function auto() { clearInterval(timer); if (!REDUCED) timer = setInterval(function () { show(i + 1); }, 5200); }
    dots.forEach(function (b, k) { b.addEventListener('click', function () { show(k); auto(); }); });
    root.addEventListener('mouseenter', function () { clearInterval(timer); });
    root.addEventListener('mouseleave', auto);
    show(0); auto();
  }

  document.addEventListener('DOMContentLoaded', function () {
    $$('canvas[data-shader]').forEach(shader);
    $$('[data-split]').forEach(split);
    $$('[data-stage]').forEach(stage);

    /* reveal + split + counters */
    var targets = $$('[data-reveal], [data-split], [data-count]');
    $$('[data-reveal]').forEach(function (el) { var d = el.getAttribute('data-delay'); if (d) el.style.setProperty('--d', d + 'ms'); });
    var fire = function (el) {
      if (el.classList.contains('in')) return;
      el.classList.add('in');
      if (el.hasAttribute('data-count')) count(el);
    };
    if (REDUCED || !('IntersectionObserver' in window)) targets.forEach(fire);
    else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { fire(e.target); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
      targets.forEach(function (el) { io.observe(el); });
      setTimeout(function () { targets.forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight) fire(el); }); }, 2000);
    }

    /* scroll progress */
    var bar = document.querySelector('[data-progress]');
    var onScroll = function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')';
    };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    if (REDUCED || !FINE) return;

    /* cursor glow + spotlight */
    var glow = document.querySelector('[data-cursor]'), gx = innerWidth / 2, gy = innerHeight / 2, cx = gx, cy = gy, moving = false;
    window.addEventListener('pointermove', function (e) {
      gx = e.clientX; gy = e.clientY;
      if (!moving) { moving = true; requestAnimationFrame(follow); }
      var s = e.target.closest && e.target.closest('.spotlight');
      if (s) { var r = s.getBoundingClientRect(); s.style.setProperty('--mx', (e.clientX - r.left) + 'px'); s.style.setProperty('--my', (e.clientY - r.top) + 'px'); }
    }, { passive: true });
    function follow() {
      cx += (gx - cx) * 0.14; cy += (gy - cy) * 0.14;
      if (glow) glow.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      if (Math.abs(gx - cx) + Math.abs(gy - cy) > 0.5) requestAnimationFrame(follow); else moving = false;
    }
    document.body.classList.add('has-cursor');

    /* 3D tilt */
    $$('[data-tilt]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(1100px) rotateY(' + (x * 7) + 'deg) rotateX(' + (-y * 6) + 'deg)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });

    /* magnetic buttons */
    $$('[data-magnetic]').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.18) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.28) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  });
})();
