let modoActual = 'eq'; // 'eq', 'lt', 'le', 'gt', 'ge'

function formatear(numero, decimales = 4) {
  return numero.toFixed(decimales).replace('.', ',');
}

// Convierte un texto de input a número, devolviendo NaN si está vacío
function leerNumero(idElemento) {
  const texto = document.getElementById(idElemento).value.trim().replace(',', '.');
  if (texto === '') return NaN;
  return Number(texto);
}

function validarEntradas(mu, x) {
  let valido = true;

  const campoLambda = document.getElementById('campo-lambda');
  const errLambda = document.getElementById('err-lambda');
  const campoK = document.getElementById('campo-k');
  const errK = document.getElementById('err-k');

  if (!Number.isFinite(mu) || mu <= 0) {
    campoLambda.classList.add('invalido');
    errLambda.textContent = 'μ debe ser un número mayor que 0.';
    valido = false;
  } else {
    campoLambda.classList.remove('invalido');
    errLambda.textContent = '';
  }

  if (!Number.isFinite(x) || !Number.isInteger(x) || x < 0 || x > 170) {
    campoK.classList.add('invalido');
    errK.textContent = 'X debe ser un número entero entre 0 y 170.';
    valido = false;
  } else {
    campoK.classList.remove('invalido');
    errK.textContent = '';
  }

  return valido;
}

function actualizarPantalla() {
  const mu = leerNumero('lambda-num');
  const x = leerNumero('k');

  const esValido = validarEntradas(mu, x);
  document.getElementById('alerta').classList.toggle('visible', !esValido);
  document.querySelector('.resultado').style.opacity = esValido ? '1' : '0.55';
  if (!esValido) return;

  // Llamamos a tu función de poisson.js
  const res = calcularPoisson(mu, x);
  if (res.error) {
    document.getElementById('alerta').classList.add('visible');
    return;
  }

  const mapaValores = {
    eq: res.probExacta,
    lt: res.pMenorQue,
    le: res.pMenorIgual,
    gt: res.pMayorQue,
    ge: res.pMayorIgual
  };

  const mapaTextos = {
    eq: 'exactamente',
    lt: 'menos de',
    le: 'como máximo',
    gt: 'más de',
    ge: 'al menos'
  };

  const mapaSignos = {
    eq: '=',
    lt: '<',
    le: '≤',
    gt: '>',
    ge: '≥'
  };

  const valorPrincipal = mapaValores[modoActual];
  const textoPrincipal = `Probabilidad de ${mapaTextos[modoActual]} ${x} evento${x === 1 ? '' : 's'}`;
  const formulaPrincipal = `P(X ${mapaSignos[modoActual]} ${x}) = ${formatear(valorPrincipal)}`;

  // Resultado principal y estadísticos
  document.getElementById('res-etq').textContent = textoPrincipal;
  document.getElementById('res-pct').textContent = formatear(valorPrincipal * 100, 2) + '%';
  document.getElementById('res-sub').textContent = formulaPrincipal;

  document.getElementById('st-media').textContent = formatear(mu, 2);
  document.getElementById('st-var').textContent = formatear(mu, 2);
  document.getElementById('st-de').textContent = formatear(Math.sqrt(mu), 2);

  // Las 5 tarjetas resumen
  const tarjetas = [
    { clave: 'eq', titulo: `Exactamente ${x}`, valor: res.probExacta },
    { clave: 'lt', titulo: `Menos de ${x}`, valor: res.pMenorQue },
    { clave: 'le', titulo: `Como máximo ${x}`, valor: res.pMenorIgual },
    { clave: 'gt', titulo: `Más de ${x}`, valor: res.pMayorQue },
    { clave: 'ge', titulo: `Al menos ${x}`, valor: res.pMayorIgual }
  ];

  tarjetas.forEach((t) => {
    document.getElementById(`mi-${t.clave}-t`).textContent = t.titulo;
    document.getElementById(`mi-${t.clave}`).textContent = formatear(t.valor);
    document.querySelector(`[data-mini="${t.clave}"]`).classList.toggle('activo', t.clave === modoActual);
  });

  // Tabla completa con las 5 probabilidades
  const fin = Math.min(170, Math.max(x + 3, Math.ceil(mu + 4 * Math.sqrt(mu)), 10));
  const ini = Math.max(0, Math.min(x - 15, fin - 30));
  let filas = '';

  for (let i = ini; i <= fin; i++) {
    const filaRes = calcularPoisson(mu, i);
    if (filaRes.error) continue;

    const clase = i === x ? ' class="marcada"' : '';
    filas += `<tr${clase}>
      <td>${i}</td>
      <td>${formatear(filaRes.probExacta)}</td>
      <td>${formatear(filaRes.pMenorQue)}</td>
      <td>${formatear(filaRes.pMenorIgual)}</td>
      <td>${formatear(filaRes.pMayorQue)}</td>
      <td>${formatear(filaRes.pMayorIgual)}</td>
    </tr>`;
  }

  document.getElementById('tabla').innerHTML = filas;
  document.getElementById('tabla-titulo').textContent = `Tabla de probabilidades (μ = ${formatear(mu, 2)})`;

  // Paso a paso según el modo elegido
  const muTxt = formatear(mu, 2);
  if (modoActual === 'eq') {
    document.getElementById('paso').textContent =
      `P(X = ${x}) = (${muTxt}^${x} · e^(-${muTxt})) / ${x}! = ${formatear(res.probExacta)}`;
  } else if (modoActual === 'lt') {
    document.getElementById('paso').textContent =
      x === 0 ? 'P(X < 0) = 0' : `P(X < ${x}) = P(X ≤ ${x}) − P(X = ${x}) = ${formatear(res.pMenorQue)}`;
  } else if (modoActual === 'le') {
    document.getElementById('paso').textContent =
      `P(X ≤ ${x}) = Σ P(X = i), i = 0 … ${x} = ${formatear(res.pMenorIgual)}`;
  } else if (modoActual === 'gt') {
    document.getElementById('paso').textContent =
      `P(X > ${x}) = 1 − P(X ≤ ${x}) = ${formatear(res.pMayorQue)}`;
  } else {
    document.getElementById('paso').textContent =
      `P(X ≥ ${x}) = 1 − P(X < ${x}) = ${formatear(res.pMayorIgual)}`;
  }
}

// Eventos de la interfaz
document.getElementById('lambda-rango').addEventListener('input', (e) => {
  document.getElementById('lambda-num').value = e.target.value;
  document.getElementById('lambda-ver').textContent = e.target.value.replace('.', ',');
  actualizarPantalla();
});

document.getElementById('lambda-num').addEventListener('input', (e) => {
  const textoLimpio = e.target.value.trim().replace(',', '.');
  const val = textoLimpio === '' ? NaN : Number(textoLimpio);

  document.getElementById('lambda-ver').textContent = Number.isNaN(val) ? '—' : textoLimpio.replace('.', ',');
  if (Number.isFinite(val) && val >= 0.1 && val <= 20) {
    document.getElementById('lambda-rango').value = val;
  }
  actualizarPantalla();
});

document.getElementById('k').addEventListener('input', actualizarPantalla);

document.querySelectorAll('.modo').forEach((boton) => {
  boton.addEventListener('click', () => {
    modoActual = boton.dataset.modo;
    document.querySelectorAll('.modo').forEach((b) => b.classList.toggle('activo', b === boton));
    actualizarPantalla();
  });
});

document.getElementById('form').addEventListener('submit', (e) => {
  e.preventDefault();
  actualizarPantalla();
});

// Primera carga
actualizarPantalla();