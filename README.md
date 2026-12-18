# Encuesta de Huerto Idle

Encuesta visual para jugadores de prueba: cinco preguntas con cuatro ideas ilustradas cada una.
- **Varias opciones:** se pueden elegir varias ideas en cada pregunta; la primera que se toca es la favorita.
- **Orden al azar:** las opciones salen en un orden distinto para cada persona, así ninguna gana solo por estar arriba.
- **Resultados:** los votos llegan a una Hoja de Google tuya.

Es una página estática (`index.html` + `img/`): se publica gratis en GitHub Pages.

## 1. Crear la hoja de resultados

1. Crea una Hoja de Google nueva, por ejemplo «Encuesta Huerto Idle».
2. Ve a **Extensiones → Apps Script**, borra lo que haya y pega el contenido de `apps-script.gs`. Guarda.
3. Pulsa **Implementar → Nueva implementación**:
   - tipo: **Aplicación web**;
   - ejecutar como: **Yo**;
   - quién tiene acceso: **Cualquier usuario**.
4. Autoriza el acceso cuando lo pida y copia la **URL de la aplicación web** (termina en `/exec`).

La primera vez que llegue un voto se crea la pestaña **Votos** con una fila por persona. Si alguien reenvía sus respuestas, se actualiza su misma fila.

Si cambias el script más adelante, usa **Implementar → Gestionar implementaciones → Editar → Nueva versión**. Así la URL no cambia.

## 2. Conectar la encuesta

Pega la URL en `config.js`:

```js
window.ENCUESTA_SHEET_URL = 'https://script.google.com/macros/s/.../exec';
```

Sin URL la encuesta funciona igual, pero no guarda en línea.

## 3. Publicar en GitHub Pages

Con la CLI de GitHub (`gh`), desde esta carpeta:

```bash
git init && git add . && git commit -m "Encuesta Huerto Idle"
```

```bash
gh repo create huerto-idle-encuesta --public --source . --push
```

```bash
gh api -X POST repos/{owner}/huerto-idle-encuesta/pages -f "source[branch]=main" -f "source[path]=/"
```

En un par de minutos queda en `https://<tu-usuario>.github.io/huerto-idle-encuesta/`. Ese es el enlace para compartir.

## Qué se guarda y qué se ve

- **En la hoja:** un id al azar del navegador (no identifica a nadie), la fecha, las ideas elegidas (la favorita primero), si pagaría por su favorita, el tramo de edad y el comentario opcional. No se guardan nombres, correos ni IP.
- **En la encuesta:** quien vota ve solo los porcentajes, nunca los comentarios de otros.
- **Limitación:** la URL del script es pública, así que alguien podría enviar votos falsos. El script descarta lo que no sean opciones válidas, pero no limita cuántas veces se vota. Para un grupo de prueba basta; si se abre al público, conviene revisar la hoja.
