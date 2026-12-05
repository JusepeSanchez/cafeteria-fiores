# Bitácora de uso de IA

Se usó un agente de IA (Codex) para interpretar la guía, proponer estructura de archivos y escribir una base de código que luego fue revisada y corregida. Las decisiones de reglas de negocio se cotejaron con RF-01 a RF-08 de la guía. El estudiante debe revisar el código y poder explicar su funcionamiento en la defensa individual.

## Errores detectados y correcciones

| Error detectado en una primera versión | Corrección aplicada |
| --- | --- |
| La bitácora afirmaba que `timezone.timedelta` no existe. Esa afirmación era incorrecta: Django sí lo expone. | Se corrigió el registro. El código importa `timedelta` desde `datetime` para calcular la anticipación de forma explícita y mantiene la comparación con el reloj de Django. |
| La vista `advance` de pedidos era un método normal y DRF no la iba a publicar como ruta de detalle. | Se agregó el decorador `@action(detail=True, methods=["post"])`, que registra `/orders/{id}/advance/`. |
| La interfaz consultaba solamente la primera página de cada lista, por lo que ocultaba datos después del décimo registro. | Se agregó `apiAll`, que sigue el enlace `next` hasta recuperar las páginas restantes. |
| El diseño inicial dependía de una librería de iconos y de fuentes externas que no eran necesarias para las tecnologías de la guía. | Se sustituyeron los iconos por SVG locales y se quitaron las fuentes remotas. |
| La primera navegación del cliente solo cambiaba estado interno y no podía abrir una sección mediante una dirección directa. | Se añadieron rutas hash recargables y una pantalla de acceso denegado cuando el rol intenta entrar a la sección del otro rol. |
| En una revisión inicial no se detectó que la actividad de Moodle ahora pedía el rol `barista`; el proyecto solo contemplaba cliente y encargado. | Se agregó el rol al modelo y a la migración, se habilitó el acceso del barista a pedidos y avance de estado, se mantuvo bloqueado el catálogo, y se añadió el usuario de prueba. Se revisó contra el enunciado actualizado. |

## Solicitudes aceptadas

- Interpretar la guía adjunta como requisitos del proyecto y crear backend Django REST, cliente React, historial de commits, README y bitácora.
- Incluir todas las funcionalidades y realizar los commits necesarios.
- Agregar la extensión de la evaluación para `barista` cuando se detectó en el enunciado de Moodle.
- Autorizar acceso de red para instalar paquetes y preparar dependencias.
- Se confirmó que el proyecto debe limitarse a herramientas de la guía; por eso el cliente usa React/Vite sin bibliotecas de iconos externas.

## Qué se verificó

- `manage.py check`: sin problemas de configuración.
- Migraciones de Django: generadas y aplicadas.
- `seed_data`: carga 4 categorías, 22 productos y 4 cuentas de prueba, incluido `barista`.
- `npm run build`: compilación de producción de React/Vite.
