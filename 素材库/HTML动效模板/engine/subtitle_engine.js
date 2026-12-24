/* ==========================================================================
   公共字幕动画库 SubtitleEngine（剪映流 / 本地流 共用）
   - 动画与排版节奏 = 本文件（两条流完全一致）
   - 颜色 / 字体 / 描边 / 阴影 / 字号 / 位置 = 各风格 tokens.css 中的 --sub-* 变量
   - 扩充方式：SubtitleEngine.registerMode(name, fn) / registerAnim(name, fn) / registerKwAnim(name, fn)
     新增后在 经验文档/HTML动效与视觉规范.md「字幕模式清单」登记一行即可
   ========================================================================== */
(function (global) {
  "use strict";

  /* ---------- 基础工具 ---------- */
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const Ease = {
    outCubic: (x) => 1 - Math.pow(1 - clamp01(x), 3),
    outQuart: (x) => 1 - Math.pow(1 - clamp01(x), 4),
    outBack: (x, c1 = 1.6) => {
      const t = clamp01(x);
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },
  };

  /* ---------- 注入公共 CSS（只含几何，不含颜色） ---------- */
  const BASE_CSS = `
  .se-zone{position:absolute;left:var(--sub-safe-x,72px);right:var(--sub-safe-x,72px);
    top:var(--sub-zone-top,1310px);height:var(--sub-zone-h,220px);display:flex;flex-direction:column;
    justify-content:flex-start;padding-top:10px;pointer-events:none;z-index:var(--sub-z,70);}
  .se-layer{width:100%;position:relative;display:flex;flex-direction:column;}
  .se-line{font-weight:var(--sub-weight,900);line-height:1.18;letter-spacing:0.02em;max-width:100%;
    padding-bottom:18px;word-break:keep-all;paint-order:stroke fill;will-change:transform,opacity,clip-path,filter;}
  .se-kw{display:inline-block;position:relative;margin:0 3px;paint-order:stroke fill;}
  .se-kw-box{display:inline-block;padding:2px 16px 6px;border-radius:var(--sub-box-radius,8px);
    margin:0 5px;-webkit-text-stroke:0 !important;text-shadow:none !important;vertical-align:baseline;}
  .se-kw-marker{position:relative;z-index:1;color:#FFFFFF !important;}
  .se-kw-marker::after{content:"";position:absolute;left:-2px;right:-2px;bottom:-5px;height:10px;
    background:var(--se-marker,#5B3DF5);z-index:-1;border-radius:var(--sub-marker-radius,99px);
    transform-origin:left center;transform:scaleX(var(--se-mp,1));}
  .se-tag-grid{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:18px 22px;padding:8px 10px;}
  .se-tag{font-weight:900;font-size:var(--sub-size-base,52px);padding:12px 30px;letter-spacing:0.04em;will-change:transform,opacity;
    border-radius:var(--sub-tag-radius,6px);}
  .se-scrim{position:absolute;left:0;right:0;bottom:0;height:var(--sub-scrim-h,800px);
    background:var(--sub-scrim,none);pointer-events:none;}
  `;
  function injectCss() {
    if (document.getElementById("se-base-css")) return;
    const st = document.createElement("style");
    st.id = "se-base-css";
    st.textContent = BASE_CSS;
    document.head.appendChild(st);
  }

  /* ---------- 读取风格 Token（--sub-*），支持旧版 JSON theme 覆盖 ---------- */
  function readTokens(el, override) {
    const cs = getComputedStyle(el);
    const g = (n, d) => {
      const v = cs.getPropertyValue(n).trim();
      return v || d;
    };
    const num = (n, d) => {
      const v = parseFloat(g(n, ""));
      return isNaN(v) ? d : v;
    };
    const tk = {
      font: g("--sub-font", "'PingFang SC', sans-serif"),
      color: g("--sub-color", "#FFFFFF"),
      lightColor: g("--sub-color-light", "#14161B"),
      accent: g("--sub-accent", "#FFE169"),
      danger: g("--sub-danger", "#FF6B35"),
      gold: g("--sub-gold", "#FFE169"),
      lightAccent: g("--sub-accent-light", "#D93025"),
      lightGold: g("--sub-gold-light", "#B88212"),
      stroke: g("--sub-stroke", ""),
      shadow: g("--sub-shadow", "0 6px 20px rgba(0,0,0,.68)"),
      lightShadow: g("--sub-shadow-light", "0 2px 8px rgba(20,22,27,.08)"),
      marker: g("--sub-marker", "rgba(255,59,48,.72)"),
      markerDanger: g("--sub-marker-danger", ""),
      markerLight: g("--sub-marker-light", "rgba(217,48,37,.24)"),
      tagText: g("--sub-tag-text", "#14161B"),
      tagTextLight: g("--sub-tag-text-light", "#FFFFFF"),
      tagShadow: g("--sub-tag-shadow", "0 10px 26px rgba(0,0,0,.45)"),
      boxBg: g("--sub-box-bg", ""),
      defaultKwAnim: g("--sub-default-kw-anim", ""),
      sizeBase: num("--sub-size-base", 52),
      sizeKw: num("--sub-size-kw", 76),
      sizeKinetic: num("--sub-size-kinetic", 94),
    };
    tk.markerDanger = tk.markerDanger || tk.marker;
    // 旧版 tpl_subtitles JSON theme 字段兼容（脚本01–06 老配置仍可重渲）
    const o = override || {};
    const map = {
      fontFamily: "font", darkTextColor: "color", lightTextColor: "lightColor",
      accentColor: "accent", dangerColor: "danger", goldColor: "gold",
      lightAccentColor: "lightAccent", stroke: "stroke", darkShadow: "shadow",
      lightShadow: "lightShadow", baseSize: "sizeBase", kwSize: "sizeKw",
      kineticSize: "sizeKinetic",
    };
    for (const [k, v] of Object.entries(map)) if (o[k] !== undefined) tk[v] = o[k];
    return tk;
  }

  /* ---------- 整行入场动画注册表（line anims） ---------- */
  const ANIMS = {};
  function registerAnim(name, fn) { ANIMS[name] = fn; }

  registerAnim("pop", (el, lt) => {
    const p = clamp01(lt / 0.22), eb = Ease.outBack(p);
    el.style.opacity = String(clamp01(p * 2.2));
    el.style.transform = `translateY(${(1 - eb) * 26}px) scale(${0.92 + 0.08 * eb})`;
  });
  registerAnim("slam", (el, lt) => {
    const p = clamp01(lt / 0.22), ec = Ease.outCubic(p);
    el.style.opacity = String(clamp01(p * 2.5));
    el.style.transform = `scale(${1.38 - 0.38 * ec})`;
  });
  registerAnim("wipe", (el, lt) => {
    const ec = Ease.outCubic(lt / 0.22);
    el.style.opacity = "1";
    el.style.clipPath = `inset(0 ${(1 - ec) * 100}% 0 0)`;
  });
  // 新增：景深对焦（与 A3 片尾同语言）
  registerAnim("blur_in", (el, lt) => {
    const ec = Ease.outCubic(lt / 0.3);
    el.style.opacity = String(ec);
    el.style.transform = `scale(${1.06 - 0.06 * ec})`;
    el.style.filter = `blur(${(1 - ec) * 6}px)`;
  });
  // 已定新增：印章干脆重落（短结论 0.14s 砸下 + 极微回弹）
  registerAnim("stamp_drop", (el, lt) => {
    const p = Ease.outCubic(lt / 0.14);
    const bounce = lt > 0.14 && lt < 0.24 ? Math.sin((lt - 0.14) * Math.PI * 10) * 3 : 0;
    el.style.opacity = String(clamp01(lt / 0.05));
    el.style.transform = `scale(${1.65 - 0.65 * p}) translateY(${bounce.toFixed(1)}px)`;
  });
  // 已定新增：字距收拢聚焦（tracking_snap）
  registerAnim("tracking_snap", (el, lt) => {
    const p = Ease.outCubic(lt / 0.28);
    el.style.opacity = String(clamp01(lt / 0.12));
    el.style.letterSpacing = ((1 - p) * 18).toFixed(1) + "px";
  });
  registerAnim("marker", ANIMS.pop); // marker 是关键词动画，整行用 pop 入场

  /* ---------- 关键词动画注册表（kw anims） ---------- */
  const KW_ANIMS = {};
  function registerKwAnim(name, fn) { KW_ANIMS[name] = fn; }
  registerKwAnim("marker", (span, lp, ctx) => {
    span.classList.add("se-kw-marker");
    span.style.setProperty("--se-mp", String(Ease.outCubic((lp - 0.15) / 0.55)));
    span.style.setProperty("--se-marker",
      ctx.light ? ctx.tk.markerLight : (ctx.accentKey === "danger" ? ctx.tk.markerDanger : ctx.tk.marker));
  });
  // 新增：关键词二次重击（字先到，关键词晚 0.12s 砸下）
  registerKwAnim("kw_slam", (span, lp) => {
    const p = clamp01((lp - 0.25) / 0.5);
    span.style.opacity = String(clamp01(p * 3));
    span.style.transform = `scale(${1.5 - 0.5 * Ease.outCubic(p)})`;
  });
  // 已定新增：关键词实色高光块弹出（仅显式指定 kwAnim:"box_highlight" 时生效，绝不与下划线叠加）
  // 已定新增：SVG 手绘弧线笔触划过（wave_underline_svg）
  registerKwAnim("wave_underline_svg", (span, lp, ctx) => {
    const p = Ease.outCubic((lp - 0.12) / 0.55);
    const off = ((1 - p) * 240).toFixed(1);
    const col = ctx.accentKey === "danger" ? ctx.tk.danger : (ctx.tk.boxBg || ctx.tk.accent);
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 220 22");
    svg.style.cssText = "position:absolute;left:-4px;bottom:-14px;width:calc(100% + 8px);height:18px;overflow:visible;pointer-events:none;";
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M4 15 Q 110 2, 216 12");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", col);
    path.setAttribute("stroke-width", "6");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-dasharray", "240");
    path.setAttribute("stroke-dashoffset", off);
    svg.appendChild(path);
    span.appendChild(svg);
  });
  // 已定新增：多层立体错位叠影字（kinetic_shadow_layer）
  registerKwAnim("kinetic_shadow_layer", (span, lp, ctx) => {
    const p = Ease.outBack(lp / 0.6);
    const d1 = (4 * p).toFixed(1), d2 = (9 * p).toFixed(1);
    const col = ctx.accentKey === "danger" ? ctx.tk.danger : (ctx.tk.boxBg || ctx.tk.accent);
    span.style.color = "#FFFFFF";
    span.style.textShadow = `${d1}px ${d1}px 0 ${col}, ${d2}px ${d2}px 0 rgba(108,77,255,0.35), ${ctx.tk.shadow}`;
  });
  // 保留：关键词轻弹呼吸缩放
  registerKwAnim("kw_pulse", (span, lp) => {
    const p = clamp01((lp - 0.1) / 0.6);
    const bump = Math.sin(p * Math.PI) * 0.14;
    span.style.transform = `scale(${(1 + bump).toFixed(3)})`;
  });

  /* ---------- 富文本：普通字 + 放大变色关键词 ---------- */
  function resolveAccent(key, light, tk) {
    if (light) return key === "gold" ? tk.lightGold : tk.lightAccent;
    if (key === "danger") return tk.danger;
    if (key === "gold") return tk.gold;
    return tk.accent;
  }
  function buildRich(text, highlight, accentKey, kwSize, ctx, kwAnim, lp) {
    const frag = document.createDocumentFragment();
    const hls = (Array.isArray(highlight) ? highlight : [highlight]).filter((h) => h && text.includes(h));
    if (!hls.length) { frag.appendChild(document.createTextNode(text)); return frag; }
    // 按出现顺序切分
    const marks = hls.map((h) => ({ h, i: text.indexOf(h) })).sort((a, b) => a.i - b.i);
    let cur = 0;
    for (const { h, i } of marks) {
      if (i < cur) continue;
      if (i > cur) frag.appendChild(document.createTextNode(text.slice(cur, i)));
      const span = document.createElement("span");
      span.className = "se-kw";
      span.textContent = h;
      span.style.color = resolveAccent(accentKey, ctx.light, ctx.tk);
      span.style.fontSize = kwSize + "px";
      const fn = KW_ANIMS[kwAnim];
      if (fn) fn(span, lp, { ...ctx, accentKey });
      frag.appendChild(span);
      cur = i + h.length;
    }
    if (cur < text.length) frag.appendChild(document.createTextNode(text.slice(cur)));
    return frag;
  }

  function safeSizes(text, hasKw, tk) {
    if (tk._hero) {
      const len = Math.max(1, text.length);
      const fit = Math.floor(900 / len);
      const s = Math.min(tk.sizeKinetic, Math.max(58, fit));
      return { base: s, kw: s };
    }
    const len = text.length;
    let base = tk.sizeBase, kw = tk.sizeKw;
    if (len >= 12) { base = Math.min(base, 48); kw = Math.min(kw, 68); }
    else if (len >= 9 && hasKw) { base = Math.min(base, 52); kw = Math.min(kw, 76); }
    return { base, kw };
  }

  function makeLine(ctx, ln, opts) {
    const { tk, light } = ctx;
    const el = document.createElement("div");
    el.className = "se-line";
    el.style.color = light ? tk.lightColor : tk.color;
    el.style.textShadow = light ? tk.lightShadow : tk.shadow;
    if (tk.stroke && !light) el.style.webkitTextStroke = tk.stroke;
    el.style.fontSize = opts.size + "px";
    if (opts.align) el.style.textAlign = opts.align;
    const hl = ln.highlight || ln.danger;
    const acc = ln.accent || (ln.danger && !ln.highlight ? "danger" : (opts.accent || "accent"));
    const kwAnim = ln.kwAnim || (opts.anim === "marker" ? "marker" : (opts.kwAnim || tk.defaultKwAnim));
    el.appendChild(buildRich(ln.text, hl, acc,
      opts.kw, ctx, kwAnim, clamp01(opts.lt / (opts.kwDur || 0.3))));
    (ANIMS[opts.anim] || ANIMS.pop)(el, opts.lt);
    return el;
  }

  /* ---------- 模式注册表（modes） ---------- */
  const MODES = {};
  function registerMode(name, fn) { MODES[name] = fn; }

  // 公共辅助：把一段文本按 highlight/danger 切分并逐字渲染到回调（兼容多行、kwAnim、lightRanges）
  function renderCharLine(ctx, ln, baseAt, opts, perCharFn) {
    const { base, kw } = safeSizes(ln.text, !!(ln.highlight || ln.danger), ctx.tk);
    const el = document.createElement("div");
    el.className = "se-line";
    el.style.textAlign = opts.align || "center";
    el.style.fontSize = base + "px";
    el.style.color = ctx.light ? ctx.tk.lightColor : ctx.tk.color;
    el.style.textShadow = ctx.light ? ctx.tk.lightShadow : ctx.tk.shadow;
    if (ctx.tk.stroke && !ctx.light) el.style.webkitTextStroke = ctx.tk.stroke;
    const hlRaw = ln.highlight || ln.danger;
    const hls = (Array.isArray(hlRaw) ? hlRaw : [hlRaw]).filter((h) => h && ln.text.includes(h));
    const marks = hls.map((h) => ({ h, i: ln.text.indexOf(h) })).sort((a, b) => a.i - b.i);
    const accKey = ln.accent || (ln.danger && !ln.highlight ? "danger" : "accent");
    const kwAnim = ln.kwAnim || ctx.tk.defaultKwAnim;
    const len = Math.max(1, ln.text.length);
    const step = Number(ln.charStep || opts.charStep || Math.min(0.065, Math.max(0.036, 0.55 / len)));

    const appendChars = (parent, str, offset, isKw) => {
      [...str].forEach((ch, ci) => {
        const idx = offset + ci;
        const chAt = (Array.isArray(ln.charTimes) && ln.charTimes[idx] !== undefined)
          ? Number(ln.charTimes[idx])
          : baseAt + idx * step;
        parent.appendChild(perCharFn({ ch, idx, chAt, isKw, step, len, accKey }));
      });
    };

    let cur = 0;
    for (const { h, i } of marks) {
      if (i < cur) continue;
      if (i > cur) appendChars(el, ln.text.slice(cur, i), cur, false);
      const kwSpan = document.createElement("span");
      kwSpan.className = "se-kw";
      kwSpan.style.color = resolveAccent(accKey, ctx.light, ctx.tk);
      kwSpan.style.fontSize = kw + "px";
      appendChars(kwSpan, h, i, true);
      const kwAt = (Array.isArray(ln.charTimes) && ln.charTimes[i] !== undefined)
        ? Number(ln.charTimes[i])
        : baseAt + i * step;
      const fn = KW_ANIMS[kwAnim];
      if (fn && opts.t >= kwAt) fn(kwSpan, clamp01((opts.t - kwAt) / 0.35), { ...ctx, accentKey: accKey });
      el.appendChild(kwSpan);
      cur = i + h.length;
    }
    if (cur < ln.text.length) appendChars(el, ln.text.slice(cur), cur, false);
    return { el, len, step };
  }

  registerMode("flash_relay", (ctx, cue, t, layer) => {
    layer.style.gap = "14px";
    layer.style.alignItems = "center";
    (cue.lines || []).forEach((ln, idx) => {
      const at = ln.at ?? cue.start + idx * 0.4;
      if (t < at) return;
      const { base, kw } = safeSizes(ln.text, !!(ln.highlight || ln.danger), ctx.tk);
      layer.appendChild(makeLine(ctx, ln, { size: base, kw, align: "center",
        anim: ln.anim || cue.anim || "pop", lt: t - at, kwDur: 0.28 }));
    });
  });
  registerMode("staggered", (ctx, cue, t, layer) => {
    layer.style.gap = "16px";
    cue.lines.slice(0, 2).forEach((ln, idx) => {
      const at = ln.at ?? cue.start + idx * 0.4;
      if (t < at) return;
      const { base, kw } = safeSizes(ln.text, !!(ln.highlight || ln.danger), ctx.tk);
      const el = makeLine(ctx, ln, { size: base, kw, align: idx === 0 ? "left" : "right",
        anim: ln.anim || cue.anim || (idx === 1 ? "slam" : "pop"), lt: t - at, kwDur: 0.32 });
      el.style.maxWidth = "84%";
      el.style.alignSelf = idx === 0 ? "flex-start" : "flex-end";
      layer.appendChild(el);
    });
  });
  // 已定新增：上下巨型数字冲击（lines[0] 为超大数字，lines[1] 为精炼结论）
  registerMode("counter_punch", (ctx, cue, t, layer) => {
    layer.style.alignItems = "center";
    layer.style.gap = "10px";
    const numLn = cue.lines[0]; if (!numLn) return;
    const lt0 = t - (numLn.at ?? cue.start);
    const p0 = Ease.outBack(lt0 / 0.24);
    const nEl = document.createElement("div");
    nEl.className = "se-line";
    nEl.style.fontSize = Math.round(ctx.tk.sizeKinetic * 1.15) + "px";
    nEl.style.color = resolveAccent(numLn.accent || "accent", ctx.light, ctx.tk);
    nEl.style.textShadow = ctx.tk.shadow;
    if (ctx.tk.stroke && !ctx.light) nEl.style.webkitTextStroke = ctx.tk.stroke;
    nEl.style.opacity = String(clamp01(lt0 / 0.10));
    nEl.style.transform = `scale(${0.76 + 0.24 * p0})`;
    nEl.textContent = numLn.text;
    layer.appendChild(nEl);
    if (cue.lines[1]) {
      const subAt = cue.lines[1].at ?? cue.start + 0.32;
      if (t >= subAt) {
        const lt1 = t - subAt;
        const p1 = Ease.outCubic(lt1 / 0.22);
        const sEl = makeLine(ctx, cue.lines[1], { size: ctx.tk.sizeBase, kw: ctx.tk.sizeKw, align: "center", anim: "pop", lt: lt1 });
        sEl.style.opacity = String(p1);
        layer.appendChild(sEl);
      }
    }
  });
  // 新增 1：逐字景深对焦（char_blur_focus · 默认推荐）
  registerMode("char_blur_focus", (ctx, cue, t, layer) => {
    layer.style.gap = "14px";
    layer.style.alignItems = "center";
    (cue.lines || []).forEach((ln, lineIdx) => {
      const baseAt = ln.at ?? cue.start + lineIdx * 0.45;
      if (t < baseAt) return;
      const { el } = renderCharLine(ctx, ln, baseAt, { t, align: ln.align || "center" }, ({ ch, chAt }) => {
        const sp = document.createElement("span");
        sp.style.display = "inline-block";
        sp.style.willChange = "transform,opacity,filter";
        const lt = t - chAt;
        if (lt < 0) sp.style.opacity = "0";
        else {
          const p = Ease.outCubic(lt / 0.24);
          sp.style.opacity = p.toFixed(3);
          sp.style.filter = `blur(${((1 - p) * 9).toFixed(1)}px)`;
          sp.style.transform = `scale(${(1.16 - 0.16 * p).toFixed(3)})`;
        }
        sp.textContent = ch;
        return sp;
      });
      layer.appendChild(el);
    });
  });
  // 新增 2：逐字重落砸屏（char_slam_drop）
  registerMode("char_slam_drop", (ctx, cue, t, layer) => {
    layer.style.gap = "14px";
    layer.style.alignItems = "center";
    (cue.lines || []).forEach((ln, lineIdx) => {
      const baseAt = ln.at ?? cue.start + lineIdx * 0.45;
      if (t < baseAt) return;
      const { el } = renderCharLine(ctx, ln, baseAt, { t, align: ln.align || "center" }, ({ ch, chAt }) => {
        const sp = document.createElement("span");
        sp.style.display = "inline-block";
        sp.style.willChange = "transform,opacity";
        const lt = t - chAt;
        if (lt < 0) sp.style.opacity = "0";
        else {
          const p = Ease.outCubic(lt / 0.14);
          sp.style.opacity = String(clamp01(lt / 0.04));
          sp.style.transform = `scale(${(1.65 - 0.65 * p).toFixed(3)})`;
        }
        sp.textContent = ch;
        return sp;
      });
      layer.appendChild(el);
    });
  });
  // 新增 4：逐字读音高光扫过（char_wave_color_shift）
  registerMode("char_wave_color_shift", (ctx, cue, t, layer) => {
    layer.style.gap = "14px";
    layer.style.alignItems = "center";
    (cue.lines || []).forEach((ln, lineIdx) => {
      const baseAt = ln.at ?? cue.start + lineIdx * 0.45;
      if (t < baseAt) return;
      const hiCol = resolveAccent(ln.accent || "accent", ctx.light, ctx.tk);
      const { el } = renderCharLine(ctx, ln, baseAt, { t, align: ln.align || "center" }, ({ ch, chAt, isKw }) => {
        const sp = document.createElement("span");
        sp.style.display = "inline-block";
        sp.style.willChange = "transform,opacity";
        const lt = t - chAt;
        if (lt < 0) sp.style.opacity = "0";
        else {
          const flash = lt < 0.22 ? 1 - lt / 0.22 : 0;
          sp.style.opacity = String(clamp01(lt / 0.06));
          sp.style.transform = `translateY(${(-flash * 8).toFixed(1)}px) scale(${(1 + flash * 0.14).toFixed(3)})`;
          if (flash > 0.25 && !isKw) sp.style.color = hiCol;
        }
        sp.textContent = ch;
        return sp;
      });
      layer.appendChild(el);
    });
  });
  // 新增 5：语义逐词快弹（word_snap_scale · 奶盐爆款风）
  registerMode("word_snap_scale", (ctx, cue, t, layer) => {
    layer.style.gap = "14px";
    layer.style.alignItems = "center";
    const buildWords = (str, hlRaw) => {
      const hls = (Array.isArray(hlRaw) ? hlRaw : [hlRaw]).filter((h) => h && str.includes(h));
      const marks = hls.map((h) => ({ h, i: str.indexOf(h) })).sort((a, b) => a.i - b.i);
      const chunk = (sub, off) => {
        const res = [];
        let i = 0;
        while (i < sub.length) {
          const ch = sub[i];
          if (/[，。？！、；：,.!?;:]/.test(ch)) {
            if (res.length) res[res.length - 1].text += ch;
            else res.push({ text: ch, start: off + i, isKw: false });
            i += 1; continue;
          }
          const take = Math.min(sub.length - i, sub.length - i === 3 ? 3 : 2);
          res.push({ text: sub.slice(i, i + take), start: off + i, isKw: false });
          i += take;
        }
        return res;
      };
      const out = [];
      let cur = 0;
      for (const { h, i } of marks) {
        if (i < cur) continue;
        if (i > cur) out.push(...chunk(str.slice(cur, i), cur));
        out.push({ text: h, start: i, isKw: true });
        cur = i + h.length;
      }
      if (cur < str.length) out.push(...chunk(str.slice(cur), cur));
      return out;
    };
    if (Array.isArray(cue.words) && cue.words.length) {
      const row = document.createElement("div");
      row.style.cssText = "display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:8px 12px;";
      cue.words.forEach((w, i) => {
        const at = w.at ?? cue.start + i * 0.20;
        if (t < at) return;
        const lt = t - at;
        const isHi = Boolean(w.accent);
        const p = isHi ? Ease.outCubic(lt / 0.14) : Ease.outQuart(lt / 0.18);
        const s = isHi ? (1.42 - 0.42 * p) : (0.86 + 0.14 * p);
        const sp = document.createElement("span");
        sp.className = "se-line";
        sp.textContent = w.text;
        sp.style.fontSize = (isHi ? ctx.tk.sizeKw : ctx.tk.sizeBase) + "px";
        sp.style.color = isHi ? resolveAccent(w.accent, ctx.light, ctx.tk) : (ctx.light ? ctx.tk.lightColor : ctx.tk.color);
        sp.style.textShadow = ctx.light ? ctx.tk.lightShadow : ctx.tk.shadow;
        if (ctx.tk.stroke && !ctx.light) sp.style.webkitTextStroke = ctx.tk.stroke;
        sp.style.opacity = String(clamp01(lt / 0.05));
        sp.style.transform = `scale(${s.toFixed(3)})`;
        row.appendChild(sp);
      });
      layer.appendChild(row);
      return;
    }
    (cue.lines || []).forEach((ln, lineIdx) => {
      const baseAt = ln.at ?? cue.start + lineIdx * 0.45;
      if (t < baseAt) return;
      const { base, kw } = safeSizes(ln.text, !!(ln.highlight || ln.danger), ctx.tk);
      const el = document.createElement("div");
      el.className = "se-line";
      el.style.cssText = `display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:0 4px;font-size:${base}px;`;
      el.style.color = ctx.light ? ctx.tk.lightColor : ctx.tk.color;
      el.style.textShadow = ctx.light ? ctx.tk.lightShadow : ctx.tk.shadow;
      if (ctx.tk.stroke && !ctx.light) el.style.webkitTextStroke = ctx.tk.stroke;
      const accKey = ln.accent || (ln.danger && !ln.highlight ? "danger" : "accent");
      const step = Number(ln.charStep || Math.min(0.065, Math.max(0.036, 0.55 / Math.max(1, ln.text.length))));
      buildWords(ln.text, ln.highlight || ln.danger).forEach((w) => {
        const at = (Array.isArray(ln.charTimes) && ln.charTimes[w.start] !== undefined)
          ? Number(ln.charTimes[w.start])
          : baseAt + w.start * step;
        const lt = t - at;
        const sp = document.createElement("span");
        sp.className = w.isKw ? "se-kw" : "";
        sp.style.display = "inline-block";
        sp.style.willChange = "transform,opacity";
        sp.textContent = w.text;
        if (w.isKw) {
          sp.style.color = resolveAccent(accKey, ctx.light, ctx.tk);
          sp.style.fontSize = kw + "px";
        }
        if (lt < 0) sp.style.opacity = "0";
        else {
          const p = w.isKw ? Ease.outCubic(lt / 0.14) : Ease.outQuart(lt / 0.18);
          const s = w.isKw ? (1.42 - 0.42 * p) : (0.86 + 0.14 * p);
          sp.style.opacity = String(clamp01(lt / 0.05));
          sp.style.transform = `scale(${s.toFixed(3)})`;
        }
        el.appendChild(sp);
      });
      layer.appendChild(el);
    });
  });
  // 逐词咬字弹入（支持 cue.words 逐词；若传 cue.lines 则按行内关键词局部高亮，绝不整行变色）
  registerMode("word_cascade", (ctx, cue, t, layer) => {
    if (!cue.words && Array.isArray(cue.lines)) {
      layer.style.gap = "14px";
      layer.style.alignItems = "center";
      cue.lines.forEach((ln, i) => {
        const at = ln.at ?? cue.start + i * 0.28;
        if (t < at) return;
        const { base, kw } = safeSizes(ln.text, !!(ln.highlight || ln.danger), ctx.tk);
        layer.appendChild(makeLine(ctx, ln, {
          size: base, kw, align: "center",
          anim: ln.anim || cue.anim || "pop", lt: t - at, kwDur: 0.28,
        }));
      });
      return;
    }
    const row = document.createElement("div");
    row.style.cssText = "display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:14px;";
    const words = cue.words || [];
    words.forEach((w, i) => {
      const at = w.at ?? cue.start + i * 0.22;
      if (t < at) return;
      const lt = t - at;
      const p = Ease.outBack(lt / 0.20);
      const sp = document.createElement("span");
      sp.className = "se-line";
      sp.textContent = w.text;
      const isHi = Boolean(w.accent);
      sp.style.fontSize = (isHi ? ctx.tk.sizeKw : ctx.tk.sizeBase) + "px";
      sp.style.color = w.accent ? resolveAccent(w.accent, ctx.light, ctx.tk) : (ctx.light ? ctx.tk.lightColor : ctx.tk.color);
      sp.style.textShadow = ctx.light ? ctx.tk.lightShadow : ctx.tk.shadow;
      if (ctx.tk.stroke && !ctx.light) sp.style.webkitTextStroke = ctx.tk.stroke;
      sp.style.opacity = String(clamp01(lt / 0.08));
      sp.style.transform = `translateY(${(1 - p) * 18}px)`;
      row.appendChild(sp);
    });
    layer.appendChild(row);
  });
  // 逐字波浪轻跃（支持多行 + 关键词包进 se-kw 支持 kwAnim）
  registerMode("char_wave", (ctx, cue, t, layer) => {
    layer.style.gap = "14px";
    layer.style.alignItems = "center";
    (cue.lines || []).forEach((ln, lineIdx) => {
      const baseAt = ln.at ?? cue.start + lineIdx * 0.45;
      if (t < baseAt) return;
      const { base, kw } = safeSizes(ln.text, !!(ln.highlight || ln.danger), ctx.tk);
      const el = document.createElement("div");
      el.className = "se-line";
      el.style.textAlign = "center";
      el.style.fontSize = base + "px";
      el.style.color = ctx.light ? ctx.tk.lightColor : ctx.tk.color;
      el.style.textShadow = ctx.light ? ctx.tk.lightShadow : ctx.tk.shadow;
      if (ctx.tk.stroke && !ctx.light) el.style.webkitTextStroke = ctx.tk.stroke;
      const hlRaw = ln.highlight || ln.danger;
      const hls = (Array.isArray(hlRaw) ? hlRaw : [hlRaw]).filter((h) => h && ln.text.includes(h));
      const marks = hls.map((h) => ({ h, i: ln.text.indexOf(h) })).sort((a, b) => a.i - b.i);
      const accKey = ln.accent || (ln.danger && !ln.highlight ? "danger" : "accent");
      const kwAnim = ln.kwAnim || ctx.tk.defaultKwAnim;
      const appendWave = (parent, str, offset) => {
        [...str].forEach((ch, ci) => {
          const sp = document.createElement("span");
          sp.style.display = "inline-block";
          const lt = t - (baseAt + (offset + ci) * 0.04);
          if (lt < 0) {
            sp.style.opacity = "0";
          } else {
            const p = Ease.outBack(lt / 0.22);
            sp.style.opacity = String(clamp01(lt / 0.08));
            sp.style.transform = `translateY(${((1 - p) * 26).toFixed(1)}px)`;
          }
          sp.textContent = ch;
          parent.appendChild(sp);
        });
      };
      let cur = 0;
      for (const { h, i } of marks) {
        if (i < cur) continue;
        if (i > cur) appendWave(el, ln.text.slice(cur, i), cur);
        const kwSpan = document.createElement("span");
        kwSpan.className = "se-kw";
        kwSpan.style.color = resolveAccent(accKey, ctx.light, ctx.tk);
        kwSpan.style.fontSize = kw + "px";
        appendWave(kwSpan, h, i);
        const fn = KW_ANIMS[kwAnim];
        if (fn && t >= baseAt + i * 0.04) fn(kwSpan, clamp01((t - (baseAt + i * 0.04)) / 0.35), { ...ctx, accentKey: accKey });
        el.appendChild(kwSpan);
        cur = i + h.length;
      }
      if (cur < ln.text.length) appendWave(el, ln.text.slice(cur), cur);
      layer.appendChild(el);
    });
  });
  // 新增：旧词划掉 → 新词顶替（strike_replace）
  registerMode("strike_replace", (ctx, cue, t, layer) => {
    layer.style.gap = "10px";
    layer.style.alignItems = "center";
    const l0 = cue.lines[0];
    const l1 = cue.lines[1];
    if (l0 && t >= (l0.at ?? cue.start)) {
      const lt0 = t - (l0.at ?? cue.start);
      const { base, kw } = safeSizes(l0.text, !!(l0.highlight || l0.danger), ctx.tk);
      const el0 = makeLine(ctx, l0, { size: Math.round(base * 0.86), kw: Math.round(kw * 0.86),
        align: "center", anim: "wipe", lt: lt0 });
      const l1At = l1 ? (l1.at ?? cue.start + 0.55) : cue.end;
      if (t >= l1At) {
        el0.style.opacity = "0.52";
        el0.style.textDecoration = "line-through";
        el0.style.textDecorationColor = resolveAccent("danger", ctx.light, ctx.tk);
        el0.style.textDecorationThickness = "5px";
      }
      layer.appendChild(el0);
    }
    if (l1 && t >= (l1.at ?? cue.start + 0.55)) {
      const lt1 = t - (l1.at ?? cue.start + 0.55);
      const { base, kw } = safeSizes(l1.text, !!(l1.highlight || l1.danger), ctx.tk);
      const el1 = makeLine(ctx, l1, { size: base, kw, align: "center",
        anim: l1.anim || "stamp_drop", lt: lt1, kwDur: 0.28 });
      layer.appendChild(el1);
    }
  });
  // 旧 jack 模式名兼容
  registerMode("pop_in", (ctx, cue, t, layer) => MODES.flash_relay(ctx, { ...cue, anim: cue.anim || "pop" }, t, layer));

  /* ---------- cue 规范化：统一新旧两种写法 ---------- */
  function normalizeCue(c) {
    const cue = { ...c };
    if (!Array.isArray(cue.lines)) {
      cue.lines = cue.text ? [{ text: cue.text, highlight: cue.highlight, accent: cue.accent, at: cue.start }] : [];
    }
    cue.lines = cue.lines.map((ln) => {
      const l = { ...ln };
      if (l.at === undefined && l.delay !== undefined) l.at = cue.start + l.delay;
      return l;
    });
    if (Array.isArray(cue.tags)) {
      cue.tags = cue.tags.map((tg) => (tg.at === undefined && tg.delay !== undefined ? { ...tg, at: cue.start + tg.delay } : tg));
    }
    return cue;
  }

  /* ---------- 挂载 ---------- */
  function mount(host, cues, opts = {}) {
    injectCss();
    let scrim = null;
    if (opts.scrim) {
      scrim = document.createElement("div");
      scrim.className = "se-scrim";
      host.appendChild(scrim);
    }
    const zone = document.createElement("div");
    zone.className = "se-zone";
    host.appendChild(zone);
    const tk = readTokens(host, opts.themeOverride);
    zone.style.fontFamily = tk.font;
    const list = (cues || []).map(normalizeCue).sort((a, b) => a.start - b.start);
    const lightRanges = opts.lightRanges || [];
    const isLight = (t) => lightRanges.some((r) => t >= r[0] && t < r[1]);

    return function renderAt(t) {
      zone.innerHTML = "";
      const cue = list.find((c) => t >= c.start && t < c.end);
      if (!cue) return;
      const isHero = cue.variant === "center_hero" || cue.centerHero === true;
      let effCue = cue;
      if (isHero) {
        zone.style.top = "1093px";
        zone.style.height = "auto";
        zone.style.transform = "translateY(-50%)";
        zone.style.justifyContent = "center";
        // 压暗全屏人物居中大字：严格单行，仅保留当前口播时间点命中的那一句
        if (Array.isArray(cue.lines) && cue.lines.length > 1) {
          let activeLn = cue.lines[0];
          for (const ln of cue.lines) {
            if (t >= (ln.at ?? cue.start)) activeLn = ln;
          }
          effCue = { ...cue, lines: [activeLn] };
        }
      } else {
        zone.style.top = "";
        zone.style.height = "";
        zone.style.transform = "";
        zone.style.justifyContent = "";
      }
      const effTk = isHero ? { ...tk, sizeBase: tk.sizeKinetic, sizeKw: tk.sizeKinetic, _hero: true } : tk;
      const fn = MODES[effCue.mode || "char_blur_focus"] || MODES.char_blur_focus;
      const layer = document.createElement("div");
      layer.className = "se-layer";
      const remain = cue.end - t;
      if (remain < 0.08) layer.style.opacity = String(clamp01(remain / 0.08));
      fn({ tk: effTk, light: isHero ? false : isLight(t) }, effCue, t, layer);
      if (isHero) {
        layer.querySelectorAll(".se-line").forEach((el) => {
          el.style.whiteSpace = "nowrap";
          el.style.textAlign = "center";
        });
      }
      zone.appendChild(layer);
    };
  }

  global.SubtitleEngine = {
    mount, registerMode, registerAnim, registerKwAnim, Ease, clamp01,
    listModes: () => Object.keys(MODES), listAnims: () => Object.keys(ANIMS), listKwAnims: () => Object.keys(KW_ANIMS),
  };
})(window);
