# Camino a la Leyenda

Simulador de fútbol en el navegador, con ligas, clubes, jugadores y competiciones reales.

- **Modo jugador:** crea tu futbolista y haz carrera.
- **Modo mánager:** dirige un club real o funda el tuyo. Manejas alineación, táctica, vestuario, fichajes y directiva.
- **Mundo vivo:** resultados simultáneos, ascensos y descensos, mercado de fichajes profesional e historia del mundo.
- **Motor de partido por posesiones:** ocasiones, xG, porteros, presión, transiciones, juego aéreo, balón parado, errores y estilos de juego.

## Cómo jugar
Abre `index.html` en el navegador o entra a la versión publicada en GitHub Pages. No necesita servidor ni instalación.
La partida y las fotos que cargues se guardan solo en tu navegador.

## Estructura
| Archivo | Qué hace |
|---|---|
| `nations.js`, `data_*.js` | Selecciones, ligas, clubes y jugadores |
| `engine.js` | Mundo, calendario, competiciones, temporadas |
| `engine_market.js` | Mercado de fichajes |
| `engine_team.js` | Modo mánager: química, vestuario, plantilla, alineación |
| `engine_match.js` | Motor de partido por posesiones |
| `engine_club.js` | Ojeadores, cantera, ruedas de prensa y presentación de temporada |
| `ui.js`, `ui_mgr.js` | Interfaz de cada modo (incluye la vista 2D del partido) |
| `ui_card.js` | Carta de jugador estilo FIFA y atributos estilo mánager |
| `photos.js` | Fotos locales de jugadores (no se suben) |
| `roadmap.md` | Lista de mejoras pendientes y registro de cambios |

## Pruebas
```
node pruebas/mgrtest.js        # temporadas completas en modo mánager (club real)
node pruebas/mgrtest.js own    # con un club propio
node pruebas/calibracion.js    # calibración del motor de partidos
```
