function calcularPoisson(mu, x) {
  // Validación básica de parámetros:
  // mu debe ser un número finito mayor o igual a 0
  // x debe ser un número entero mayor o igual a 0
  if (!Number.isFinite(mu) || mu < 0 || !Number.isInteger(x) || x < 0) {
    return {
      error: "Ingresa un promedio (μ) mayor o igual a 0 y un valor de x entero mayor o igual a 0."
    };
  }

  // Fórmula de Poisson: P(X = x) = (e^(-μ) * μ^x) / x!
  const euler = Math.E;

  // Parte 1: e^(-μ)
  const parte1 = euler ** (-mu);

  // Parte 2: μ^x
  const parte2 = mu ** x;

  // Parte 3: x! (0! = 1 por definición)
  let parte3 = 1;
  for (let i = 1; i <= x; i++) {
    parte3 *= i;
  }

  // Probabilidad exacta: P(X = x)
  const probExacta = (parte1 * parte2) / parte3;

  // Probabilidad acumulada: P(X <= x) = P(X = 0) + P(X = 1) + ... + P(X = x)
  // Partimos desde P(X = 0) = e^(-μ) y en cada paso k usamos:
  // P(X = k) = P(X = k - 1) * (μ / k)
  // Así evitamos recalcular potencias y factoriales desde cero en cada iteración.
  let probActual = parte1; // P(X = 0)
  let pMenorIgual = probActual;

  for (let k = 1; k <= x; k++) {
    probActual = probActual * (mu / k);
    pMenorIgual += probActual;
  }

  // Evitar pequeños desvíos de punto flotante fuera del rango [0, 1]
  pMenorIgual = Math.min(1, Math.max(0, pMenorIgual));

  // Relaciones de probabilidad discreta:
  // P(X < x)  = P(X <= x) - P(X = x)  (0 si x === 0)
  // P(X > x)  = 1 - P(X <= x)
  // P(X >= x) = 1 - P(X < x)
  const pMenorQue = x > 0 ? Math.max(0, pMenorIgual - probExacta) : 0;
  const pMayorQue = Math.max(0, 1 - pMenorIgual);
  const pMayorIgual = Math.max(0, 1 - pMenorQue);

  return {
    probExacta,
    pMenorIgual,
    pMenorQue,
    pMayorQue,
    pMayorIgual
  };
}