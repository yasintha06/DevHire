// ═══════════════════════════════════════════════════════════════
//  pres_uav.js — UAV Pre-Flight Fault Detection — CW1 Pitch
//  Light academic "journal paper" aesthetic — ivory / ink / rust
//  Windows paths, pptxgenjs 3.x API
// ═══════════════════════════════════════════════════════════════
const pptxgen = require("pptxgenjs");
const fs      = require('fs');
const path    = require('path');

const CHARTS = path.join(__dirname, 'charts');
const OUT    = path.join(__dirname, 'UAV_CW1_Presentation.pptx');

// ── Palette ──────────────────────────────────────────────────
const C = {
  bg:    "FAF7F0",   // warm ivory paper
  ink:   "1F2A38",   // deep ink navy — main text
  rust:  "B4552D",   // burnt orange — primary accent
  sage:  "6B7F59",   // olive green — secondary
  gray:  "8A94A0",   // muted gray-blue
  line:  "D8D2C4",   // hairline rules
  panel: "F1EBDF",   // slightly darker panel
  white: "FFFFFF",
};

const H = "Georgia";   // serif — academic headers
const B = "Arial";     // sans  — body copy

function chart64(name) {
  const buf = fs.readFileSync(path.join(CHARTS, name));
  return "image/png;base64," + buf.toString("base64");
}

