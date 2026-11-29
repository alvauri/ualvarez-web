// Caso La Pizarra · «Probalo vos»: el precio que se escribe en la planilla de muestra aparece en la carta.
(function () {
  'use strict';
  var entrada = document.getElementById('precio-chorizo');
  var salida = document.getElementById('vista-chorizo');
  if (!entrada || !salida) return;
  var espera;
  entrada.addEventListener('input', function () {
    var n = parseInt(String(entrada.value).replace(/\D/g, ''), 10);
    salida.textContent = isNaN(n) ? '—' : n.toLocaleString('es-AR');
    salida.classList.add('cambio');
    clearTimeout(espera);
    espera = setTimeout(function () { salida.classList.remove('cambio'); }, 600);
  });
})();
