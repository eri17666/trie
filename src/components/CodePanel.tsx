import { motion } from "framer-motion";

type CodePanelProps = {
  linea: number;
  variant?: "side" | "floating";
};

export default function CodePanel({ linea, variant = "side" }: CodePanelProps) {
  const code = [
    "NodoTUAD* caminante = raiz;",
    "for (char c : palabra) {",
    "  int pos = c - 'a';",
    "  if (pos < 0 || pos >= 28) continue;",
    "  if (caminante->getHijo(pos) == nullptr) {",
    "    caminante->setHijo(pos, new NodoTUAD());",
    "  }",
    "  caminante = caminante->getHijo(pos);",
    "}",
    "caminante->setFinPalabra(true);",
  ];

  return (
    <section className={variant === "floating" ? "code-shell floating-code" : "side-panel code-shell"}>
      <div className="panel-heading compact">
        <div>
          <span className="eyebrow">Codigo</span>
          <h2>Pseudocodigo</h2>
        </div>
        <span className="mini-badge">linea {linea + 1}</span>
      </div>

      <div className="code-panel">
        {code.map((line, i) => (
          <motion.div
            key={line}
            animate={{
              backgroundColor: linea === i ? "rgba(20, 184, 166, 0.18)" : "rgba(255,255,255,0)",
              color: linea === i ? "#ecfeff" : "#99a8bb",
            }}
            className="code-line"
          >
            <span>{String(i + 1).padStart(2, "0")}</span>
            <code>{line}</code>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
