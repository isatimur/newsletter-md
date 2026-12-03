// School playful: round letters, bright bubbles, tilted badges. Fredoka headings,
// Nunito text, four friendly colours on white.

const BLUE = '#2457d6';
const CORAL = '#f2523f';
const SUN = '#ffc933';
const GREEN = '#17a673';
const ORANGE = '#f08a00';
const INK = '#1c2340';

export default {
  id: 'school',
  label: 'School playful',
  mood: 'Round Fredoka letters, colour bubbles, tilted badges and rounded pictures.',
  fonts: ['Fredoka:wght@500;600;700', 'Nunito:ital,wght@0,400;0,700;1,400', 'Noto+Sans+Arabic:wght@400..700'],
  email: {
    outer: '#dfe8f7', paper: '#ffffff', ink: INK, muted: '#59607a', accent: BLUE, accentInk: '#ffffff', rule: '#cbd7f1', soft: '#fff6d6',
    head: "'Trebuchet MS','Arial Rounded MT Bold',Verdana,Arial,sans-serif", body: "Verdana,'Trebuchet MS',Geneva,Tahoma,Arial,sans-serif",
    mast: 'block', sec: 'pill', radius: 14, btn: 24, caps: false, pop: [BLUE, CORAL, GREEN, ORANGE], sun: SUN,
  },
  css: `
.theme-school{--fs:9.7pt;--rule:${BLUE};--rule-o:0;--ug:1em;color:${INK};line-height:1.5;
  font-family:"Nunito","Trebuchet MS",Verdana,"Noto Sans Arabic","Geeza Pro",sans-serif;
  background:radial-gradient(circle at 100% 0,#ffeaa6 0 24mm,transparent 24.3mm),radial-gradient(circle at 0 100%,#d3e4ff 0 30mm,transparent 30.3mm),radial-gradient(circle at 100% 100%,#ffd9d2 0 12mm,transparent 12.3mm),#fff}
.theme-school.c3{--fs:8.9pt}
.theme-school .u-sec[data-i="0"],.theme-school .u-ev[data-i="0"]{--c:${BLUE}}
.theme-school .u-sec[data-i="1"],.theme-school .u-ev[data-i="1"]{--c:${CORAL}}
.theme-school .u-sec[data-i="2"],.theme-school .u-ev[data-i="2"]{--c:${GREEN}}
.theme-school .u-sec[data-i="3"],.theme-school .u-ev[data-i="3"]{--c:${ORANGE}}
.theme-school .mast{display:flex;flex-direction:column;align-items:flex-start;margin-bottom:5.5mm;position:relative}
.theme-school .mast-meta{order:1;display:flex;gap:2.4mm;margin-bottom:2.6mm;font-family:"Fredoka",sans-serif;font-weight:600;font-size:.95em}
.theme-school .mast-issue{background:${CORAL};color:#fff;padding:.25em .9em;border-radius:99px;transform:rotate(-2.5deg)}
.theme-school .mast-date{background:#fff;border:.5mm solid ${INK};padding:.18em .8em;border-radius:99px;transform:rotate(1.5deg)}
.theme-school .mast-title{order:2;font-family:"Fredoka","Trebuchet MS",sans-serif;font-weight:700;font-size:3.7em;line-height:.98;color:${BLUE};letter-spacing:-.005em;text-shadow:.045em .045em 0 ${SUN};transform:rotate(-1.4deg);transform-origin:0 100%;padding-bottom:.05em}
.theme-school .mast-tag{order:3;margin-top:3.2mm;background:${SUN};color:${INK};font-weight:700;padding:.45em 1.1em;border-radius:5mm;transform:rotate(-.8deg);font-size:1.02em}
.theme-school .run{display:flex;justify-content:space-between;align-items:center;margin-bottom:5mm;font-family:"Fredoka",sans-serif;font-weight:600;color:${BLUE}}
.theme-school .run-meta{background:${SUN};color:${INK};padding:.1em .8em;border-radius:99px;font-size:.9em}
.theme-school .sheet-foot{font-family:"Fredoka",sans-serif;font-weight:500;color:#59607a}
.theme-school .pn{background:${BLUE};color:#fff;padding:.12em .8em;border-radius:99px}
.theme-school .u-sec{padding-bottom:2.2mm}
.theme-school .u-sec h2 span{display:inline-block;background:var(--c);color:#fff;font-family:"Fredoka",sans-serif;font-weight:600;font-size:1.28em;line-height:1.1;padding:.3em .95em;border-radius:99px;transform:rotate(-1.2deg)}
.theme-school .u-ah h3{font-family:"Fredoka",sans-serif;font-weight:600;font-size:1.3em;line-height:1.15;color:${INK}}
.theme-school .byline{font-weight:700;font-size:.88em;color:${CORAL};margin-top:.2em}
.theme-school .u-ah{padding-bottom:.5em}
.theme-school .u-b ul,.theme-school .u-b ol{padding-inline-start:0;list-style:none;counter-reset:n}
.theme-school .u-b li{position:relative;padding-inline-start:1.5em}
.theme-school .u-b ul li::before{content:"";position:absolute;inset-inline-start:.15em;top:.48em;width:.7em;height:.7em;border-radius:50%;background:${CORAL}}
.theme-school .u-b li:nth-child(3n+2)::before{background:${GREEN}}
.theme-school .u-b li:nth-child(3n)::before{background:${SUN}}
.theme-school .u-b ol li{counter-increment:n}
.theme-school .u-b ol li::before{content:counter(n);position:absolute;inset-inline-start:0;top:.12em;width:1.25em;height:1.25em;border-radius:50%;background:${BLUE};color:#fff;font:700 .8em/1.25em "Fredoka",sans-serif;text-align:center}
.theme-school .u-fig img{height:34mm;border-radius:4mm;border:.9mm solid ${SUN}}
.theme-school .u-fig figcaption{text-align:center;color:#59607a;font-weight:700}
.theme-school .u-more{font-family:"Fredoka",sans-serif;font-weight:600}
.theme-school .u-more a{display:inline-block;background:${BLUE};color:#fff;text-decoration:none;padding:.25em .9em;border-radius:99px}
.theme-school .url{display:block;color:#59607a;font-size:.82em;margin-top:.5em;font-family:"Nunito",sans-serif;font-weight:400}
.theme-school .u-ev{padding-top:1.4mm;border-top:.45mm dashed #c4cfe9}
.theme-school .ev-date{display:inline-block;background:var(--c);color:#fff;font-family:"Fredoka",sans-serif;font-weight:600;padding:.12em .8em;border-radius:99px}
.theme-school .ev-time{margin-inline-start:2mm;font-weight:700}
.theme-school .ev-title{font-family:"Fredoka",sans-serif;font-weight:600;font-size:1.08em;margin-top:.3em}
.theme-school .ev-where,.theme-school .ev-note{color:#59607a;font-size:.93em}
.theme-school .ev-url{font-size:.86em}
.theme-school .u-call .box{background:${SUN};border:.6mm dashed ${INK};border-radius:5mm;padding:4.4mm;transform:rotate(-.9deg)}
.theme-school .u-call h3{font-family:"Fredoka",sans-serif;font-weight:700;font-size:1.35em;line-height:1.1;margin-bottom:.35em}
.theme-school .call-link{margin-top:.6em;font-family:"Fredoka",sans-serif;font-weight:600}
.theme-school .u-end{border-top:.45mm dashed #c4cfe9;padding-top:2.4mm;font-size:.9em;color:#59607a}
`,
};
