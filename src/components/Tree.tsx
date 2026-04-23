import { motion } from "framer-motion";
import CodePanel from "./CodePanel";
import type { Nodo } from "../trie";
import { TRIE_SIZE, indiceALetra } from "../trie";

type GraphNode = {
  id: string;
  label: string;
  x: number;
  y: number;
  depth: number;
  terminal: boolean;
  active: boolean;
  current: boolean;
};

type GraphLink = {
  id: string;
  from: GraphNode;
  to: GraphNode;
  label: string;
  active: boolean;
};

type Layout = {
  nodes: GraphNode[];
  links: GraphLink[];
  width: number;
  height: number;
  maxDepth: number;
};

const NODE_GAP = 104;
const LEVEL_GAP = 116;
const MARGIN_X = 78;
const MARGIN_Y = 62;

function isActivePath(path: number[], camino: number[]) {
  return path.length <= camino.length && path.every((value, index) => value === camino[index]);
}

function samePath(path: number[], camino: number[]) {
  return path.length === camino.length && path.every((value, index) => value === camino[index]);
}

function layoutTrie(raiz: Nodo, camino: number[]): Layout {
  const nodes: GraphNode[] = [];
  const links: GraphLink[] = [];
  let leaf = 0;
  let maxDepth = 0;

  function visit(nodo: Nodo, path: number[], depth: number, label: string): GraphNode {
    const children: Array<{ index: number; nodo: Nodo }> = [];

    for (let i = 0; i < TRIE_SIZE; i++) {
      const child = nodo.vec[i];
      if (child) {
        children.push({ index: i, nodo: child });
      }
    }

    const childNodes = children.map((child) =>
      visit(child.nodo, [...path, child.index], depth + 1, indiceALetra(child.index)),
    );

    const x =
      childNodes.length > 0
        ? childNodes.reduce((sum, child) => sum + child.x, 0) / childNodes.length
        : MARGIN_X + leaf++ * NODE_GAP;

    const graphNode: GraphNode = {
      id: path.length ? path.join("-") : "root",
      label,
      x,
      y: MARGIN_Y + depth * LEVEL_GAP,
      depth,
      terminal: nodo.fin,
      active: isActivePath(path, camino),
      current: samePath(path, camino),
    };

    maxDepth = Math.max(maxDepth, depth);
    nodes.push(graphNode);

    childNodes.forEach((childNode, index) => {
      const childIndex = children[index].index;
      const childPath = [...path, childIndex];
      links.push({
        id: `${graphNode.id}-${childNode.id}`,
        from: graphNode,
        to: childNode,
        label: indiceALetra(childIndex),
        active: isActivePath(childPath, camino),
      });
    });

    return graphNode;
  }

  visit(raiz, [], 0, "root");

  const width = Math.max(760, Math.max(1, leaf) * NODE_GAP + MARGIN_X * 2);
  const height = Math.max(480, (maxDepth + 1) * LEVEL_GAP + MARGIN_Y * 2);

  return { nodes, links, width, height, maxDepth };
}

export default function Tree({ raiz, camino, linea }: { raiz: Nodo; camino: number[]; linea: number }) {
  const graph = layoutTrie(raiz, camino);
  const hasNodes = graph.nodes.length > 1;

  return (
    <section className="graph-panel" aria-label="Grafo del trie">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">Grafo</span>
          <h2>Trie en tiempo real</h2>
        </div>
        <div className="graph-stats">
          <span>{graph.nodes.length} nodos</span>
          <span>{Math.max(0, graph.nodes.length - 1)} enlaces</span>
          <span>{graph.maxDepth} niveles</span>
        </div>
      </div>

      <div className="graph-stage">
        <CodePanel linea={linea} variant="floating" />

        {!hasNodes && (
          <div className="empty-graph">
            <strong>Inserta una palabra</strong>
            <span>El grafo se dibujara aqui letra por letra.</span>
          </div>
        )}

        <svg
          className="trie-graph"
          viewBox={`0 0 ${graph.width} ${graph.height}`}
          role="img"
          aria-label="Visualizacion del trie"
        >
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" className="edge-arrow" />
            </marker>
            <marker
              id="arrow-active"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="8"
              markerHeight="8"
              orient="auto"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" className="edge-arrow-active" />
            </marker>
          </defs>

          {graph.links.map((link) => {
            const midX = (link.from.x + link.to.x) / 2;
            const midY = (link.from.y + link.to.y) / 2;
            const curve = `M ${link.from.x} ${link.from.y + 24} C ${link.from.x} ${midY}, ${link.to.x} ${midY}, ${link.to.x} ${
              link.to.y - 24
            }`;

            return (
              <motion.g key={link.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <path
                  d={curve}
                  className={link.active ? "graph-edge active" : "graph-edge"}
                  markerEnd={link.active ? "url(#arrow-active)" : "url(#arrow)"}
                />
                <text x={midX} y={midY - 10} className={link.active ? "edge-label active" : "edge-label"}>
                  {link.label}
                </text>
              </motion.g>
            );
          })}

          {graph.nodes.map((node) => (
            <motion.g
              key={node.id}
              initial={{ scale: 0.82, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 20 }}
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
            >
              {node.current && <circle cx={node.x} cy={node.y} r="35" className="node-pulse" />}
              <circle
                cx={node.x}
                cy={node.y}
                r="27"
                className={[
                  "graph-node",
                  node.depth === 0 ? "root" : "",
                  node.active ? "active" : "",
                  node.terminal ? "terminal" : "",
                ].join(" ")}
              />
              {node.terminal && <circle cx={node.x + 18} cy={node.y - 18} r="7" className="terminal-dot" />}
              <text x={node.x} y={node.y + 5} className="node-label">
                {node.label}
              </text>
            </motion.g>
          ))}
        </svg>
      </div>
    </section>
  );
}
