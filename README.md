# Control de Inventario (v1)

> **Demo en vivo:** [Abrir Control de Inventario](https://gaboquintana5-jpg.github.io/control-inventario/)

Aplicación web ligera de gestión de inventario (CRUD) construida con **HTML, CSS y JavaScript puro**, pensada para pequeños negocios, demos locales y portafolio frontend sin dependencias externas.

## Características implementadas (v1)

- **CRUD completo de productos:** crear, editar, eliminar y ajustar stock rápido (`+1` / `-1`).
- **Categorías dinámicas:** selector con categorías base y creación de nuevas categorías persistentes.
- **Alertas de bajo stock:** resaltado visual en tabla y tarjeta de resumen cuando `stock <= stockMin`.
- **Búsqueda y filtros:** búsqueda por nombre o categoría y filtro por estado (`Todos`, `Solo bajo stock`, `Stock normal`).
- **Respaldos y portabilidad:**
  - **JSON:** exportar e importar respaldos completos con validación de estructura (formato de ida y vuelta / *round-trip*).
  - **CSV:** exportación optimizada para Excel en español (UTF-8 con BOM y separador `;`, incluyendo mitigación básica de *CSV formula injection*). Es un formato de salida/reporte, no de restauración completa.
- **Trazabilidad mínima:** marca de `updatedAt` por producto y modal de **Historial** con los últimos 50 eventos.
- **UX y accesibilidad:** modales propios (confirmación, historial y Guía/FAQ con tip dinámico), cierre con `Escape` y **modo oscuro** persistente.

## Arquitectura y decisiones técnicas

- **Persistencia local (`localStorage`):** los cambios se guardan al instante en el navegador del usuario (claves separadas para productos, categorías, historial y tema).
- **Limitaciones reales de v1:**
  - Los datos no se comparten entre dispositivos ni perfiles de navegador.
  - Si se limpia el almacenamiento del sitio o se daña el perfil, se requiere restaurar un respaldo `.json`.
  - No incluye autenticación, roles ni control de concurrencia multiusuario.
  - En Excel, abrir un `.csv` puede mostrar el aviso de pérdida de formato al guardar; para conservar estilos o fórmulas conviene guardar como `.xlsx`. Si en algún equipo las tildes se ven alteradas, puede importarse vía **Datos > Obtener datos > De texto/CSV** eligiendo UTF-8.

## Estructura del proyecto

```text
control-inventario/
├── index.html
├── styles.css
├── app.js
└── README.md