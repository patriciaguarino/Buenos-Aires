# Filosofia para adolescentes

Web app que adapta textos de filosofia a un lenguaje mas simple para adolescentes, usando la API de Claude.

## Uso local

1. `npm install`
2. Copiar `.env.example` a `.env` y completar `ANTHROPIC_API_KEY` con tu clave de la API de Anthropic (https://console.anthropic.com/).
3. `npm start`
4. Abrir `http://localhost:3000`

## Deploy

Es una app Node/Express estandar (`server.js`) que sirve el frontend estatico desde `public/`. Se puede desplegar en cualquier proveedor que corra Node (Render, Railway, Fly.io, un VPS, etc.). Solo hace falta configurar la variable de entorno `ANTHROPIC_API_KEY` en el proveedor elegido — nunca subir la clave al repositorio.

## Como funciona

- El frontend (`public/index.html`) envia el texto pegado por el usuario a `POST /api/adapt`.
- El backend (`server.js`) llama a la API de Claude (modelo `claude-opus-5`) con un prompt de sistema que instruye simplificar el lenguaje manteniendo las ideas centrales, y devuelve el texto adaptado.
- La API key nunca se expone al navegador: todas las llamadas a Anthropic ocurren en el servidor.
