// GitHub org whose repos tagged with the `tausec` topic show up in the rope.
const OWNER = 'tau-security';

// Luminary 1A, BURN_BABY_BURN--MASTER_IGNITION_ROUTINE.agc (NASA / MIT IL, public domain)
const AGC = `# BURN, BABY, BURN -- MASTER IGNITION ROUTINE

		BANK	36
		SETLOC	P40S
		BANK
		EBANK=	WHICH
		COUNT*	$$/P40

# THE MASTER IGNITION ROUTINE IS DESIGNED FOR USE BY THE FOLLOWING LEM PROGRAMS:  P12, P40, P42, P61, P63.
# IT PERFORMS ALL FUNCTIONS IMMEDIATELY ASSOCIATED WITH APS OR DPS IGNITION:  IN PARTICULAR, EVERYTHING LYING
# BETWEEN THE PRE-IGNITION TIME CHECK -- ARE WE WITHIN 45 SECONDS OF TIG? -- AND TIG + 26 SECONDS, WHEN DPS
# PROGRAMS THROTTLE UP.
#
# VARIATIONS AMONG PROGRAMS ARE ACCOMODATED BY MEANS OF TABLES CONTAINING CONSTANTS (FOR AVEGEXIT, FOR
# WAITLIST, FOR PINBALL) AND TCF INSTRUCTIONS.  USERS PLACE THE ADRES OF THE HEAD OF THE APPROPRIATE TABLE
# (OF P61TABLE FOR P61LM, FOR EXAMPLE) IN ERASABLE REGISTER \`WHICH' (E4).  THE IGNITION ROUTINE THEN INDEXES BY
# WHICH TO OBTAIN OR EXECUTE THE PROPER TABLE ENTRY.  THE IGNITION ROUTINE IS INITIATED BY A TCF BURNBABY,
# THROUGH BANKJUMP IF NECESSARY.  THERE IS NO RETURN.
#
# THE MASTER IGNITION ROUTINE WAS CONCEIVED AND EXECUTED, AND (NOTA BENE) IS MAINTAINED BY ADLER AND EYLES.
#
#				HONI SOIT QUI MAL Y PENSE
#
#			TABLES FOR THE IGNITION ROUTINE
#
#				NOLI SE TANGERE

P12TABLE	VN	0674		# (0)
		TCF	ULLGNOT		# (1)
		TCF	COMFAIL3	# (2)
		TCF	GOCUTOFF	# (3)
		TCF	TASKOVER	# (4)
		TCF	P12SPOT		# (5)
		DEC	0		# (6)		NO ULLAGE
		EBANK=	WHICH
		2CADR	SERVEXIT	# (7)
		TCF	DISPCHNG	# (11)
		TCF	WAITABIT	# (12)
		TCF	P12IGN		# (13)
`;

// ---- hexdump wallpaper (real bytes of the routine above) ----
{
  const b = [...AGC.replace(/\t/g,' ')].map(c => c.charCodeAt(0)), out = [];
  for (let o = 0x7f8, i = 0; out.length < 140; o += 24, i = (i + 24) % b.length) {
    const row = Array.from({length:24}, (_, k) => b[(i + k) % b.length]);
    let hex = ''; for (let k = 0; k < 24; k += 2) hex += row[k].toString(16).padStart(2,'0') + row[k+1].toString(16).padStart(2,'0') + ' ';
    out.push(o.toString(16).padStart(8,'0') + ': ' + hex + ' ' + row.map(c => c === 10 ? '.' : String.fromCharCode(c)).join(''));
  }
  document.getElementById('hex').textContent = out.join('\n');
}

