import { useState } from "react";
import type { FormEvent } from "react";
import { motion } from "framer-motion";
import Vector from "./components/Vector";
import Tree from "./components/Tree";
import { Nodo, indiceALetra } from "./trie";

const ejemplos = ["bomba", "casa", "caso", "camino"];

export default function App() {
  const [raiz, setRaiz] = useState(new Nodo());
  const [nodoActual, setNodoActual] = useState(raiz);
  const [pos, setPos] = useState(-1);
  const [mensaje, setMensaje] = useState("Listo para insertar");
  const [linea, setLinea] = useState(0);
  const [camino, setCamino] = useState<number[]>([]);
  const [palabra, setPalabra] = useState("");
  const [ultimaPalabra, setUltimaPalabra] = useState("-");
  const [isRunning, setIsRunning] = useState(false);
  const [caminoSeleccionado, setCaminoSeleccionado] = useState<number[] | null>(null);

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  const obtenerNodoPorCamino = (recorrido: number[]) => {
    let actual = raiz;

    for (const indice of recorrido) {
      const siguiente = actual.getHijo(indice);
      if (!siguiente) {
        return actual;
      }

      actual = siguiente;
    }

    return actual;
  };

  const insertar = async (texto: string) => {
    const limpia = texto.trim().toLowerCase();
    if (!limpia || isRunning) {
      return;
    }

    setIsRunning(true);
    setUltimaPalabra(limpia);
    setMensaje(`Insertando "${limpia}"`);
    setCamino([]);
    setCaminoSeleccionado(null);
    setPos(-1);
    setLinea(0);

    let caminante = raiz;
    const nuevoCamino: number[] = [];

    await sleep(350);

    for (const caracter of limpia) {
      setLinea(1);
      await sleep(280);

      const p = caracter.charCodeAt(0) - 97;
      setLinea(2);

      if (p < 0 || p >= 28) {
        setLinea(3);
        setMensaje(`Se omite "${caracter}"`);
        await sleep(450);
        continue;
      }

      setPos(p);
      setMensaje(`Buscando posicion ${p} para "${caracter}"`);
      nuevoCamino.push(p);
      setCamino([...nuevoCamino]);
      setNodoActual(caminante);

      await sleep(650);

      setLinea(4);
      if (!caminante.getHijo(p)) {
        setLinea(5);
        setMensaje(`Creando nodo "${caracter}"`);
        caminante.setHijo(p, new Nodo());
      } else {
        setMensaje(`Nodo "${caracter}" ya existe`);
      }

      await sleep(700);

      const siguiente = caminante.getHijo(p);
      if (!siguiente) {
        continue;
      }

      setLinea(7);
      caminante = siguiente;
      setNodoActual(caminante);
      await sleep(500);
    }

    setLinea(9);
    caminante.fin = true;
    setNodoActual(caminante);
    setMensaje(`"${limpia}" marcada como fin de palabra`);
    setRaiz(raiz.clone());
    setIsRunning(false);
  };

  const reiniciar = () => {
    if (isRunning) {
      return;
    }

    const nuevo = new Nodo();
    setRaiz(nuevo);
    setNodoActual(nuevo);
    setCamino([]);
    setCaminoSeleccionado(null);
    setPos(-1);
    setLinea(0);
    setPalabra("");
    setUltimaPalabra("-");
    setMensaje("Trie reiniciado");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    insertar(palabra);
  };

  const nivelActual = camino.length > 0 ? camino.length - 1 : 0;
  const nivelSeleccionado = caminoSeleccionado ? caminoSeleccionado.length - 1 : null;
  const nodoVector = caminoSeleccionado ? obtenerNodoPorCamino(caminoSeleccionado) : nodoActual;
  const posVector = caminoSeleccionado ? camino[caminoSeleccionado.length] ?? -1 : pos;
  const tituloVector =
    nivelSeleccionado !== null ? `Vector del nivel ${nivelSeleccionado}` : "Hijos del nodo";
  const detalleVector =
    caminoSeleccionado && caminoSeleccionado.length > 0
      ? `${indiceALetra(caminoSeleccionado[caminoSeleccionado.length - 1])}(${
          caminoSeleccionado[caminoSeleccionado.length - 1]
        })`
      : "Nodo activo";

  return (
    <main className="app-shell">
      <section className="workspace-hero">
        <div className="hero-copy">
          <span className="eyebrow">Visualizador de estructura de datos</span>
          <h1>Trie Visual PRO</h1>
          <p>
            Inserta una palabra y observa como cada caracter activa el vector,
            crea nodos y construye el grafo.
          </p>
        </div>

        <form className="control-bar" onSubmit={handleSubmit}>
          <label className="word-field">
            <span>Palabra</span>
            <input
              value={palabra}
              onChange={(event) => setPalabra(event.target.value)}
              placeholder="ej. bomba"
              disabled={isRunning}
              autoComplete="off"
            />
          </label>

          <button className="primary-action" type="submit" disabled={isRunning || !palabra.trim()}>
            Insertar
          </button>
          <button className="secondary-action" type="button" onClick={reiniciar} disabled={isRunning}>
            Reiniciar
          </button>
        </form>
      </section>

      <section className="status-strip">
        <motion.div
          key={mensaje}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="status-message"
        >
          <span>Estado</span>
          <strong>{mensaje}</strong>
        </motion.div>

        <div className="quick-picks">
          {ejemplos.map((ejemplo) => (
            <button
              key={ejemplo}
              type="button"
              onClick={() => {
                setPalabra(ejemplo);
                insertar(ejemplo);
              }}
              disabled={isRunning}
            >
              {ejemplo}
            </button>
          ))}
        </div>

        <div className="last-word">
          <span>Ultima palabra</span>
          <strong>{ultimaPalabra}</strong>
        </div>
      </section>

      <section className="level-strip">
        <div className="level-current">
          <span>Nivel actual</span>
          <strong>Nivel {nivelActual}</strong>
        </div>

        <div className="level-path" aria-label="Recorrido por niveles">
          {camino.length > 0 ? (
            camino.map((indice, nivel) => (
              <div className="level-step-wrap" key={`${nivel}-${indice}`}>
                {nivel > 0 && (
                  <span className="level-separator" aria-hidden="true">
                    -&gt;
                  </span>
                )}
                <button
                  type="button"
                  className={[
                    "level-step",
                    nivel === nivelActual ? "active" : "",
                    nivel === nivelSeleccionado ? "selected" : "",
                  ].join(" ")}
                  onClick={() => {
                    setCaminoSeleccionado(camino.slice(0, nivel + 1));
                    setMensaje(`Inspeccionando vector en Nivel ${nivel}: ${indiceALetra(indice)}(${indice})`);
                  }}
                >
                  Nivel {nivel}: {indiceALetra(indice)}({indice})
                </button>
              </div>
            ))
          ) : (
            <span className="level-empty">Inserta una palabra para ver el recorrido por niveles.</span>
          )}
        </div>
      </section>

      <section className="main-grid">
        <Tree raiz={raiz} camino={camino} linea={linea} />

        <aside className="side-stack">
          <Vector nodo={nodoVector} pos={posVector} titulo={tituloVector} detalle={detalleVector} />
        </aside>
      </section>
    </main>
  );
}
