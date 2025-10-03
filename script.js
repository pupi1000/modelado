// ========== TABS (CORREGIDO) ==========
const tabBtns = document.querySelectorAll('.tabBtn');
const tabs = document.querySelectorAll('main > .tab');
tabBtns.forEach(b => b.addEventListener('click', () => {
  tabBtns.forEach(x => x.classList.remove('active'));
  tabs.forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  document.getElementById(b.dataset.tab).classList.add('active');
}));

// ========== THEME ==========
const body = document.body;
const toggleTheme = document.getElementById('toggleTheme');
(function initTheme(){
  const saved = localStorage.getItem('toro-theme');
  if (saved === 'light') body.classList.add('light');
  else body.classList.remove('light');
  toggleTheme.textContent = body.classList.contains('light') ? '🌙 Neón' : '☀️ Claro';
})();
toggleTheme.addEventListener('click', () => {
  body.classList.toggle('light');
  localStorage.setItem('toro-theme', body.className);
  toggleTheme.textContent = body.classList.contains('light') ? '🌙 Neón' : '☀️ Claro';
});

// ========== 3D TILT ==========
document.querySelectorAll('.tilt').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const cx = r.left + r.width/2, cy = r.top + r.height/2;
    const dx = (e.clientX - cx) / r.width, dy = (e.clientY - cy) / r.height;
    const RX = (-dy * 10).toFixed(2)+'deg', RY = ( dx * 12).toFixed(2)+'deg';
    card.style.setProperty('--rx', RX);
    card.style.setProperty('--ry', RY);
  });
  card.addEventListener('mouseleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
});

// ========== CUSTOM NUMBER INPUTS ==========
document.querySelectorAll('.stepper-btn').forEach(button => {
    button.addEventListener('click', () => {
        const wrapper = button.parentElement;
        const input = wrapper.querySelector('input[type="number"]');
        if (button.classList.contains('stepper-up')) input.stepUp();
        else input.stepDown();
    });
});

