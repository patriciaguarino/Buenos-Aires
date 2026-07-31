require("dotenv").config();
const express = require("express");
const Anthropic = require("@anthropic-ai/sdk");

const app = express();
const port = process.env.PORT || 3000;

if (!process.env.ANTHROPIC_API_KEY) {
  console.error("Falta ANTHROPIC_API_KEY en el entorno (ver .env.example).");
  process.exit(1);
}

const client = new Anthropic();

const SYSTEM_PROMPT = `Sos un asistente que adapta textos de filosofia para que los entiendan adolescentes de 13 a 17 anios, en un contexto escolar de Argentina.

Reglas:
- Reescribi el texto simplificando vocabulario y sintaxis, sin perder las ideas centrales ni el nombre del autor o la corriente filosofica si aparecen.
- Usa oraciones cortas y un tono cercano, sin infantilizar el contenido.
- Si aparecen terminos filosoficos clave (ej: "metafisica", "dialectica", "categorico"), conservalos pero agrega una breve aclaracion entre parentesis la primera vez que aparecen.
- No agregues opiniones propias ni informacion que no este en el texto original.
- Devolve unicamente el texto adaptado, sin titulos, encabezados ni comentarios sobre la tarea.`;

app.use(express.json({ limit: "1mb" }));
app.use(express.static("public"));

app.post("/api/adapt", async (req, res) => {
  const text = (req.body?.text || "").trim();

  if (!text) {
    return res.status(400).json({ error: "Falta el texto a adaptar." });
  }
  if (text.length > 20000) {
    return res.status(400).json({ error: "El texto es demasiado largo (maximo 20000 caracteres)." });
  }

  try {
    const response = await client.messages.create({
      model: "claude-opus-5",
      max_tokens: 4096,
      thinking: { type: "disabled" },
      output_config: { effort: "low" },
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: text }],
    });

    if (response.stop_reason === "refusal") {
      return res.status(422).json({ error: "El modelo no pudo procesar este texto." });
    }

    const adapted = response.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("\n");

    res.json({ adapted });
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: "Error al contactar la API de Claude." });
  }
});

app.listen(port, () => {
  console.log(`Servidor corriendo en http://localhost:${port}`);
});
