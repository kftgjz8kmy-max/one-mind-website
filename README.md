# One Mind Website

The One Mind studio website is available in Spanish (`/`), English (`/en/`), Portuguese (`/pt-br/`), and Chinese (`/zh-cn/`). The home route follows the browser language unless the visitor has explicitly changed it. The portfolio links each service to its chapter in the One Mind showcase from merchat release `e1af0a3`.

## Local preview

Run `npm ci` and `npm run dev`, then open [localhost:4173](http://127.0.0.1:4173/). Run `npm run build` to export the site to `out/`. Serve that directory over HTTP to preview the static build.

The preview uses merchat’s existing contact form. Confirm One Mind’s standalone contact destination before launch and update `config/site.ts`.

## Banner compartido

`NEXT_PUBLIC_ONE_MIND_BANNER_ORIGIN` define el origen de merchat que sirve la ruta localizada `/banner-one-mind`. Las dos páginas usan el mismo componente en merchat. One Mind carga esa ruta, ajusta la altura a la que comunica el propio banner y envía las solicitudes de capítulo a ese mismo reproductor.

Para conectar la vista local, inicia merchat con la ruta del banner en el puerto 4174 y usa `NEXT_PUBLIC_ONE_MIND_BANNER_ORIGIN=http://127.0.0.1:4174 npm run dev` en One Mind. Al publicar la ruta de merchat, configura el origen público en One Mind. Si no se define el origen, el proyecto muestra la copia local de la revisión indicada arriba.
