# Geometría Analítica — Todo en un solo lugar

Página web interactiva para aprender geometría analítica de forma visual: teoría, fórmulas, ejemplos resueltos, laboratorios donde mueves puntos y ejercicios tipo examen que revisan tu respuesta.

**Ábrela aquí:** https://abisaicarmona56-sketch.github.io/geometria-analitica/

## Temas

**Puntos, ángulos y áreas**

1. Plano cartesiano
2. Distancia y punto medio
3. División de un segmento en una razón
4. Pendiente y ángulo de inclinación
5. Ángulo entre dos rectas, paralelas y perpendiculares
6. Área de un polígono

**Dos problemas fundamentales y la recta**

7. Primer problema: de la ecuación a la gráfica
8. Intersección de dos curvas
9. Segundo problema: de la condición a la ecuación (lugares geométricos)
10. La línea recta (todas sus formas)
11. Forma normal y distancia de un punto a una recta
12. Bisectrices de los ángulos entre dos rectas

**Cónicas**

13. Secciones cónicas
14. Circunferencia
15. Elipse
16. Parábola
17. Hipérbola

**Para ir más allá**

18. Puntos notables del triángulo
19. Ecuación general de segundo grado
20. Traslación y rotación de ejes
21. Coordenadas polares
22. Ecuaciones paramétricas
23. Introducción al espacio 3D

**Práctica y repaso:** ejercicios tipo examen con simulacro, formulario completo (se puede imprimir) y autoevaluación.

## Cómo usarla

No necesita instalación: abre `index.html` en el navegador. Se necesita internet para cargar KaTeX, que dibuja las fórmulas.

- Arrastra los puntos y mueve los controles de cada gráfica.
- Acerca o aleja con los botones **+** y **−** de la gráfica, o con Ctrl + la rueda del ratón.
- Pulsa **📈 Ver en la gráfica** para dibujar un ejemplo en su laboratorio.
- Marca cada tema con el botón «Marcar como aprendido»: tu avance se guarda en tu navegador.

## Estructura

```
index.html            contenido de los temas
css/styles.css        estilos
js/plot.js            motor de gráficas 2D y 3D (canvas)
js/util.js            fórmulas, números exactos y piezas que se repiten
js/labs-rectas.js     laboratorios de puntos, ángulos, polígonos y rectas
js/labs-problemas.js  análisis de ecuaciones e intersección de curvas
js/labs-conicas.js    laboratorios de cónicas
js/labs-otros.js      polares, paramétricas y espacio 3D
js/visual.js          ruta de aprendizaje y animaciones
js/examen.js          ejercicios tipo examen y simulacro
js/quiz.js            autoevaluación
js/app.js             arranque y navegación
```
