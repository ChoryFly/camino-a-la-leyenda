# Camino a la Leyenda — hoja de ruta

Este archivo vive dentro de la web y la tarea programada lo lee y actualiza en cada ejecución.
Cada ejecución toma **la primera mejora pendiente**, la implementa, la prueba, la marca como hecha
y anota el cambio en el registro de abajo. Si termina la lista, agrega nuevas mejoras al final y sigue.

## Reglas para cada ejecución
- Una mejora por ejecución, terminada y probada. Mejor algo más chico y sólido que algo grande a medias.
- Nunca borrar funciones que ya existen. Nunca romper partidas guardadas: si cambia el formato, migrar los datos viejos al cargar.
- Mantener la calibración del motor de partidos (≈2,7–2,9 goles por partido, local gana ≈45%, ≈12–13 remates por equipo). Si un cambio la mueve, recalibrar.
- Sin escudos, logos ni fotos reales de clubes o jugadores: solo escudos originales generados y las fotos que el usuario cargue en su navegador.
- Todo el texto del juego en español.
- Probar antes de publicar: sintaxis de cada .js, una temporada completa simulada en Node (modo jugador y modo mánager) y, si hay navegador, la interfaz sin errores de página.

## Pendientes (en orden)
- [ ] Lesiones detalladas: tipo de lesión, zona, riesgo de recaída, cuerpo médico y vuelta progresiva a la forma.
- [ ] Cuerpo técnico: segundo entrenador, preparador físico, entrenador de porteros y ojeadores, con efectos reales y sueldos.
- [ ] Estadio y economía: aforo, precio de entradas, asistencia según resultados, patrocinios, derechos de TV y mejoras del estadio.
- [ ] Estadísticas avanzadas de temporada: goleadores con xG, asistencias, porterías a cero, mejores notas, por liga y por club.
- [ ] Historial de carrera de cada jugador y récords del club (máximo goleador, más partidos, mayores goleadas).
- [ ] Balón parado configurable: jugadas de córner y tiro libre, y marcaje zonal u hombre a hombre.
- [ ] Instrucciones individuales extra: subir al ataque, quedarse atrás, presionar al portero, marcar a un jugador.
- [ ] Modo jugador: que las decisiones del jugador (pase, regate, remate) usen el contexto del motor por posesiones.
- [ ] Logros y desafíos (por ejemplo: ascender con un club modesto, ganar la liga invicto).
- [ ] Rendimiento: guardado más liviano y simulación más rápida de semanas.
- [ ] Pulido para celular: menús, tablas y la cancha de alineación en pantallas chicas.

## Hechas
- [x] Ojeadores y cantera: red de ojeadores con nivel, región y foco; informes con nota A–D; cantera con instalaciones, camada anual y estrellas de potencial.
- [x] Ruedas de prensa antes y después de partidos importantes, con efectos en moral, rival y directiva.
- [x] Presentación de la temporada: objetivo, pronóstico, figuras, favoritos y rivalidades.
- [x] Estilo FIFA/FM: carta de jugador (oro, plata, bronce y especial), radar de atributos, atributos 1–20 técnicos, mentales y físicos, y vista 2D del partido en vivo.
- [x] Selecciones con el motor por posesiones (los clubes y las selecciones usan el mismo motor).
- [x] Mapa de remates y gráfico de xG minuto a minuto en el resumen del partido.
- [x] v1 Modo jugador · v2 Mundo vivo · v3 Mercado profesional · v4 Modo mánager: Mi equipo · Fotos locales · Motor de partido por posesiones.

## Registro de cambios
- 2026-11-28 · Motor de partido por posesiones (ocasiones, xG, portero, presión, transiciones, juego aéreo, balón parado, errores, estilos).
- 2026-12-02 · Partidos de selecciones con el motor por posesiones (también en el modo jugador). Mapa de remates y xG acumulado en el resumen del partido del mánager.
- 2026-12-02 · Estilo FIFA/FM: cartas de jugador, atributos 1–20, radar, vista 2D del partido en vivo con los 22 jugadores, cabecera con los colores del club. El proyecto pasa a GitHub (ChoryFly/camino-a-la-leyenda).
- 2026-12-02 · Ojeadores y cantera, ruedas de prensa y presentación de temporada. Los rivales llegan con cansancio realista a los partidos del mánager.