// ========== Notificaciones (Toast) ==========
function showNotification(message) {
    const container = document.getElementById('notification-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => { toast.remove(); }, 3900);
}

// ========== NUEVO: Helper para mostrar resultados ==========
function displaySummary(containerId, metrics) {
    const container = document.getElementById(containerId);
    container.innerHTML = ''; // Limpiar resultados anteriores
    for (const [label, value] of Object.entries(metrics)) {
        const metricEl = document.createElement('div');
        metricEl.className = 'metric';

        const labelEl = document.createElement('span');
        labelEl.className = 'metric-label';
        labelEl.textContent = label;

        const valueEl = document.createElement('span');
        valueEl.className = 'metric-value';
        // Añadir clase 'bad' si el valor es negativo o contiene "No"
        if (String(value).includes('-') || String(value).includes('No')) {
            valueEl.classList.add('bad');
        }
        valueEl.textContent = value;

        metricEl.appendChild(labelEl);
        metricEl.appendChild(valueEl);
        container.appendChild(metricEl);
    }
}


// ========== RNG CON SEMILLA ==========
let RNG = mulberry32(Date.now() >>> 0);
function mulberry32(a){ /* ...código sin cambios... */ return function(){a|=0;a=(a+1831565813)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function reseed(seed){ const s = (!seed) ? (Date.now()>>>0) : (Number(seed)>>>0); RNG = mulberry32(s); return s; }
document.getElementById('btnSeed').addEventListener('click', () => { showNotification('Semilla establecida: ' + reseed(document.getElementById('seedGlobal').value)); });
const randInt = (a,b) => a + Math.floor(RNG()*(b-a+1));
const expMean  = mean => -mean*Math.log(1-RNG());


// ======================================================
// ========= LÓGICA DE SIMULACIÓN (ACTUALIZADA) =========
// ======================================================

document.getElementById('formOpt').addEventListener('submit', e=>{
  e.preventDefault();
  const iters = +document.getElementById('optIters').value || 2000;
  const k = +document.getElementById('optShow').value || 15;
  let best = {Z:-Infinity}, steps = [];
  for (let i=0;i<iters;i++){
    let x1 = RNG()*10, x2 = randInt(0, 100), x3 = 1 + RNG();
    if (x1 + x2 < 2) x2 = Math.ceil(2 - x1);
    x2 = Math.max(0, Math.round(x2));
    const Z = 2*x1 + 3*x2 - x3;
    steps.push({i,x1,x2,x3,Z});
    if (Z > best.Z) best = {x1,x2,x3,Z};
  }
  steps.sort((a,b)=>b.Z-a.Z);
  const shown = steps.slice(0,k);
  let txt = `Mejores ${shown.length} intentos (redondeados a 3 decimales):\n`;
  txt += shown.map(s=>`#${s.i}: Z=${s.Z.toFixed(3)} | x1=${s.x1.toFixed(3)}  x2=${s.x2}  x3=${s.x3.toFixed(3)}`).join('\n');
  document.getElementById('outOpt').textContent = txt;
  displaySummary('summaryOpt', {
    'Mejor Valor Z': best.Z.toFixed(4),
    'x₁': best.x1.toFixed(4),
    'x₂': best.x2,
    'x₃': best.x3.toFixed(4)
  });
});

document.getElementById('formDado1').addEventListener('submit', e=>{
  e.preventDefault();
  const n = +document.getElementById('nDado1').value || 1000;
  let gan = 0, wins=0, lines = [];
  const dado = () => 1 + Math.floor(RNG()*6);
  for (let i=1;i<=n;i++){
    const r = dado(), g = (r===1 || r===6) ? 5 : -2;
    gan += g; if (g>0) wins++;
    if (i<=20) lines.push(`Juego ${i}: salió ${r} → ${g>0?'+':''}${g} Bs`);
  }
  if (n>20) lines.push(`\n... (${n-20} líneas omitidas)`);
  document.getElementById('outDado1').textContent = lines.join('\n');
  displaySummary('summaryDado1', {
    'Ganancia Total': `${gan.toFixed(2)} Bs`,
    'Promedio/Juego': (gan/n).toFixed(4),
    'Éxitos': `${wins}/${n} (${(100*wins/n).toFixed(1)}%)`
  });
});

document.getElementById('formDado2').addEventListener('submit', e=>{
  e.preventDefault();
  const n = +document.getElementById('nDado2').value || 1000;
  let casa = 0, ganaJugador=0, lines = [];
  const dado = () => 1 + Math.floor(RNG()*6);
  for (let i=1;i<=n;i++){
    const s = dado() + dado();
    let varCasa = (s===7) ? -5 : 2;
    if (s===7) ganaJugador++;
    casa += varCasa;
    if (i<=20) lines.push(`Tiro ${i}: suma=${s} → ${varCasa>=0?'+':''}${varCasa} Bs para la casa`);
  }
  if (n>20) lines.push(`\n... (${n-20} líneas omitidas)`);
  document.getElementById('outDado2').textContent = lines.join('\n');
  displaySummary('summaryDado2', {
    'Ganancia Neta (Casa)': `${casa.toFixed(2)} Bs`,
    'Victorias Jugador': `${ganaJugador}/${n}`,
    '% Gana la Casa': `${(100*(n-ganaJugador)/n).toFixed(1)}%`
  });
});

document.getElementById('formTienda').addEventListener('submit', e=>{
  e.preventDefault();
  const NHA = +document.getElementById('NHA').value, CFD = +document.getElementById('CFD').value;
  const CUA = +document.getElementById('CUA').value, PVU = +document.getElementById('PVU').value;
  const sampleDiscrete = (v,p) => { let u=RNG(),a=0; for(let i=0;i<v.length;i++){a+=p[i];if(u<=a)return v[i]} return v[v.length-1]};
  const llegadas = [0,1,2,3,4], pLleg = [0.2,0.2,0.2,0.2,0.2];
  const valuesA  = [0,1,2,3], pArt = [0.2,0.3,0.4,0.1];
  let TART=0, lines = [];
  for (let h=1; h<=NHA; h++){
    const cli = sampleDiscrete(llegadas, pLleg); let vendidos=0;
    for (let c=0;c<cli;c++) vendidos += sampleDiscrete(valuesA, pArt);
    TART += vendidos; lines.push(`Hora ${h}: llegaron ${cli} clientes, vendidos ${vendidos} artículos`);
  }
  const ingreso = TART*PVU, costo = TART*CUA + CFD, GN = ingreso - costo;
  document.getElementById('outTienda').textContent = lines.join('\n');
  displaySummary('summaryTienda', {
    'Ganancia Neta': `${GN.toFixed(2)} Bs`,
    'Ingreso Total': `${ingreso.toFixed(2)} Bs`,
    'Costo Total': `${costo.toFixed(2)} Bs`,
    'Artículos Vendidos': TART
  });
});

document.getElementById('formGranja').addEventListener('submit', e=>{
  e.preventDefault();
  const D = +document.getElementById('G_dias').value, lam = +document.getElementById('G_lambda').value;
  const pRot = +document.getElementById('G_pRotos').value/100, pPol = +document.getElementById('G_pPollos').value/100;
  const pSur = +document.getElementById('G_pSobrev').value/100, Ph = +document.getElementById('G_ph').value, Pp = +document.getElementById('G_pp').value;
  const poissonInv = l => {let u=RNG(),k=0,p=Math.exp(-l),c=p;while(u>c){k++;p=p*l/k;c+=p;if(k>1000)break}return k};
  let puestos=0, rotos=0, pollos=0, muertos=0, huevosVend=0, lines=[];
  for (let d=1; d<=D; d++){
    const n = poissonInv(lam); puestos += n;
    const r = Math.round(n*pRot), nacen = Math.round((n-r)*pPol), quedan = Math.max(0,n-r-nacen);
    const m = Math.round(nacen*(1-pSur)), vivos = nacen - m;
    rotos += r; pollos += vivos; muertos += m; huevosVend += quedan;
    if (d<=20) lines.push(`Día ${d}: puestos=${n}, rotos=${r}, huevos vend=${quedan}, pollos vivos=${vivos}`);
  }
  if (D>20) lines.push(`\n... (${D-20} días omitidos)`);
  const ingreso = huevosVend*Ph + pollos*Pp;
  document.getElementById('outGranja').textContent = lines.join('\n');
  displaySummary('summaryGranja', {
    'Ingreso Total': `${ingreso.toFixed(2)} Bs`,
    'Huevos Vendidos': huevosVend,
    'Pollos Vendidos': pollos,
    'Total Rotos/Muertos': rotos + muertos
  });
});

document.getElementById('formInv').addEventListener('submit', e=>{
  e.preventDefault();
  const dias = +document.getElementById('I_dias').value, cap = +document.getElementById('I_cap').value;
  const media = +document.getElementById('I_media').value, R = +document.getElementById('I_rev').value;
  const Lmin = +document.getElementById('I_Lmin').value, Lmax = +document.getElementById('I_Lmax').value;
  const Corden = +document.getElementById('I_Corden').value, Chold = +document.getElementById('I_Chold').value;
  const Cadq = +document.getElementById('I_Cadq').value, Precio = +document.getElementById('I_P').value;
  let inv = cap, insat=0, ingreso=0, cPed=0, cMant=0, cAdq=0, pend=0, llega=0, lines=[];
  for (let d=1; d<=dias; d++){
    let lineaDia = `Día ${d}:`;
    if (pend>0 && d===llega){ inv += Math.min(pend, cap-inv); pend=0; lineaDia += ` [Llegó pedido]`; }
    if (d%R===0){
      const aPedir = Math.max(0, cap-inv-pend);
      if (aPedir>0){ const lead = randInt(Lmin,Lmax); pend=aPedir; llega=d+lead; cPed+=Corden; cAdq+=aPedir*Cadq; lineaDia += ` [Pedido ${aPedir.toFixed(1)} Kg]`; }
    }
    const dem = expMean(media), venta = Math.min(inv, dem);
    inv -= venta; ingreso += venta*Precio; insat += Math.max(0, dem-inv); cMant += inv*Chold;
    if (d<=30) lines.push(`${lineaDia} Venta=${venta.toFixed(1)} InvFin=${inv.toFixed(1)}`);
  }
  if (dias>30) lines.push(`\n... (${dias-30} días omitidos)`);
  const cTotal = cPed + cMant + cAdq, ganancia = ingreso - cTotal;
  document.getElementById('outInv').textContent = lines.join('\n');
  displaySummary('summaryInv', {
    'Ganancia Neta': `${ganancia.toFixed(2)} Bs`,
    'Demanda Insatisfecha': `${insat.toFixed(2)} Kg`,
    'Costo Total': `${cTotal.toFixed(2)} Bs`,
    'Capacidad Suficiente?': insat <= 1e-9 ? "Sí" : "No"
  });
});