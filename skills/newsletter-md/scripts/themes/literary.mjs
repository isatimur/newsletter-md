// Literary magazine: a huge italic Fraunces masthead, hairlines, roman-numeral
// sections, Newsreader text with drop caps, and one deep teal-blue.

const INK = '#15181b';
const TEAL = '#0f4c5c';
const MUTED = '#5a6068';
const HAIR = '#c9cdd1';

export default {
  id: 'literary',
  label: 'Literary magazine',
  mood: 'Huge italic masthead, hairlines, roman-numeral sections, Newsreader text with drop caps.',
  fonts: ['Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;1,9..144,300;1,9..144,400', 'Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400', 'Noto+Naskh+Arabic:wght@400..700'],
  email: {
    outer: '#ebecee', paper: '#ffffff', ink: INK, muted: MUTED, accent: TEAL, accentInk: '#ffffff', rule: HAIR, soft: '#eef3f4',
    head: "Georgia,'Times New Roman',Times,serif", body: "Georgia,'Times New Roman',Times,'Geeza Pro',serif",
    mast: 'center', sec: 'italic', radius: 0, btn: 0, caps: true, italicHead: true,
  },
  css: `
.theme-literary{--fs:9.9pt;--rule:${INK};--rule-o:.22;--gap:7mm;--ug:1em;color:${INK};line-height:1.46;
  font-family:"Newsreader","Iowan Old Style",Georgia,"Noto Naskh Arabic","Geeza Pro",serif}
.theme-literary.c3{--fs:9.1pt;--gap:5.5mm}
.theme-literary .mast{display:flex;flex-direction:column;align-items:center;text-align:center;margin-bottom:6mm;border-top:1.2mm solid ${INK};padding-top:2.2mm}
.theme-literary .mast-meta{order:1;align-self:stretch;display:flex;justify-content:space-between;font-size:.86em;letter-spacing:.2em;text-transform:uppercase;font-weight:600;padding-bottom:1.8mm;border-bottom:.2mm solid ${INK}}
.theme-literary .mast-title{order:2;font-family:"Fraunces",Georgia,serif;font-style:italic;font-weight:300;font-size:5em;line-height:.98;letter-spacing:-.025em;margin:5mm 0 1.8mm;font-variation-settings:"opsz" 144}
.theme-literary .mast-tag{order:3;font-style:italic;font-size:1.12em;color:${MUTED};padding-bottom:4.5mm;border-bottom:.2mm solid ${INK};align-self:stretch}
.theme-literary .run{display:flex;justify-content:space-between;align-items:baseline;border-bottom:.2mm solid ${INK};padding-bottom:1.4mm;margin-bottom:5mm;font-size:.88em;letter-spacing:.18em;text-transform:uppercase;font-weight:600}
.theme-literary .run-title{font-family:"Fraunces",serif;font-style:italic;font-weight:400;text-transform:none;letter-spacing:0;font-size:1.3em}
.theme-literary .sheet-foot{border-top:.2mm solid ${INK};margin-top:2.4mm;font-size:.86em;letter-spacing:.14em;text-transform:uppercase;color:${MUTED}}
.theme-literary .u-sec{padding-bottom:2.6mm}
.theme-literary .u-sec h2{font-family:"Fraunces",Georgia,serif;font-style:italic;font-weight:400;font-size:1.85em;line-height:1.02;color:${TEAL};font-variation-settings:"opsz" 96}
.theme-literary .u-sec h2::before{content:attr(data-r);display:block;font-family:"Newsreader",serif;font-style:normal;font-weight:600;font-size:.4em;letter-spacing:.3em;color:${MUTED};margin-bottom:.8em}
.theme-literary .u-sec h2::after{content:"";display:block;width:12mm;border-top:.45mm solid ${TEAL};margin-top:.5em}
.theme-literary .u-ah h3{font-family:"Fraunces",Georgia,serif;font-weight:500;font-size:1.4em;line-height:1.1;font-variation-settings:"opsz" 72}
.theme-literary .byline{font-size:.86em;letter-spacing:.16em;text-transform:uppercase;font-weight:600;color:${MUTED};margin-top:.5em}
.theme-literary .u-ah{padding-bottom:.6em}
.theme-literary .u-b p{text-align:justify;hyphens:auto}
.theme-literary .u-b.first p::first-letter{font-family:"Fraunces",Georgia,serif;font-weight:400;font-size:3.7em;float:left;line-height:.78;padding:.07em .08em 0 0;color:${TEAL}}
.theme-literary .u-b ul,.theme-literary .u-b ol{padding-inline-start:0;list-style:none;counter-reset:n}
.theme-literary .u-b li{position:relative;padding-inline-start:1.3em}
.theme-literary .u-b ul li::before{content:"—";position:absolute;inset-inline-start:0;color:${TEAL}}
.theme-literary .u-b ol li{counter-increment:n}
.theme-literary .u-b ol li::before{content:counter(n);position:absolute;inset-inline-start:0;font-family:"Fraunces",serif;font-style:italic;color:${TEAL}}
.theme-literary .u-fig img{height:34mm;filter:saturate(.9)}
.theme-literary .u-fig figcaption{font-style:italic;color:${MUTED};padding-top:1mm;border-top:.2mm solid ${INK};margin-top:1.6mm}
.theme-literary .u-more{font-style:italic;color:${TEAL}}
.theme-literary .u-more a{text-decoration:none;border-bottom:.2mm solid ${TEAL}}
.theme-literary .url{font-size:.82em;color:${MUTED};font-style:normal;margin-inline-start:1.6mm}
.theme-literary .u-ev{border-top:.2mm solid ${INK};padding-top:1.7mm}
.theme-literary .ev-date{font-family:"Fraunces",serif;font-style:italic;color:${TEAL};font-size:1.1em}
.theme-literary .ev-time{margin-inline-start:2.4mm;color:${MUTED};font-size:.92em;letter-spacing:.04em}
.theme-literary .ev-title{font-family:"Fraunces",serif;font-weight:500;font-size:1.08em;line-height:1.15;margin-top:.15em}
.theme-literary .ev-where,.theme-literary .ev-note{color:${MUTED};font-style:italic;font-size:.95em}
.theme-literary .ev-url{font-size:.85em;color:${MUTED}}
.theme-literary .u-call .box{border-top:.45mm solid ${INK};border-bottom:.45mm solid ${INK};padding:4.6mm 1.5mm;text-align:center}
.theme-literary .u-call h3{font-size:.84em;letter-spacing:.24em;text-transform:uppercase;font-weight:600;color:${TEAL};margin-bottom:.9em}
.theme-literary .u-call p{font-family:"Fraunces",Georgia,serif;font-style:italic;font-size:1.18em;line-height:1.32;font-variation-settings:"opsz" 36}
.theme-literary .call-link{margin-top:.9em;font-family:"Newsreader",serif!important;font-style:normal!important;font-size:.9em!important;letter-spacing:.12em;text-transform:uppercase}
.theme-literary .u-end{border-top:.2mm solid ${INK};padding-top:2.4mm;text-align:center;font-style:italic;font-size:.9em;color:${MUTED}}
`,
};
