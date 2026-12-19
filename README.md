# Control de Inventario

Aplicación web ligera para llevar el inventario de un pequeño negocio. Está hecha con **HTML, CSS y JavaScript puro**, sin librerías ni servidor: se abre en el navegador y funciona.

**[Probar la demo en vivo](https://gabrielquintana-dev.github.io/control-inventario/)**

<!-- Cuando subas una captura de pantalla al repositorio (por ejemplo "captura.png"), quita las marcas de comentario de la línea de abajo -->
<!-- ![Captura de la aplicación](captura.png) -->

## ¿Para qué sirve?

Permite registrar productos, ver cuáles se están agotando y sacar reportes para Excel, sin instalar nada. Los datos se guardan en el propio navegador.

## Funciones

- **Gestión de productos:** crear, editar, eliminar y ajustar el stock rápido con los botones `+1` y `-1`.
- **Categorías:** categorías base y posibilidad de crear nuevas.
- **Alertas de bajo stock:** el producto se resalta en la tabla cuando su stock es igual o menor al mínimo, y hay una tarjeta de resumen con el total.
- **Búsqueda y filtros:** por nombre o categoría, y por estado (todos, solo bajo stock, stock normal).
- **Historial:** registro de los últimos 50 cambios y fecha de última actualización por producto.
- **Respaldos:**
  - **JSON:** exportar e importar una copia completa de los datos, con validación del archivo.
  - **CSV:** reporte listo para abrir en Excel en español (UTF-8 con BOM y separador `;`).
- **Modo oscuro** y ventana de ayuda con preguntas frecuentes.

## Cómo usarla

1. Abre la [demo](https://gabrielquintana-dev.github.io/control-inventario/).
2. Agrega 2 o 3 productos con su stock y su stock mínimo.
3. Usa `+` y `-` para cambiar el stock. Cuando baje del mínimo, verás la alerta.
4. Exporta un respaldo en JSON para guardar tus datos o un CSV para abrirlo en Excel.

> Los datos se guardan en tu navegador. Para ver los mismos productos, usa el mismo navegador y el mismo perfil.

## Tecnologías

- HTML5
- CSS3
- JavaScript (ES6+)
- `localStorage` para guardar los datos en el navegador
- GitHub Pages para publicarla

## Conceptos que se practican en el proyecto

- Manipulación del DOM y manejo de eventos
- CRUD (crear, leer, actualizar y eliminar)
- Persistencia de datos con `localStorage`
- Validación de archivos importados
- Exportación a CSV compatible con Excel
- Escapado de texto para evitar inyección de HTML y de fórmulas en el CSV

## Limitaciones de esta versión (v1)

- Los datos no se comparten entre dispositivos ni entre navegadores.
- Si se borra el almacenamiento del sitio, hay que restaurar un respaldo `.json`.
- No tiene usuarios, roles ni control de varios usuarios a la vez.
- Al abrir el CSV en Excel, para conservar formato o fórmulas conviene guardarlo como `.xlsx`.

## Ideas para próximas versiones

- Guardar los datos en una base de datos para usarla desde varios dispositivos.
- Exportar directamente a `.xlsx`.
- Gráficos de movimiento de stock.

## Sobre el desarrollo

Este proyecto lo desarrollé con apoyo de inteligencia artificial (Gemini) como parte de mi aprendizaje de programación. Lo probé, lo revisé y lo publiqué.

## Autor

**Gabriel Quintana** · [GitHub](https://github.com/gabrielquintana-dev)
