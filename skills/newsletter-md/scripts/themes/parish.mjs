// Parish bulletin: a centred masthead between double rules, small-caps headings,
// justified Caslon text with a drop cap, and one colour: church-door wine.

const WINE = '#6b1a2e';
const INK = '#221d1a';
const MUTED = '#6a625c';

export default {
  id: 'parish',
  label: 'Parish bulletin',
  mood: 'Centred masthead between rules, small-caps headings, justified Caslon, one wine-red accent.',
  fonts: ['Cormorant+SC:wght@500;600;700', 'Libre+Caslon+Text:ital,wght@0,400;0,700;1,400', 'Noto+Naskh+Arabic:wght@400..700'],
  email: {
    outer: '#e8e6e3', paper: '#ffffff', ink: INK, muted: MUTED, accent: WINE, accentInk: '#ffffff', rule: '#c9b9bc', soft: '#f7f1f2',
    head: "'Palatino Linotype',Palatino,'Book Antiqua',Georgia,'Times New Roman',serif", body: "Georgia,'Times New Roman',Times,'Geeza Pro',serif",
    mast: 'center', sec: 'rules', radius: 0, btn: 2, caps: true,
  },
  css: `
.theme-parish{--fs:9.7pt;--rule:${WINE};--rule-o:.3;--ug:.95em;color:${INK};line-height:1.47;
  font-family:"Libre Caslon Text","Iowan Old Style",Baskerville,Georgia,"Noto Naskh Arabic","Geeza Pro",serif}
.theme-parish.c3{--fs:8.9pt}
.theme-parish .mast{display:flex;flex-direction:column;align-items:center;text-align:center;border-top:.7mm solid ${WINE};padding-top:5mm;margin-bottom:6mm;padding-bottom:4.5mm;border-bottom:1.1mm double ${WINE}}
.theme-parish .mast-title{order:1;font-family:"Cormorant SC","Libre Caslon Text",serif;font-weight:600;font-size:3.7em;line-height:1;letter-spacing:.03em;color:${WINE};margin-bottom:2.4mm}
.theme-parish .mast-tag{order:2;font-style:italic;font-size:1.08em;color:#4a443f}
.theme-parish .mast-meta{order:3;margin-top:3.6mm;display:flex;justify-content:center;font-family:"Cormorant SC",serif;font-weight:600;letter-spacing:.16em;font-size:1.08em;color:${WINE};padding:1.4mm 7mm;border-top:.2mm solid ${WINE};border-bottom:.2mm solid ${WINE}}
.theme-parish .mast-issue:not(:last-child)::after{content:"✠";margin-inline:3.5mm;font-size:.8em}
.theme-parish .run{display:flex;justify-content:space-between;font-family:"Cormorant SC",serif;font-weight:600;letter-spacing:.1em;color:${WINE};border-bottom:.2mm solid ${WINE};padding-bottom:1.4mm;margin-bottom:5mm;font-size:1.08em}
.theme-parish .sheet-foot,.theme-parish.sheet-foot{border-top:.2mm solid ${WINE};margin-top:2.4mm;font-family:"Cormorant SC",serif;font-weight:600;letter-spacing:.1em;color:${WINE};font-size:.95em}
.theme-parish .u-sec h2{display:flex;align-items:center;gap:3mm;justify-content:center;font-family:"Cormorant SC",serif;font-weight:700;font-size:1.32em;letter-spacing:.14em;color:${WINE};line-height:1.1}
.theme-parish .u-sec h2::before,.theme-parish .u-sec h2::after{content:"";flex:1;border-top:.2mm solid ${WINE}}
.theme-parish .u-sec{padding-bottom:1.6mm}
.theme-parish .u-ah h3{font-weight:700;font-size:1.2em;line-height:1.2}
.theme-parish .byline{font-style:italic;font-size:.92em;color:${WINE};margin-top:.2em}
.theme-parish .u-ah{padding-bottom:.55em}
.theme-parish .u-b p{text-align:justify}
.theme-parish .u-b:not(.first) p{text-indent:1.15em}
.theme-parish .u-b.first p::first-letter{font-family:"Cormorant SC",serif;font-weight:700;font-size:3em;float:left;line-height:.8;padding:.06em .08em 0 0;color:${WINE}}
.theme-parish .u-b ul,.theme-parish .u-b ol{padding-inline-start:0;list-style:none;counter-reset:n}
.theme-parish .u-b li{position:relative;padding-inline-start:1.2em}
.theme-parish .u-b ul li::before{content:"–";position:absolute;inset-inline-start:.2em;color:${WINE};font-weight:700}
.theme-parish .u-b ol li{counter-increment:n}
.theme-parish .u-b ol li::before{content:counter(n) ".";position:absolute;inset-inline-start:0;color:${WINE};font-weight:700}
.theme-parish .u-fig img{height:32mm;border:.2mm solid ${WINE};padding:.9mm;background:#fff}
.theme-parish .u-fig figcaption{text-align:center;font-style:italic;color:${MUTED}}
.theme-parish .u-more{text-align:right;font-family:"Cormorant SC",serif;font-weight:700;letter-spacing:.08em;color:${WINE};font-size:1.05em}
.theme-parish .u-more a{text-decoration:none;border-bottom:.2mm solid ${WINE}}
.theme-parish .url{font-family:"Libre Caslon Text",serif;font-style:normal;font-weight:400;letter-spacing:0;font-size:.82em;color:${MUTED};margin-inline-start:1.4mm}
.theme-parish .u-ev{border-top:.2mm dotted ${WINE};padding-top:1.7mm}
.theme-parish .ev-date{font-family:"Cormorant SC",serif;font-weight:700;color:${WINE};letter-spacing:.07em;font-size:1.12em}
.theme-parish .ev-time{margin-inline-start:2.4mm;font-style:italic}
.theme-parish .ev-title{font-size:1em;font-weight:700;margin-top:.1em}
.theme-parish .ev-where,.theme-parish .ev-note{font-style:italic;color:${MUTED};font-size:.94em}
.theme-parish .ev-url{font-size:.86em;color:${MUTED}}
.theme-parish .u-call .box{border:.25mm solid ${WINE};outline:.25mm solid ${WINE};outline-offset:-1.5mm;padding:4.6mm 4mm;text-align:center;background:#f9f3f4}
.theme-parish .u-call h3{font-family:"Cormorant SC",serif;font-weight:700;letter-spacing:.1em;font-size:1.3em;color:${WINE};margin-bottom:.35em}
.theme-parish .u-call p{font-style:italic}
.theme-parish .call-link{margin-top:.7em;font-style:normal!important;font-family:"Cormorant SC",serif;font-weight:700;letter-spacing:.08em;color:${WINE}}
.theme-parish .u-end{border-top:.2mm solid ${WINE};padding-top:2.4mm;text-align:center;font-style:italic;font-size:.88em;color:${MUTED}}
`,
};