// ---- DSKY seven-segment registers ----
const SEGS = {a:[6,0,28,6],b:[34,5,6,28],c:[34,37,6,28],d:[6,64,28,6],e:[0,37,6,28],f:[0,5,6,28],g:[6,32,28,6]};
const DIG = {0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg',' ':''};
const digit = (d, x) => Object.entries(SEGS).map(([s,[sx,sy,w,h]]) =>
  `<rect class="seg${DIG[d].includes(s)?' on':''}" x="${x+sx}" y="${sy}" width="${w}" height="${h}" rx="2.5"/>`).join('');
function show(id, v, flash){
  const el = document.getElementById(id);
  el.classList.toggle('flash', !!flash);
  el.innerHTML = id.toUpperCase() + `<svg viewBox="0 0 92 70">${digit(v[0],0)+digit(v[1],52)}</svg>`;
}
function dsky(p, v, n, flash){ show('prog',p); show('verb',v,flash); show('noun',n,flash); }

// P63 braking phase, then the V99 N40 "please perform engine ignition" request waiting on PRO
dsky('63','06','63');
let armed = false;
setTimeout(() => { dsky('63','99','40',true); armed = true; }, 2600);

function proceed(){
  const crt = document.getElementById('crt');
  crt.classList.remove('flash'); void crt.offsetWidth; crt.classList.add('flash');
  dsky('63','06','63');
  if (armed) document.getElementById('listing').scrollIntoView();
  armed = false;
  setTimeout(() => { dsky('63','99','40',true); armed = true; }, 6000);
}
document.getElementById('pro').onclick = proceed;

// keyboard: Enter = PRO, type V35E for the lamp test
let keys = '';
addEventListener('keydown', e => {
  if (e.key === 'Enter' && document.activeElement === document.body) proceed();
  keys = (keys + e.key.toUpperCase()).slice(-4);
  if (keys === 'V35E') { dsky('88','88','88',true); setTimeout(() => dsky('63','99','40',true), 5000); }
});

// ---- greenbar listing ----
{
  const gh = `https://github.com/${OWNER}`;
  const L = [
    ['c','# TAU_SECURITY -- MASTER LISTING'],
    ['',''],
    ['','               BANK    01'],
    ['','               SETLOC  TAUSEC.ORG'],
    ['','               EBANK=  WHICH'],
    ['',''],
    ['c','# ############################################################'],
    ['c','# <b>SECURITY RESEARCH CLUB. FRANCISCAN UNIVERSITY.</b>'],
    ['c','# <b>WE BREAK THINGS. WITH PERMISSION.</b>'],
    ['c','# ############################################################'],
    ['c','#'],
    ['c','# WEEKLY      HACK NIGHT. HTB AND THM BOXES, TOGETHER.'],
    ['c','# SEASONAL    CTFS AND HACKATHONS, AS A TEAM.'],
    ['c','# ONGOING     BUG BOUNTIES. WHATEVER WE EARN, WE SPLIT.'],
    ['c','#'],
    ['c','# RULES OF ENGAGEMENT'],
    ['c','#   (1)  AUTHORIZED AND IN SCOPE, OR NOT AT ALL.'],
    ['c',`#   (2)  NO SCHOOL SYSTEMS. NOBODY ELSE'S WITHOUT IT IN WRITING.`],
    ['c','#   (3)  BEGINNERS WELCOME. NOBODY STARTS WITH ROOT.'],
    ['c','#'],
    ['c','#                  SI VIS PACEM, PARA BELLUM'],
    ['c','#'],
    ['',''],
    ['', `TAUTABLE       VN      0099        # (0)`],
    ['', `               TCF     <a href="#rope">ROPE</a>        # (1)   WHAT WE'VE WOVEN`],
    ['', `               TCF     <a href="${gh}">GITHUB</a>      # (2)   ${gh.replace('https://','')}`],
    ['', `               TCF     <a href="#card">CARD</a>        # (3)   THE DECK`],
    ['',''],
    ['c','# THERE IS NO RETURN.'],
  ];
  document.getElementById('lst').innerHTML = L.map(([c,t], i) =>
    `<div><span class="n">${String(i+45).padStart(4,'0')}</span><span class="${c}">${t}</span></div>`).join('');
}

// ---- core rope: repos tagged `tausec` ----
{
  const ol = document.getElementById('repos'), a = document.getElementById('gh');
  a.href = `https://github.com/${OWNER}`; a.textContent = `github.com/${OWNER}`;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  fetch(`https://api.github.com/search/repositories?q=topic:tausec+user:${OWNER}&sort=updated&per_page=30`)
    .then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(({items}) => {
      items = items.filter(r => /^https:\/\/github\.com\//.test(r.html_url));
      if (!items.length) throw 0;
      ol.innerHTML = items.map((r, i) => `<li><a href="${esc(r.html_url)}">
        <span class="ad">${(0o4000 + i).toString(8)}</span><span class="op">TCF</span>
        <span class="nm">${esc(r.name)}</span><span class="ds"># ${esc(r.description || '')}</span>
        <span class="st">${r.stargazers_count ? '★' + r.stargazers_count : ''}</span></a></li>`).join('');
    })
    .catch(() => { ol.innerHTML = `<li class="st">&nbsp;# ROPE UNREADABLE. GO TO THE SOURCE: <a href="https://github.com/${OWNER}">github.com/${OWNER}</a></li>`; });
}

// ---- IBM 029 punch card, real Hollerith codes ----
{
  const TXT = 'SI VIS PACEM, PARA BELLUM';
  const ROWS = ['12','11','0','1','2','3','4','5','6','7','8','9'];
  const code = c => {
    if (c >= 'A' && c <= 'I') return ['12', String(c.charCodeAt(0) - 64)];
    if (c >= 'J' && c <= 'R') return ['11', String(c.charCodeAt(0) - 73)];
    if (c >= 'S' && c <= 'Z') return ['0',  String(c.charCodeAt(0) - 81)];
    if (c >= '0' && c <= '9') return [c];
    return {',':['0','8','3'], '.':['12','8','3'], '-':['11'], '/':['0','1']}[c] || [];
  };
  const cols = Array.from({length:80}, (_, i) => code(TXT[i] || ' '));
  document.getElementById('cardtxt').innerHTML = [...TXT.padEnd(80)].map(c => `<i>${c}</i>`).join('');
  document.getElementById('holes').innerHTML = ROWS.map(r =>
    cols.map(c => `<i class="${c.includes(r) ? 'h' : (r==='12'||r==='11') ? 'z' : ''}">${r.length>1?'':r}</i>`).join('')).join('');
}
