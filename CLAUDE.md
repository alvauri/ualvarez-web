# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Qué es

Landing estática de ualvarez (consultoría en webs, procesos y automatizaciones). El negocio trabaja 100 % a distancia desde Rosario para toda Argentina, con la idea de abrirse después a otros países: Rosario aparece como origen (pie, domicilio legal, dirección en los datos estructurados), no como límite en títulos ni descripciones. HTML, CSS y JavaScript sin frameworks, sin dependencias y sin paso de build. Todo el contenido está en español rioplatense con voseo ("escribime", "contame"); los mensajes de commit también van en español.

Un Worker de Cloudflare (`ualvarez-web`, conectado a este repo con Workers Builds) publica `main` en https://www.ualvarez.com.ar; el dominio sin `www` redirige ahí con una regla de redirección de Cloudflare. La dirección de prueba es https://ualvarez-web.p-uriel-alvarez.workers.dev y cada rama tiene su vista previa en `https://<rama>-ualvarez-web.p-uriel-alvarez.workers.dev`. El DNS del dominio también está en Cloudflare, incluidos los registros MX y SPF de ImprovMX que hacen andar el mail del dominio: no tocarlos. El mail público es **hola@ualvarez.com.ar**; `contacto@` sigue recibiendo (lo usaban versiones anteriores) y `facturacion@` es para comprobantes y facturas. Los alias se manejan en ImprovMX y reenvían al Gmail del dueño.

**Qué se publica:** la configuración está en `wrangler.jsonc`. Antes de subir, Wrangler corre `sh construir.sh`, que copia a `publico/` una lista cerrada de archivos (las páginas `.html` de la raíz, `_headers`, `robots.txt`, `sitemap.xml` y `assets/css`, `js`, `marca`, `trabajos` y `og.png`), y sube **solo** esa carpeta. Lo demás (`CLAUDE.md`, `.claude/`, `wrangler.jsonc`, PDF internos) no se publica. Si agregás una carpeta o un archivo suelto en `assets/`, sumalo a `construir.sh`. `publico/` está en `.gitignore`. No cambies `assets.directory` a la raíz: publicaría todo el repositorio.

## Cómo verlo y probarlo

- No hay build ni linter. Para ver la página alcanza con abrir `index.html` o servir la carpeta (`python3 -m http.server`).
- Después de cualquier cambio, correr la skill `verificar-sitio` (`node .claude/skills/verificar-sitio/scripts/verificar.js`, con `--comparar origin/main` si cambia cómo se ve). Revisa accesibilidad, CSP, desborde, objetivos táctiles, el menú para celular, «Copiar el email» y que WhatsApp se vea sin bajar en el celular.
- Las cabeceras de `_headers` (incluida la Content-Security-Policy) solo se aplican en Cloudflare: abriendo los archivos en local no se prueban. Para probar la CSP hay que servir la carpeta con un servidor que agregue esas cabeceras.
- En el panel de Cloudflare tienen que quedar apagadas las funciones que inyectan scripts en la página (ofuscación de emails, Rocket Loader, Web Analytics automático): chocan con la CSP. No hay que aflojar la política por eso.

## Arquitectura

- **Páginas de servicio:** `webs-y-catalogos.html`, `ordenar-procesos.html` y `automatizaciones.html`. Comparten estructura (ruta de navegación, para quién es / qué incluye, cómo trabajo, preguntas frecuentes con `<details>`, otros servicios y contacto) y enlazan `assets/css/servicio.css` además de `base.css`. No cargan JavaScript. Cada una tiene sus datos estructurados (`Service` y `BreadcrumbList`). Si cambia un servicio, actualizá su página, su tarjeta en `index.html` y los datos estructurados de las dos.
- **Casos:** `caso-la-pizarra.html` muestra la demo de una carta para bares (Bodegón La Pizarra, negocio ficticio). Usa `base.css` y `servicio.css` (ruta de navegación, dos columnas, sección clara) y carga `assets/js/caso-la-pizarra.js` para el «Probalo vos». Los colores de la carta están como variables `--pizarra-*` en el `:root` de su `<style>`, y sus capturas en `assets/trabajos/la-pizarra/`.
- **Páginas:** `index.html` (inicio), `privacidad.html` (política de privacidad según la Ley 25.326) y `404.html` (Cloudflare la muestra en cualquier dirección que no existe, por eso usa rutas absolutas `/assets/...` y no `./assets/...`). Cada una enlaza `assets/css/base.css` y después tiene un `<style>` con solo sus estilos propios.
- **Direcciones:** Cloudflare sirve cada página sin «.html» (`/privacidad.html` redirige a `/privacidad`). Los enlaces internos siguen con «.html» para que la carpeta se pueda abrir en local, pero las direcciones completas (canonical, `og:url`, datos estructurados y `sitemap.xml`) van sin «.html».
- **Buscadores:** cada página indexable lleva `<link rel="canonical">` y `og:url` con la dirección `https://www.ualvarez.com.ar/...` completa (con `www` y sin «.html»). `index.html` tiene datos estructurados (`<script type="application/ld+json">`, tipo `ProfessionalService`) con los servicios: si cambian los servicios o el contacto, actualizalos ahí también. Al agregar una página, sumala a `sitemap.xml`; `robots.txt` apunta a ese sitemap.
- **Sin `_redirects`:** con Netlify hacía falta para esconder `CLAUDE.md`; ahora `construir.sh` directamente no lo publica.
- **`assets/css/base.css`** es el sistema de diseño compartido: variables en `:root` y los componentes que usan varias páginas (base, foco, `.oculto`, `.saltar`, `.wrap`, títulos, `.etiqueta`, `.chip`, botones, `.encabezado`/`.marca`, secciones, `.intro`, `.acciones`, `.guiones`, `.ver`, `.pasos`, bloque `.contacto` y pie). Lo que se repite entre páginas va acá, no copiado en cada `<style>`.
- **JavaScript:**
  - `assets/js/js-activo.js` se carga sin `defer` en el `<head>` y agrega la clase `js` a `<html>`. El CSS del menú para celular depende de esa clase: con `.js` muestra el botón «Menú»; sin JavaScript (`html:not(.js)`) muestra las secciones en una fila debajo del logo.
  - `assets/js/sitio.js` (con `defer`, solo en `index.html`) maneja el menú para celular (`aria-expanded` en `.menu-boton`, clase `.abierto` en `#menu`; se cierra con cualquier enlace del encabezado, Escape, clic afuera, foco que sale del encabezado o al pasar a escritorio) y el botón «Copiar el email».
