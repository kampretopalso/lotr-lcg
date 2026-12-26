
const paths={
tree:'M32 61C28 54 22 59 17 60Q24 55 29 54Q33 49 30 39C26 34 18 41 11 34Q17 37 22 35C18 31 11 33 6 27Q12 30 16 29L10 22Q20 31 30 33Q29 28 23 25Q16 24 15 16Q18 21 22 21Q19 15 23 10Q21 19 29 23Q28 18 32 10Q36 18 35 23Q43 19 41 10Q45 15 42 21Q46 21 49 16Q48 24 41 25Q35 28 34 33Q44 31 54 22L48 29Q52 30 58 27Q53 33 46 33L42 35Q47 37 53 34C46 41 38 34 34 39Q31 49 35 54Q40 55 47 60C42 59 36 54 32 61Z M32 1L33 5 37 6 33 7 32 11 31 7 27 6 31 5Z M15 8l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z M49 8l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z M7 16l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z M57 16l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z',
eye:'M2 12Q12 0 22 12Q12 24 2 12ZM7.5 12a4.5 4.5 0 1 0 9 0 4.5 4.5 0 1 0-9 0M12 9v6M12 2v2M4 5l2 2M20 5l-2 2',
coin:'M2.5 12a9.5 9.5 0 1 0 19 0 9.5 9.5 0 1 0-19 0M5 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0M12 7l3 5-3 5-3-5Z',
cards:'M6 17l-2 1L1 5l9-2 .6 2M7 7l10-3 4 14-10 3Z M11 11l2-3 4 4-2 4Z',
flag:'M5 22V3m0 1c6-6 8 5 16 0l-3 5 3 4c-8 5-10-6-16 0',
mount:'M1 20 9 5l5 9 3-6 6 12ZM6 11l3 1 2-2M14 14l-2 4M15 3h.01',
combat:'M3 3l5 1 12 15-1 1L4 8ZM15 20l5-5M4 19l6-7M14 8l3-4 4-1-1 5-5 4M4 15l5 5M3 21l3-3m12 0 3 3',
sun:'M12 1V4M4 5l2 2M20 5l-2 2M1 13h3m16 0h3M6 15a6 6 0 1 1 12 0M2 16h20M5 19h14M9 22h6',
sword:'M20 1 22 2 21 8 10 17 7 14ZM4 12l8 8m-5-3-5 5m15-15-8 8',
shield:'M12 2Q17 5 21 5Q21 18 12 22Q3 18 3 5Q7 5 12 2ZM12 6v12',
heart:'M12 21 3 12C-2 4 8 0 12 7C16 0 26 4 21 12Z',
star:'M12 1l2 8 8 3-8 2-2 9-2-9-8-2 8-3Z M5 4l2 2m12-2-2 2M5 20l2-2m12 2-2-2',
crown:'M4 16 2 6l6 5 4-8 4 8 6-5-2 10Q12 14 4 16ZM5 19Q12 17 19 19M12 10v2',
pine:'M12 1 6 9h3l-5 6h4l-6 5h20l-6-5h4l-5-6h3ZM12 20v3',
ally:'M4 20c1-5 3-6 6-7-5-2-4-10 2-10s7 8 2 10c3 1 5 2 6 7ZM1 16l4-4Q1 8 5 5M23 16l-4-4q4-4 0-7',
gem:'M12 2l7 6-1 9-6 5-6-5-1-9ZM12 2 9 9l3 13 3-13ZM5 8l10 1 4-1',
bolt:'M14 1 4 14h7l-1 9 10-14h-7Z',
log:'M6 3h14l-2 16q0 3-3 3H5M5 22q-3 0-3-5h12q0 5 3 4M4 17 6 3Q1 2 2 7h3M9 8h7m-8 4h7',
book:'M12 6Q8 2 2 4v15Q8 17 12 21Q16 17 22 19V4Q16 2 12 6ZM12 6v15M5 8l4 1M5 12l4 1m6-4 4-1m-4 5 4-1',
menu:'M3 6h18M3 12h18M3 18h18',close:'M5 5l14 14M19 5 5 19',
undo:'M9 4 2 10l7 6M3 10h10q8 0 8 9',
next:'M3 12h17M14 5l7 7-7 7',
sound:'M2 9h4l6-5v16l-6-5H2ZM16 9q3 3 0 6M19 5q7 7 0 14',
mute:'M2 9h4l6-5v16l-6-5H2ZM16 9l6 6m0-6-6 6',
swap:'M2 7h19l-5-5M22 17H3l5 5',
check:'M3 12l6 6 12-12',down:'M4 9l8 8 8-8',info:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 11v6M12 7v.3',
spider:'M8 15a4 6 0 1 0 8 0 4 6 0 1 0-8 0M10 9Q9 4 12 5Q15 4 14 9M8 13 4 9 6 2M16 13l4-4-2-7M8 14 2 12 1 6M16 14l6-2 1-6M8 15l-5 1-2 5M16 15l5 1 2 5M9 17l-3 2-1 4M15 17l3 2 1 4',
leaf:'M21 2C13 5 2 4 3 15s21 4 18-13ZM2 22 16 9m-6 5V9m0 5h6'
}
function icon(name,cl=''){return `<svg aria-hidden="true" class="ico ${cl}" viewBox="0 0 ${name==='tree'?'64 64':'24 24'}" stroke="currentColor" stroke-width="${name==='tree'?0:1.65}" stroke-linejoin="round" stroke-linecap="round" fill="${['tree','heart','star'].includes(name)?'currentColor':'none'}"><path d="${paths[name]||paths.star}"/></svg>`}
const emblem=type=>({Hero:'crown',Ally:'ally',Enemy:'combat',Event:'bolt',Location:'pine',Attachment:'gem',Objective:'gem',Treachery:'eye',Quest:'flag'}[type]||'ally');
const corner=`<svg viewBox="0 0 44 44" class="curl"><path d="M1 42V1H42M1 26Q5 8 20 8C31 8 26 14 22 11Q17 7 34 1M26 1Q8 5 8 20C8 31 14 26 11 22Q7 17 1 34M1 1L11 11" stroke="currentColor" fill="none" stroke-width="1"/><path d="M3 3q9 0 11 11Q3 12 3 3M2 28l3 5-3 7m26-38 5 3 7-3" fill="currentColor"/></svg>`;
const frame=`<i class="frame">${corner.repeat(4)}</i>`;
function seal(sym){
 let rays='';
 for(let i=0;i<16;i++)rays+=`<path transform="rotate(${i*22.5} 60 60)" d="M60 19L${i%2?'57 15 60 8 63 15':'55 12 60 0 65 12'}Z M60 25V10"/>`;
 return `<div class="seal"><svg viewBox="0 0 120 120" stroke="currentColor" fill="none"><circle cx="60" cy="60" r="36"/><circle cx="60" cy="60" r="40"/>${rays}</svg>${icon(sym)}</div>`
}
