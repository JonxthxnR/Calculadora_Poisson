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
  let probActual = parte1; // P(X = 0)
  let pMenorIgual = probActual;

  for (let k = 1; k <= x; k++) {
    probActual = probActual * (mu / k);
    pMenorIgual += probActual;
  }

  // Asegurar que la probabilidad siempre este entre 0 y 1
  pMenorIgual = Math.min(1, Math.max(0, pMenorIgual));


  //pMenorQue toma el valor de menor o igual y le resta la probabilidad exacta, eliminando asi la probabilidad = y deja solamente las menores
  const pMenorQue = x > 0 ? Math.max(0, pMenorIgual - probExacta) : 0; 
  // los signos "?" y ":" funcionan como validadores para que no se generen valores negativos 

  //pMayorQue aprovecha la regla del complemento y le resta a 1 la probabilidad de menor o igual, eliminando asi la probabilidad = y deja solamente las mayores
  const pMayorQue = Math.max(0, 1 - pMenorIgual);
  //pMayorIgual aprovecha la regla del complemento y le resta a 1 la probabilidad de menor que, eliminando asi la probabilidad < y deja solamente las mayores o iguales
  const pMayorIgual = Math.max(0, 1 - pMenorQue);

  return {
    probExacta,
    pMenorIgual,
    pMenorQue,
    pMayorQue,
    pMayorIgual
  };
}