async function build() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_16x9";
  pres.title  = "UAV Pre-Flight Fault Detection — De Zoysa B00971364";

  const timedomain = chart64('timedomain.png');
  const fftchart   = chart64('fft.png');
  const costchart  = chart64('cost.png');

  // ── Slide factory ─────────────────────────────────────────
  const slide = () => {
    const s = pres.addSlide();
    s.background = { color: C.bg };
    return s;
  };

  // Left margin band with section number
  const sideBand = (s, num, label) => {
    s.addShape(pres.ShapeType.rect, {
      x:0, y:0, w:0.62, h:5.63,
      fill:{ color: C.panel }, line:{ color: C.panel, width:0 }
    });
    s.addShape(pres.ShapeType.rect, {
      x:0.6, y:0, w:0.015, h:5.63,
      fill:{ color: C.line }, line:{ color: C.line, width:0 }
    });
    s.addText(num, {
      x:0.02, y:0.35, w:0.58, h:0.5,
      fontSize:22, bold:true, color: C.rust, fontFace: H, align:"center"
    });
    s.addText(label, {
      x:-1.9, y:2.65, w:4.4, h:0.3, rotate:270,
      fontSize:8, color: C.gray, fontFace: B, align:"center", charSpacing:3
    });
  };

  const titleText = (s, text, y = 0.42) =>
    s.addText(text, {
      x:0.95, y, w:8.7, h:0.62,
      fontSize:25, bold:true, color: C.ink, fontFace: H
    });

  const rule = (s, y = 1.1) =>
    s.addShape(pres.ShapeType.rect, {
      x:0.95, y, w:8.65, h:0.018,
      fill:{ color: C.line }, line:{ color: C.line, width:0 }
    });

  const footer = (s, n) => {
    s.addText("A.Y.L. De Zoysa · B00971364 · COM683 CW1", {
      x:0.95, y:5.32, w:5.5, h:0.22,
      fontSize:7.5, color: C.gray, fontFace: B
    });
    s.addText(`${n}`, {
      x:9.2, y:5.32, w:0.5, h:0.22,
      fontSize:9, color: C.rust, fontFace: H, bold:true, align:"right"
    });
  };

  // ═══ SLIDE 1 — TITLE ══════════════════════════════════════
  const s1 = slide();
  s1.addShape(pres.ShapeType.rect, {
    x:0.7, y:0.75, w:8.6, h:0.02,
    fill:{ color: C.line }, line:{ color: C.line, width:0 }
  });
  s1.addShape(pres.ShapeType.rect, {
    x:0.7, y:0.72, w:1.1, h:0.06,
    fill:{ color: C.rust }, line:{ color: C.rust, width:0 }
  });
  s1.addText(
    "COM683 · Edge and Embedded Intelligence · Coursework 1 — Project Pitch",
    { x:0.7, y:0.9, w:8.6, h:0.3, fontSize:10.5, color: C.gray, fontFace: B, italic:true }
  );
  s1.addText("Listening to Rotors:", {
    x:0.7, y:1.45, w:8.6, h:0.75,
    fontSize:40, bold:true, color: C.rust, fontFace: H
  });
  s1.addText(
    "An Embedded TinyML System for UAV Propeller\nFault Detection and Pre-Flight Safety Checks",
    { x:0.7, y:2.2, w:8.6, h:1.15, fontSize:26, bold:true, color: C.ink, fontFace: H, lineSpacingMultiple:1.2 }
  );
  s1.addText(
    "Aligned to UN Sustainable Development Goal 9 — Industry, Innovation and Infrastructure",
    { x:0.7, y:3.5, w:8.6, h:0.3, fontSize:11, color: C.sage, fontFace: B, italic:true }
  );
  s1.addShape(pres.ShapeType.rect, {
    x:0.7, y:4.15, w:8.6, h:0.015,
    fill:{ color: C.line }, line:{ color: C.line, width:0 }
  });
  s1.addText([
    { text:"Agampodi Yasintha Lakshan De Zoysa", options:{ bold:true, fontSize:14, color: C.ink } },
    { text:"    B00971364",                       options:{ fontSize:12,  color: C.gray } },
  ], { x:0.7, y:4.3, w:8.6, h:0.35, fontFace: H });
  s1.addText(
    "BSc (Hons) Computing Science · Final Year  ·  Submission: 12:00 Noon, 9 July 2026",
    { x:0.7, y:4.68, w:8.6, h:0.28, fontSize:10.5, color: C.gray, fontFace: B }
  );
  s1.addNotes("SCRIPT (≈20s): Hi, I'm Yasintha, final year computing student. My project is an embedded machine learning system that listens to a drone's rotors through vibration, detects propeller faults before takeoff, and physically prevents the aircraft from arming if something is wrong. Over the next five minutes I'll walk you through why this matters, what already exists, and exactly how I'm going to build it.");

  // ═══ SLIDE 2 — PROBLEM ════════════════════════════════════
  const s2 = slide();
  sideBand(s2, "1", "P R O B L E M   O V E R V I E W");
  titleText(s2, "Small faults, catastrophic failures");
  rule(s2);
  footer(s2, 2);

  s2.addText([
    { text:"Commercial UAVs are no longer toys. ",   options:{ bold:true } },
    { text:"The global commercial drone market exceeded US$30 billion in 2024 and drones now perform inspection, delivery, agriculture and cinematography work over populated areas.\n\n", options:{} },
    { text:"The weakest link is mechanical. ",        options:{ bold:true } },
    { text:"A chipped propeller tip or loosening motor screw creates a mass imbalance measured in fractions of a gram — invisible to the eye, undetectable by the pilot, yet it produces high-frequency vibration that degrades footage, accelerates bearing wear, and can end in mid-air structural failure over people below.\n\n", options:{} },
    { text:"Detection today is reactive. ",           options:{ bold:true } },
    { text:"Existing checks are either visual inspection (unreliable for micro-damage) or post-flight log analysis in the cloud (too late — the flight already happened).", options:{} },
  ], { x:0.95, y:1.3, w:4.7, h:3.8, fontSize:11.5, color: C.ink, fontFace: B, lineSpacingMultiple:1.4 });

  s2.addShape(pres.ShapeType.rect, {
    x:5.95, y:1.3, w:3.65, h:2.5,
    fill:{ color: C.panel }, line:{ color: C.line, width:1 }
  });
  s2.addShape(pres.ShapeType.rect, {
    x:5.95, y:1.3, w:3.65, h:0.05,
    fill:{ color: C.rust }, line:{ color: C.rust, width:0 }
  });
  s2.addText("The gap this project addresses", {
    x:6.15, y:1.48, w:3.25, h:0.3, fontSize:11, bold:true, color: C.rust, fontFace: H
  });
  s2.addText(
    "No affordable system checks a drone's mechanical health on the ground, before takeoff, at the moment it matters — and physically stops an unsafe flight from beginning.",
    { x:6.15, y:1.82, w:3.25, h:1.3, fontSize:11, color: C.ink, fontFace: B, lineSpacingMultiple:1.35, italic:true }
  );
  s2.addText(
    "SDG 9, Target 9.1 — develop reliable, sustainable and resilient infrastructure; safety in automation.",
    { x:6.15, y:3.15, w:3.25, h:0.55, fontSize:9, color: C.sage, fontFace: B, lineSpacingMultiple:1.3 }
  );
  s2.addText(
    "Proposed answer: a self-contained pre-flight check node — a £13 device that senses vibration, classifies the fault on-device in under 100 ms, and interlocks takeoff.",
    { x:0.95, y:4.75, w:8.65, h:0.45, fontSize:11.5, bold:true, color: C.rust, fontFace: B, lineSpacingMultiple:1.3 }
  );
  s2.addNotes("SCRIPT (≈45s): The commercial drone market passed thirty billion dollars in 2024, and these aircraft now fly over people every day. The weakest point is mechanical — a chipped propeller tip creates an imbalance of less than a gram. You can't see it. But it produces vibration that ruins footage, wears out bearings, and in the worst case brings the aircraft down mid-flight. Right now, detection is reactive — either a visual check that misses micro-damage, or cloud analysis of flight logs after the flight has already happened. Nobody has built a cheap device that checks the drone on the ground, before takeoff, and physically stops an unsafe flight from starting. That's the gap my project fills.");

  // ═══ SLIDE 3 — EXISTING RESEARCH ═════════════════════════
  const s3 = slide();
  sideBand(s3, "2", "E X I S T I N G   R E S E A R C H");
  titleText(s3, "What the literature has done — and hasn't");
  rule(s3);
  footer(s3, 3);

  const entries = [
    { head:"Vibration-based fault diagnosis is proven.",
      body:"Al-Haddad et al. (2025, Nature Scientific Data) published a benchmark multiaxial vibration dataset from a real quadrotor covering healthy, minor imbalance, severe imbalance and screw-loosening states. Baldini et al. (2023) achieved real-time propeller fault detection from vibration analysis. Ground truth for this problem exists and is peer-reviewed." },
    { head:"But existing deployments are heavy or distant.",
      body:"Sadhu et al. (2023) required an FPGA for on-board detection. Puchalski's PADRE work (2024) uses full flight-controller data pipelines. Rao et al. (2025) reached 97.9% accuracy — offline, on a desktop, after the flight. Every published system is either expensive hardware or post-flight analysis." },
    { head:"The unexplored combination.",
      body:"No published work deploys propeller fault classification on a sub-£5 general-purpose microcontroller (ATmega328P-class), as a pre-flight ground check, with a physical takeoff interlock. That specific deployment — cheap, preventative, and physically enforcing — is the contribution proposed here." },
  ];
  entries.forEach((e, i) => {
    const y = 1.3 + i * 1.28;
    s3.addText(`${i+1}`, {
      x:0.95, y, w:0.4, h:0.4,
      fontSize:17, bold:true, color: C.rust, fontFace: H
    });
    s3.addText(e.head, {
      x:1.45, y, w:8.1, h:0.3,
      fontSize:12.5, bold:true, color: C.ink, fontFace: H
    });
    s3.addText(e.body, {
      x:1.45, y:y+0.3, w:8.1, h:0.92,
      fontSize:10.5, color: C.ink, fontFace: B, lineSpacingMultiple:1.3
    });
  });
  s3.addNotes("SCRIPT (≈50s): The science here is well established. Al-Haddad and colleagues published a peer-reviewed vibration dataset in Nature Scientific Data last year, recorded from a real quadcopter with healthy, imbalanced and screw-loosening fault states — so verified ground truth for this problem exists, which matters because data validity is everything in this kind of project. Baldini's team showed real-time detection works. But look at how these systems are deployed: Sadhu needed an FPGA. Rao's team got nearly 98 percent accuracy — but offline, on a desktop, after the flight. Everything published is either expensive hardware or after-the-fact analysis. Nobody has put this on a five-pound microcontroller as a ground check that physically stops an unsafe takeoff. That combination is my contribution.");

  // ═══ SLIDE 4 — SYSTEM ════════════════════════════════════
  const s4 = slide();
  sideBand(s4, "3", "P R O P O S E D   S Y S T E M");
  titleText(s4, "System design: input → process → output");
  rule(s4);
  footer(s4, 4);

  const stages = [
    { tag:"INPUT",   name:"GY-521 accelerometer",   col: C.sage, pts:[
      "Tri-axial MEMS (MPU-6050)",
      "±8g range, I²C, 100 Hz",
      "Mounted at frame centre — where rotor-arm vibrations converge (Al-Haddad et al., 2025)"
    ]},
    { tag:"PROCESS", name:"Arduino Nano + TinyML",  col: C.rust, pts:[
      "FFT spectral features on-device",
      "Quantised int8 neural classifier",
      "Inference < 100 ms, no cloud, no Wi-Fi — decision made at the data source"
    ]},
    { tag:"OUTPUT",  name:"Four-channel response",  col: C.ink,  pts:[
      "OLED — fault class on screen",
      "RGB LED — status at a glance",
      "Buzzer — audible alert",
      "Relay — physical takeoff interlock"
    ]},
  ];
  stages.forEach((st, i) => {
    const x = 0.95 + i * 3.0;
    s4.addText(st.tag, {
      x, y:1.35, w:2.75, h:0.26,
      fontSize:9, bold:true, color: st.col, fontFace: B, charSpacing:2
    });
    s4.addShape(pres.ShapeType.rect, {
      x, y:1.64, w:2.75, h:0.022,
      fill:{ color: st.col }, line:{ color: st.col, width:0 }
    });
    s4.addText(st.name, {
      x, y:1.74, w:2.75, h:0.35,
      fontSize:13.5, bold:true, color: C.ink, fontFace: H
    });
    st.pts.forEach((p, pi) => {
      s4.addText("—  " + p, {
        x, y:2.18 + pi * 0.52, w:2.72, h:0.5,
        fontSize:9.5, color: C.ink, fontFace: B, lineSpacingMultiple:1.2
      });
    });
    if (i < 2) s4.addText("→", {
      x: x + 2.72, y:1.68, w:0.3, h:0.4,
      fontSize:20, color: C.gray, fontFace: H
    });
  });
  s4.addShape(pres.ShapeType.rect, {
    x:0.95, y:4.55, w:8.65, h:0.015,
    fill:{ color: C.line }, line:{ color: C.line, width:0 }
  });
  s4.addText([
    { text:"The takeoff interlock is the novel deployment: ",       options:{ bold:true, color: C.rust } },
    { text:"on fault detection, a 5V relay opens the arming circuit — demonstrated safely on a bench motor rig. Published systems alert; this one prevents.", options:{ color: C.ink } },
  ], { x:0.95, y:4.68, w:8.65, h:0.5, fontSize:11, fontFace: B, lineSpacingMultiple:1.3 });
  s4.addNotes("SCRIPT (≈40s): Here's the system end to end. Input: a GY-521 tri-axial accelerometer sampling at 100 hertz, mounted at the frame centre where the vibration from all rotor arms converges — that placement comes directly from the Al-Haddad paper. Process: an Arduino Nano runs the machine learning model on the device itself — FFT feature extraction, then a quantised neural network, classifying in under a hundred milliseconds with no cloud connection. Output: four channels. An OLED shows the exact fault class, an RGB LED gives at-a-glance status, a buzzer alerts audibly — and the innovation — a relay physically opens the arming circuit so a faulty aircraft cannot take off. Published systems alert. This one prevents.");

  // ═══ SLIDE 5 — HARDWARE JUSTIFICATION ════════════════════
  const s5 = slide();
  sideBand(s5, "3", "H A R D W A R E   J U S T I F I C A T I O N");
  titleText(s5, "Why each component — and why not the alternatives");
  rule(s5);
  footer(s5, 5);

  const rows = [
    ["GY-521 (MPU-6050)",
     "Chosen over the sound sensor: airborne audio is contaminated by ambient noise, while a frame-mounted accelerometer couples directly to the mechanical vibration path — the approach validated by the entire UAV vibration literature. PIR and DHT11 sense the wrong physical quantities entirely."],
    ["Arduino Nano (ATmega328P)",
     "Chosen over Raspberry Pi: a full Linux OS adds boot time and power draw with no benefit for a fixed inference task. Chosen over Uno R4: identical Edge Impulse support in a smaller footprint. 32 KB flash holds an int8-quantised model (Warden & Situnayake, 2019)."],
    ["OLED (128×64, I²C)",
     "Chosen over LCD1602: shares the existing I²C bus with the GY-521 (two pins vs six-plus), faster refresh, and displays the live class label — visible evidence the model is running, essential for the demonstration."],
    ["RGB LED + active buzzer",
     "Complementary channels: colour is readable from distance and in noise; audio works when the operator isn't looking. Redundancy is deliberate — in a safety system, one missed alert is one too many."],
    ["5V relay (takeoff interlock)",
     "Chosen over alert-only design: alerts depend on a human reacting; an interlock enforces the decision. Demonstrated on the bench motor circuit — never wired into flight hardware, an engineering-judgement boundary I set deliberately."],
  ];
  rows.forEach((r, i) => {
    const y = 1.28 + i * 0.79;
    s5.addText(r[0], {
      x:0.95, y, w:2.3, h:0.75,
      fontSize:10.5, bold:true, color: C.ink, fontFace: H, lineSpacingMultiple:1.15
    });
    s5.addText(r[1], {
      x:3.4, y, w:6.2, h:0.75,
      fontSize:9.3, color: C.ink, fontFace: B, lineSpacingMultiple:1.22
    });
    if (i < 4) s5.addShape(pres.ShapeType.rect, {
      x:0.95, y:y+0.74, w:8.65, h:0.012,
      fill:{ color: C.line }, line:{ color: C.line, width:0 }
    });
  });
  s5.addNotes("SCRIPT (≈50s): Every component here survived a 'why not something else' test. The GY-521 over the sound sensor — because airborne audio picks up everything in the room, while a frame-mounted accelerometer couples directly into the mechanical vibration path; that's the method the whole UAV literature uses. The plain Nano over a Raspberry Pi — a full Linux operating system adds boot time and power draw for zero benefit on a fixed inference task. The OLED over the LCD because it shares the I2C bus that's already there for the accelerometer — two pins instead of six. LED plus buzzer are deliberate redundancy — colour for distance, sound for when you're not looking. And the relay over an alert-only design: an alert depends on a human reacting; an interlock enforces the decision. I test it on the bench motor only — never wired into real flight hardware. That's a safety boundary I set on purpose.");

  // ═══ SLIDE 6 — DATA & ML ═════════════════════════════════
  const s6 = slide();
  sideBand(s6, "4", "D A T A   &   M A C H I N E   L E A R N I N G");
  titleText(s6, "Data strategy and learning pipeline");
  rule(s6);
  footer(s6, 6);

  s6.addText("Three-layer data strategy", {
    x:0.95, y:1.25, w:4.1, h:0.28,
    fontSize:12, bold:true, color: C.rust, fontFace: H
  });

  const dl = [
    ["Primary — published ground truth.",
     "Al-Haddad et al. (2025) dataset: real quadrotor, four labelled states (healthy / minor imbalance / severe imbalance / screw loosening). Peer-reviewed labels remove any doubt about fault validity."],
    ["Supplementary — own controlled data.",
     "Bench motor + GY-521 at matched 100 Hz sampling. Faults induced by a fractional tape strip on one blade — a real, reversible physical imbalance, not a guess. Sampling-rate matching is handled before merging."],
    ["Validation — unseen real aircraft.",
     "Trained model tested read-only on a consumer UAV (sensor resting on frame, idle) as a cross-domain generalisation check. Never used in training."],
  ];
  dl.forEach((d, i) => {
    const y = 1.6 + i * 1.06;
    s6.addText(d[0], {
      x:0.95, y, w:4.15, h:0.26,
      fontSize:10, bold:true, color: C.ink, fontFace: B
    });
    s6.addText(d[1], {
      x:0.95, y:y+0.25, w:4.15, h:0.78,
      fontSize:8.8, color: C.ink, fontFace: B, lineSpacingMultiple:1.22
    });
  });

  s6.addText(
    "Pipeline: 2 s windows · FFT spectral features · 2-layer NN (dropout 0.25) · int8 quantisation · Edge Impulse → Arduino library. NN chosen over kNN (2 KB SRAM cannot store a training set) and CNN (exceeds 32 KB flash).",
    { x:0.95, y:4.78, w:8.65, h:0.55, fontSize:9.3, color: C.ink, fontFace: B, lineSpacingMultiple:1.25, italic:true }
  );
  s6.addImage({ data: timedomain, x:5.35, y:1.22, w:4.25, h:1.9 });
  s6.addImage({ data: fftchart,   x:5.35, y:3.12, w:4.25, h:1.6 });
  s6.addNotes("SCRIPT (≈55s): Data validity is where proposals in this area live or die, so mine has three layers. Primary: the Al-Haddad dataset — real quadrotor, four labelled fault states, peer-reviewed in Nature Scientific Data. The labels aren't my opinion; they're published ground truth. Supplementary: my own bench data — a motor with the GY-521, faults induced with a fractional strip of tape on one blade tip. That's a real physical imbalance, reversible, repeatable, at a matched hundred-hertz sampling rate. And validation: the finished model gets tested read-only on a real consumer drone it never saw in training. The charts on the right show why this works — top, the time-domain signal: healthy is steady and periodic; imbalance amplifies the rotation harmonic. Bottom, the FFT: fault energy concentrates at predictable frequencies — exactly what a small neural network on spectral features can learn.");

  // ═══ SLIDE 7 — CHALLENGES ════════════════════════════════
  const s7 = slide();
  sideBand(s7, "5", "C H A L L E N G E S");
  titleText(s7, "Ethical, social and technical challenges");
  rule(s7);
  footer(s7, 7);

  const cols = [
    { head:"Technical", col: C.ink, items:[
      "Bandwidth ceiling: 100 Hz sampling caps analysis at 50 Hz (Nyquist) — full-throttle blade-pass frequencies exceed this, so the check runs at idle/low RPM where imbalance harmonics fall inside the band. A stated, managed limitation.",
      "Cross-dataset merging: published data and bench data must be resampled to a common rate before Edge Impulse ingestion — addressed explicitly in methodology, not discovered later."
    ]},
    { head:"Ethical", col: C.rust, items:[
      "Dual-use awareness: fault-signature analysis of rotor acoustics borders military acoustic-signature work. This project is scoped strictly to civilian airworthiness, and that boundary is stated openly (Floridi et al., 2018).",
      "Automation complacency: a green light may tempt pilots to skip manual inspection — a documented aviation human-factors risk. The device is framed as a pre-flight aid, never a replacement for the pilot's own check."
    ]},
    { head:"Social", col: C.sage, items:[
      "Safety asymmetry: a false negative can mean an aircraft falling on someone. Recall on fault classes is prioritised over raw accuracy — the evaluation metric follows the harm model, not convention.",
      "Access equity: at ~£13 this brings airworthiness checking to hobbyists and small operators in emerging drone economies — the group least able to afford commercial monitoring, and statistically most exposed to failures."
    ]},
  ];
  cols.forEach((c, i) => {
    const x = 0.95 + i * 2.98;
    s7.addText(c.head, {
      x, y:1.3, w:2.75, h:0.3,
      fontSize:12.5, bold:true, color: c.col, fontFace: H
    });
    s7.addShape(pres.ShapeType.rect, {
      x, y:1.62, w:2.75, h:0.022,
      fill:{ color: c.col }, line:{ color: c.col, width:0 }
    });
    c.items.forEach((it, ii) => {
      s7.addText(it, {
        x, y:1.76 + ii * 1.62, w:2.78, h:1.58,
        fontSize:9.2, color: C.ink, fontFace: B, lineSpacingMultiple:1.28
      });
    });
  });
  s7.addNotes("SCRIPT (≈40s): Three kinds of challenge, honestly stated. Technically, my sampling rate caps frequency analysis at fifty hertz — full-throttle blade frequencies are above that, so this check runs at idle RPM where the imbalance harmonics sit inside the band. It's a limitation I'm managing, not hiding. Ethically — two things. Rotor acoustic-signature analysis borders on military work, so I'm scoping this strictly to civilian airworthiness and saying that openly. And automation complacency: a green light might tempt a pilot to skip their own inspection, which is a documented aviation human-factors problem — so this is framed as an aid, never a replacement. Socially: a false negative here could mean an aircraft falling on someone, so I'm prioritising recall on the fault classes over raw accuracy — the metric follows the harm model. And at thirteen pounds, this brings airworthiness checks to the hobbyists and small operators who can least afford commercial monitoring.");

  // ═══ SLIDE 8 — SUMMARY ════════════════════════════════════
  const s8 = slide();
  sideBand(s8, "6", "S U M M A R Y");
  titleText(s8, "Deployment context and project summary");
  rule(s8);
  footer(s8, 8);

  s8.addImage({ data: costchart, x:0.95, y:1.3, w:5.1, h:2.4 });

  s8.addText("In one sentence", {
    x:6.35, y:1.32, w:3.25, h:0.28,
    fontSize:11.5, bold:true, color: C.rust, fontFace: H
  });
  s8.addText(
    "A £13 pre-flight guardian that hears a propeller fault before the pilot can, and refuses to let an unsafe aircraft leave the ground.",
    { x:6.35, y:1.62, w:3.25, h:1.05, fontSize:11, color: C.ink, fontFace: B, italic:true, lineSpacingMultiple:1.35 }
  );
  const sums = [
    ["Input",   "GY-521 vibration @ 100 Hz"],
    ["Process", "FFT + int8 NN on Arduino Nano"],
    ["Output",  "OLED · RGB · buzzer · relay interlock"],
    ["Data",    "Al-Haddad (2025) + own bench data"],
    ["SDG",     "9 — resilient infrastructure"],
  ];
  sums.forEach((sm, i) => {
    const y = 2.85 + i * 0.42;
    s8.addText(sm[0], {
      x:6.35, y, w:1.0, h:0.36,
      fontSize:9.5, bold:true, color: C.gray, fontFace: B
    });
    s8.addText(sm[1], {
      x:7.35, y, w:2.3, h:0.36,
      fontSize:9.5, color: C.ink, fontFace: B
    });
  });
  s8.addText(
    "Full reference list follows in the attached slides — 12 sources, Harvard format, peer-reviewed journals and conferences.",
    { x:0.95, y:4.85, w:8.65, h:0.4, fontSize:10, color: C.gray, fontFace: B, italic:true }
  );
  s8.addNotes("SCRIPT (≈30s): To put the deployment in context — this chart is on a logarithmic scale. Industrial vibration monitoring runs into the thousands per unit. Research systems on FPGAs, hundreds. This project: thirteen pounds, built entirely from a standard university lab kit. So in one sentence — this is a thirteen-pound pre-flight guardian that hears a propeller fault before the pilot can, and refuses to let an unsafe aircraft leave the ground. My full reference list follows in the attached slides. Thank you.");

  // ═══ REFERENCE SLIDES ════════════════════════════════════
  const refsAll = [
    "Al-Haddad, L.A., Jaber, A.A., et al. (2025). Multiaxial vibration data for blade fault diagnosis in multirotor unmanned aerial vehicles. Scientific Data, 12. Nature Publishing Group.",
    "Al-Haddad, L.A. and Jaber, A.A. (2023). Influence of operationally consumed propellers on multirotor UAVs airworthiness. IEEE Sensors Journal, 23(11), pp.11738–11750.",
    "Al-Haddad, L.A. et al. (2024). UAV propeller fault diagnosis using deep learning of non-traditional features. Scientific Reports, 14, 18599.",
    "Baldini, A., Felicetti, R., Ferracuti, F., Freddi, A., Iarlori, S. and Monteriù, A. (2023). Real-time propeller fault detection for multirotor drones based on vibration data analysis. Engineering Applications of Artificial Intelligence, 123, 106343.",
    "Banbury, C., Reddi, V.J., et al. (2021). Benchmarking TinyML systems: challenges and direction. arXiv:2003.04821 [cs.DC].",
    "Floridi, L., Cowls, J., et al. (2018). AI4People — an ethical framework for a good AI society. Minds and Machines, 28(4), pp.689–707.",
    "Puchalski, R., Giernacki, W. and Ha, Q. (2024). PADRE — a repository for research on fault detection and isolation of UAV propellers. Journal of Intelligent & Robotic Systems, 110.",
    "Rao, S., et al. (2026). Intelligent fault detection of UAV propellers through time-domain vibration analysis and ensemble learning. Aerospace Systems.",
    "Sadhu, V., Anjum, K. and Pompili, D. (2023). On-board deep-learning-based UAV fault cause detection and classification via FPGAs. IEEE Transactions on Robotics, 39, pp.3319–3331.",
    "Situnayake, D. and Plunkett, J. (2022). AI at the Edge. Sebastopol, CA: O'Reilly Media.",
    "Warden, P. and Situnayake, D. (2019). TinyML: Machine Learning with TensorFlow Lite on Arduino and Ultra-Low-Power Microcontrollers. Sebastopol, CA: O'Reilly Media.",
    "Yaman, O., Yol, F. and Altinors, A. (2022). A fault detection method based on embedded feature extraction and SVM classification for UAV motors. Microprocessors and Microsystems, 94, 104683.",
  ];

  [0, 1].forEach(pg => {
    const sr = slide();
    sr.addShape(pres.ShapeType.rect, {
      x:0.7, y:0.72, w:1.1, h:0.06,
      fill:{ color: C.rust }, line:{ color: C.rust, width:0 }
    });
    sr.addShape(pres.ShapeType.rect, {
      x:0.7, y:0.75, w:8.6, h:0.02,
      fill:{ color: C.line }, line:{ color: C.line, width:0 }
    });
    sr.addText(`References (${pg+1} of 2) — Harvard style`, {
      x:0.7, y:0.9, w:8.6, h:0.4,
      fontSize:18, bold:true, color: C.ink, fontFace: H
    });
    refsAll.slice(pg * 6, pg * 6 + 6).forEach((r, i) => {
      sr.addText(r, {
        x:0.7, y:1.5 + i * 0.62, w:8.6, h:0.58,
        fontSize:10, color: C.ink, fontFace: B, lineSpacingMultiple:1.25
      });
    });
    sr.addText("A.Y.L. De Zoysa · B00971364 · COM683 CW1", {
      x:0.7, y:5.32, w:5.5, h:0.22,
      fontSize:7.5, color: C.gray, fontFace: B
    });
    sr.addNotes(pg === 0
      ? "Reference slide 1 — attach after the 5-minute video with a 2-second delay per slide as the handbook requires."
      : "Reference slide 2 — these do not count toward the 5-minute limit."
    );
  });

  await pres.writeFile({ fileName: OUT });
  console.log("✓ Saved:", OUT);
}

build().catch(err => { console.error(err); process.exit(1); });
