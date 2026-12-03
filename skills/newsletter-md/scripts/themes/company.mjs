// Company internal: a full-width navy masthead, mono labels, numbered sections,
// IBM Plex type and one teal signal colour.

const NAVY = '#0b2538';
const TEAL = '#14b8a3';
const TEALD = '#0b7a6c';
const INK = '#18262f';
const MUTED = '#586a77';
const HAIR = '#cfd9df';

export default {
  id: 'company',
  label: 'Company internal',
  mood: 'Navy masthead band, mono labels, numbered sections, IBM Plex type and one teal signal.',
  fonts: ['IBM+Plex+Sans:ital,wght@0,400;0,600;1,400', 'IBM+Plex+Sans+Condensed:wght@600;700', 'IBM+Plex+Mono:wght@400;500', 'Noto+Sans+Arabic:wght@400..700'],
  email: {
    outer: '#e7ecef', paper: '#ffffff', ink: INK, muted: MUTED, accent: TEALD, accentInk: '#ffffff', rule: HAIR, soft: '#eaf4f2',
    head: "'Segoe UI','Helvetica Neue',Helvetica,Arial,sans-serif", body: "'Segoe UI','Helvetica Neue',Helvetica,Arial,'Geeza Pro',sans-serif",
    mast: 'band', sec: 'num', radius: 0, btn: 3, caps: true, band: NAVY, bandInk: '#ffffff', bandAccent: TEAL,
  },
  css: `
.theme-company{--fs:9.4pt;--rule:${HAIR};--rule-o:1;--ug:.95em;color:${INK};line-height:1.46;
  font-family:"IBM Plex Sans","Helvetica Neue",Arial,"Noto Sans Arabic","Geeza Pro",sans-serif}
.theme-company.c3{--fs:8.7pt}
.theme-company .mast{display:flex;flex-direction:column;position:relative;margin:calc(var(--mt) * -1) calc(var(--mx) * -1) 7mm;padding:var(--mt) var(--mx) 8.5mm;background:${NAVY};color:#fff}
.theme-company .mast::after{content:"";position:absolute;inset-inline:0;bottom:0;height:1.8mm;background:${TEAL}}
.theme-company .mast-meta{order:1;display:flex;gap:4mm;font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:.84em;letter-spacing:.1em;text-transform:uppercase;color:${TEAL};margin-bottom:3.4mm}
.theme-company .mast-date{color:#b8c9d4}
.theme-company .mast-title{order:2;font-family:"IBM Plex Sans Condensed","Arial Narrow",sans-serif;font-weight:700;font-size:3.5em;line-height:.95;text-transform:uppercase;letter-spacing:.01em}
.theme-company .mast-tag{order:3;margin-top:3mm;color:#c3d3dd;font-size:1.05em;max-width:135mm}
.theme-company .run{display:flex;justify-content:space-between;font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:.82em;letter-spacing:.1em;text-transform:uppercase;color:${MUTED};border-bottom:.5mm solid ${NAVY};padding-bottom:1.6mm;margin-bottom:5mm}
.theme-company .run-title{color:${NAVY};font-weight:500}
.theme-company .sheet-foot{border-top:.2mm solid ${HAIR};margin-top:2.4mm;font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:.78em;letter-spacing:.06em;text-transform:uppercase;color:${MUTED}}
.theme-company .u-sec h2{display:flex;align-items:baseline;gap:2.6mm;border-top:.7mm solid ${NAVY};padding-top:2mm;font-family:"IBM Plex Sans Condensed","Arial Narrow",sans-serif;font-weight:700;font-size:1.2em;letter-spacing:.07em;text-transform:uppercase;color:${NAVY};line-height:1.1}
.theme-company .u-sec h2::before{content:attr(data-n);font-family:"IBM Plex Mono",ui-monospace,monospace;font-weight:500;font-size:.72em;letter-spacing:.04em;color:${TEALD}}
.theme-company .u-sec{padding-bottom:2.4mm}
.theme-company .u-ah h3{font-weight:600;font-size:1.16em;line-height:1.2;color:${NAVY}}
.theme-company .byline{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:.76em;letter-spacing:.06em;text-transform:uppercase;color:${MUTED};margin-top:.4em}
.theme-company .u-ah{padding-bottom:.55em}
.theme-company .u-b ul,.theme-company .u-b ol{padding-inline-start:0;list-style:none;counter-reset:n}
.theme-company .u-b li{position:relative;padding-inline-start:1.3em}
.theme-company .u-b ul li::before{content:"";position:absolute;inset-inline-start:.1em;top:.5em;width:.45em;height:.45em;background:${TEAL}}
.theme-company .u-b ol li{counter-increment:n}
.theme-company .u-b ol li::before{content:counter(n,decimal-leading-zero);position:absolute;inset-inline-start:0;top:.1em;font:500 .76em "IBM Plex Mono",ui-monospace,monospace;color:${TEALD}}
.theme-company .u-b ol li{padding-inline-start:1.9em}
.theme-company .u-fig img{height:31mm}
.theme-company .u-fig figcaption{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:.72em;letter-spacing:.03em;color:${MUTED};border-inline-start:.7mm solid ${TEAL};padding-inline-start:2mm}
.theme-company .u-more{font-weight:600;font-size:.95em}
.theme-company .u-more a{color:${TEALD};text-decoration:none}
.theme-company .u-more a::after{content:" →"}
.theme-company .url{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:.76em;color:${MUTED};font-weight:400;margin-inline-start:1.6mm}
.theme-company .u-ev{display:grid;grid-template-columns:19mm minmax(0,1fr);column-gap:3.4mm;border-top:.2mm solid ${HAIR};padding-top:1.8mm}
.theme-company .u-ev>*{grid-column:2}
.theme-company .u-ev>.ev-when{grid-column:1;grid-row:1 / span 5;display:flex;flex-direction:column;min-width:15mm}
.theme-company .ev-date{font-family:"IBM Plex Mono",ui-monospace,monospace;font-weight:500;color:${TEALD};font-size:.86em;text-transform:uppercase;letter-spacing:.04em}
.theme-company .ev-time{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:.76em;color:${MUTED}}
.theme-company .ev-title{font-weight:600;font-size:1em;color:${NAVY}}
.theme-company .ev-where,.theme-company .ev-note{color:${MUTED};font-size:.93em}
.theme-company .ev-url{font-size:.82em;font-family:"IBM Plex Mono",ui-monospace,monospace}
.theme-company .u-call .box{background:#e8f4f1;border-inline-start:1.4mm solid ${TEAL};padding:4mm 4.2mm}
.theme-company .u-call h3{font-family:"IBM Plex Sans Condensed","Arial Narrow",sans-serif;font-weight:700;font-size:1.2em;text-transform:uppercase;letter-spacing:.05em;color:${NAVY};margin-bottom:.35em}
.theme-company .call-link{margin-top:.6em;font-weight:600}
.theme-company .call-link a{color:${TEALD}}
.theme-company .u-end{border-top:.2mm solid ${HAIR};padding-top:2.4mm;font-size:.84em;color:${MUTED}}
`,
};
