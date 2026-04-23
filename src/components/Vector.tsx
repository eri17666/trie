import { motion } from "framer-motion";
import type { Nodo } from "../trie";
import { TRIE_SIZE, indiceALetra } from "../trie";

type VectorProps = {
  nodo: Nodo;
  pos: number;
  titulo?: string;
  detalle?: string;
};

export default function Vector({ nodo, pos, titulo = "Hijos del nodo", detalle = "Nodo activo" }: VectorProps) {
  const usedCount = nodo.vec.filter(Boolean).length;

  return (
    <section className="side-panel">
      <div className="panel-heading compact">
        <div>
          <span className="eyebrow">Vector</span>
          <h2>{titulo}</h2>
          <p className="vector-detail">{detalle}</p>
        </div>
        <span className="mini-badge">{usedCount}/{TRIE_SIZE}</span>
      </div>

      <div className="vector-grid">
        {Array.from({ length: TRIE_SIZE }).map((_, i) => {
          const isActive = i === pos;
          const isUsed = Boolean(nodo.vec[i]);

          return (
            <motion.div
              key={i}
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: isActive ? 1.06 : 1, opacity: 1 }}
              transition={{ duration: 0.2, delay: i * 0.01 }}
              className={[
                "vector-cell",
                isActive ? "active" : "",
                isUsed ? "used" : "",
              ].join(" ")}
            >
              <span>{indiceALetra(i)}</span>
              <small>{i}</small>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