- **Imágenes:** la marca está en `assets/marca/` (SVG con los mismos colores que las variables). Las capturas del portfolio están en `assets/trabajos/` en WebP de 960×600, con `loading="lazy"`, `width`/`height` y texto alternativo descriptivo.

## Reglas del sistema de diseño

- Usar siempre las variables de `base.css`: colores (`--tinta`, `--papel`, `--violeta`…), tamaños de letra (`--texto-etiqueta` a `--texto-display`), espaciado (`--e-1` 4px a `--e-9` 96px), radios (`--radio-chico`, `--radio-tarjeta`, `--radio-pildora`), `--sombra` y `--transicion`. No escribir colores hexadecimales fuera de `:root` (salvo `theme-color` en el `<head>`). El relleno interno de botones y chips es la única excepción a la escala de espaciado.
- Puntos de corte: solo 400, 560, 760 y 900 px (están anotados al principio de `base.css` porque las variables no funcionan dentro de `@media`).
- Botones: `.boton` más `.boton-principal` (violeta) o `.boton-secundario` (borde); `.boton-chico` para el encabezado.
- `.boton-flotante` es el acceso a WhatsApp siempre a la vista en el celular (hasta 760 px), en `index.html`, las páginas de servicio y el caso. Va como hijo directo de `<main>`, justo antes de `<section class="contacto">`: usa `position: sticky` y por eso frena ahí, sin tapar el contacto ni el pie. Deja de acompañar la lectura si `<main>` (o `<html>` y `<body>` a la vez) tiene `overflow: hidden`.
- `.etiqueta` sola es el texto en mayúsculas que va arriba de un título. Combinada con `.chip` («Demo») o `.numero` (numeración de servicios) se usa en línea.
- Las secciones oscuras llevan la clase `.oscuro`, que ajusta el color de foco y de las etiquetas.

## Seguridad

`_headers` define una CSP estricta: `script-src 'self'`, así que **no se pueden agregar scripts inline ni atributos `onclick`/`on*`**: todo el JavaScript va en archivos de `assets/js/`. Los estilos inline sí están permitidos. Cualquier recurso de un dominio nuevo (fuentes, imágenes, analítica, un formulario) necesita agregarse a la directiva correspondiente de la CSP; hoy solo están permitidos Google Fonts (`fonts.googleapis.com` y `fonts.gstatic.com`).

El contacto es por mail y por WhatsApp (`wa.me/5493412507273`, con un mensaje inicial distinto en cada página); la política de privacidad menciona los dos canales. Si se cambia el número o un mensaje, actualizalo en los botones de contacto y en el flotante de cada página; el número va también en el `telephone` de los datos estructurados de `index.html`.

Si se suma algo que recibe o registra datos de visitantes (un formulario, estadísticas, cookies), hay que actualizar también `privacidad.html` y su fecha de «Última actualización»: la política dice explícitamente que el sitio no tiene formularios, cookies ni seguimiento.

## Accesibilidad (WCAG 2.1 AA)

El sitio pasa axe-core sin errores; mantenerlo así:
- Botones y enlaces de al menos 44 px de alto (incluido el logo).
- Contrastes de texto ≥ 4,5:1; los valores medidos están comentados junto a cada color en `base.css`.
- Enlaces con `target="_blank"` llevan `rel="noopener noreferrer"` y un `<span class="oculto"> (se abre en otra pestaña)</span>`.
- Lo decorativo va con `aria-hidden="true"`; las animaciones respetan `prefers-reduced-motion`.
- La página no debe desbordar horizontalmente a 320 px.

## Proyectos relacionados

El portfolio tiene dos demos. La carta de Bodegón La Pizarra vive en Cloudflare Pages (https://la-pizarra-demo.pages.dev), fuera de este repositorio, y toma la carta de una planilla de Google publicada. La otra es `alvauri/portal-clientes` (con Supabase, en https://ualvarez-portal.netlify.app), que vive en otro repositorio. El portal todavía usa otra paleta (índigo y fuente del sistema), no la de ualvarez.
