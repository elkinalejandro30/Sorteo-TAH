# Sorteo TAH — Batallón Supremacy

Aplicación web estática para revelar en vivo los emparejamientos del Torneo de Alianzas Hispanas (TAH) de Supremacy 1914. Esta versión prepara los **cuartos de final** con 8 ganadores de octavos y forma 4 enfrentamientos.

## Clasificados

| Combate de octavos | Ganador |
| --- | --- |
| TAH 01 | The kings 2 |
| TAH 02 | Pura Vida |
| TAH 03 | Orden Ashura |
| TAH 04 | EuropaVII |
| TAH 05 | GEM |
| TAH 06 | Guardia Nocturna |
| TAH 07 | Mort Imperium |
| TAH 08 | The Golden Prophecy |

Los nombres siguen exactamente la lista recibida. No se proporcionaron GID para estos combates.

## Funcionamiento

`dist/index.html` contiene la página, `dist/app.js` el sorteo y `dist/styles.css` y `dist/refinements.css` los estilos. No hay dependencias ni compilación. Cada revelación elige una alianza restante mediante `crypto.getRandomValues` y muestreo por rechazo; dos revelaciones forman un combate. Los primeros dos combates aparecen en el Frente A y los otros dos en el Frente B.

El avance se guarda en `localStorage` con la clave `batallon-supremacy-sorteo-cuartos-v1`, independiente de octavos. Recargar la página conserva las alianzas reveladas. Reiniciar el sorteo borra solo el avance de cuartos en ese navegador. Los sorteos de navegadores distintos no se sincronizan.

## Validación local

1. Ejecutar `node --test test/sorteo.test.cjs` con Node.js 18 o posterior.
2. Servir `dist` con un servidor HTTP estático y abrirlo en un navegador moderno. Revisar las 8 revelaciones, el guardado al recargar y el diálogo de reinicio. El navegador necesita `crypto.getRandomValues`, `localStorage`, `dialog` e `IntersectionObserver`.

## Despliegue preparado

`.openai/hosting.json` apunta al directorio `dist` del proyecto de Sites existente. Los archivos de ese directorio ya son la versión publicable de cuartos; no hace falta compilar. Antes de publicar, revisar el diff y los resultados de las pruebas. **Esta preparación no publica ni envía cambios a producción.**
