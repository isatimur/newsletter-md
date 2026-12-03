// Neighbourhood association: a notice-board look. Forest-green masthead block with
// a marigold issue badge, slab-serif headings, tile dates, a flat-shadow callout.

const GREEN = '#1f5f46';
const GOLD = '#f4b41a';
const INK = '#1d2822';
const MUTED = '#55655d';
const HAIR = '#cdd8d1';

export default {
  id: 'neighbourhood',
  label: 'Neighbourhood association',
  mood: 'Notice-board look: green masthead block, marigold badge, slab-serif headings, tile dates.',
  fonts: ['Zilla+Slab:ital,wght@0,500;0,700;1,500', 'Work+Sans:ital,wght@0,400;0,600;1,400', 'Noto+Sans+Arabic:wght@400..700'],
  email: {
    outer: '#e6ece8', paper: '#ffffff', ink: INK, muted: MUTED, accent: GREEN, accentInk: '#ffffff', rule: HAIR, soft: '#fff3cc',
    head: "Rockwell,'Roboto Slab','Courier New',Georgia,serif", body: "'Trebuchet MS',Verdana,Arial,'Geeza Pro',sans-serif",
    mast: 'block', sec: 'bar', radius: 4, btn: 4, caps: false, band: GREEN, bandInk: '#ffffff', bandAccent: GOLD, sun: GOLD,
  },
  css: `
.theme-neighbourhood{--fs:9.5pt;--rule:${HAIR};--rule-o:1;--ug:1em;color:${INK};line-height:1.47;
  font-family:"Work Sans","Trebuchet MS",Arial,"Noto Sans Arabic","Geeza Pro",sans-serif}
.theme-neighbourhood.c3{--fs:8.8pt}
.theme-neighbourhood .mast{display:flex;flex-direction:column;position:relative;margin:calc(var(--mt) * -1) calc(var(--mx) * -1) 8mm;padding:calc(var(--mt) + 1mm) var(--mx) 8mm;background:${GREEN};color:#fff;border-bottom:2mm solid ${GOLD}}
.theme-neighbourhood .mast-meta{order:1;display:flex;gap:3mm;align-items:center;font-weight:600;font-size:.92em;letter-spacing:.06em;text-transform:uppercase;margin-bottom:3mm}
.theme-neighbourhood .mast-issue{background:${GOLD};color:${INK};padding:.25em .8em;border-radius:1mm;transform:rotate(-2.5deg);font-family:"Zilla Slab",serif;font-weight:700}
.theme-neighbourhood .mast-date{color:#cfe3d8}
.theme-neighbourhood .mast-title{order:2;font-family:"Zilla Slab","Rockwell",Georgia,serif;font-weight:700;font-size:3.9em;line-height:.95;letter-spacing:-.01em}
.theme-neighbourhood .mast-tag{order:3;margin-top:3mm;color:${GOLD};font-weight:600;font-size:1.06em}
.theme-neighbourhood .run{display:flex;justify-content:space-between;font-family:"Zilla Slab",serif;font-weight:700;color:${GREEN};border-bottom:.9mm solid ${GOLD};padding-bottom:1.4mm;margin-bottom:5mm;font-size:1.05em}
.theme-neighbourhood .run-meta{font-family:"Work Sans",sans-serif;font-weight:600;font-size:.82em;color:${MUTED};text-transform:uppercase;letter-spacing:.06em}
.theme-neighbourhood .sheet-foot{border-top:.2mm solid ${HAIR};margin-top:2.4mm;color:${MUTED};font-weight:600}
.theme-neighbourhood .pn{color:${GREEN}}
.theme-neighbourhood .u-sec{padding-bottom:2.4mm}
.theme-neighbourhood .u-sec h2{font-family:"Zilla Slab",Georgia,serif;font-weight:700;font-size:1.5em;line-height:1.05;color:${GREEN}}
.theme-neighbourhood .u-sec h2 span{display:inline-block;border-bottom:1mm solid ${GOLD};padding-bottom:.08em}
.theme-neighbourhood .u-ah h3{font-family:"Zilla Slab",Georgia,serif;font-weight:700;font-size:1.28em;line-height:1.12}
.theme-neighbourhood .byline{font-size:.85em;font-weight:600;color:${MUTED};margin-top:.25em}
.theme-neighbourhood .u-ah{padding-bottom:.5em}
.theme-neighbourhood .u-b ul,.theme-neighbourhood .u-b ol{padding-inline-start:0;list-style:none;counter-reset:n}
.theme-neighbourhood .u-b li{position:relative;padding-inline-start:1.4em}
.theme-neighbourhood .u-b ul li::before{content:"";position:absolute;inset-inline-start:.1em;top:.42em;width:.62em;height:.62em;background:${GOLD};border:.25mm solid ${GREEN};border-radius:50%}
.theme-neighbourhood .u-b ol li{counter-increment:n}
.theme-neighbourhood .u-b ol li::before{content:counter(n);position:absolute;inset-inline-start:0;top:.05em;width:1.3em;height:1.3em;background:${GREEN};color:#fff;border-radius:1mm;font:700 .78em/1.3em "Zilla Slab",serif;text-align:center}
.theme-neighbourhood .u-fig img{height:33mm;border:1.3mm solid #fff;box-shadow:0 .3mm 1.6mm rgba(0,0,0,.42);margin:0 .6mm}
.theme-neighbourhood .u-fig figcaption{font-style:italic;color:${MUTED};padding-top:.8mm}
.theme-neighbourhood .u-more{font-weight:600}
.theme-neighbourhood .u-more a{color:${GREEN};text-decoration:underline;text-decoration-color:${GOLD};text-decoration-thickness:.7mm;text-underline-offset:.7mm}
.theme-neighbourhood .url{font-size:.8em;color:${MUTED};font-weight:400;margin-inline-start:1.6mm}
.theme-neighbourhood .u-ev{border-top:.25mm solid ${HAIR};padding-top:1.8mm}
.theme-neighbourhood .ev-when{display:flex;align-items:center;gap:2.4mm;margin-bottom:.8mm}
.theme-neighbourhood .ev-date{background:${GREEN};color:#fff;font-family:"Zilla Slab",serif;font-weight:700;padding:.15em .6em;border-radius:1mm}
.theme-neighbourhood .ev-time{font-weight:600;color:${MUTED};font-size:.92em}
.theme-neighbourhood .ev-title{font-family:"Zilla Slab",serif;font-weight:700;font-size:1.12em;line-height:1.15}
.theme-neighbourhood .ev-where,.theme-neighbourhood .ev-note{color:${MUTED};font-size:.93em}
.theme-neighbourhood .ev-url{font-size:.84em}
.theme-neighbourhood .u-call .box{background:${GOLD};color:${INK};border:.6mm solid ${INK};box-shadow:1.5mm 1.5mm 0 ${INK};padding:4.2mm;margin:0 1.6mm 0 0}
.theme-neighbourhood .u-call h3{font-family:"Zilla Slab",serif;font-weight:700;font-size:1.35em;line-height:1.08;margin-bottom:.35em}
.theme-neighbourhood .call-link{margin-top:.6em;font-weight:600}
.theme-neighbourhood .u-end{border-top:.25mm solid ${HAIR};padding-top:2.4mm;font-size:.86em;color:${MUTED}}
`,
};
