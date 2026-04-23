export const TRIE_SIZE = 28;

export function indiceALetra(pos: number): string {
  if (pos >= 0 && pos < 26) {
    return String.fromCharCode(97 + pos);
  }

  return `#${pos}`;
}

export class Nodo {
  vec: (Nodo | null)[];
  fin: boolean;

  constructor() {
    this.vec = new Array(TRIE_SIZE).fill(null);
    this.fin = false;
  }

  getHijo(pos: number): Nodo | null {
    return pos >= 0 && pos < TRIE_SIZE ? this.vec[pos] : null;
  }

  setHijo(pos: number, nodo: Nodo): void {
    if (pos >= 0 && pos < TRIE_SIZE) {
      this.vec[pos] = nodo;
    }
  }

  clone(): Nodo {
    const nodo = new Nodo();
    nodo.vec = [...this.vec];
    nodo.fin = this.fin;
    return nodo;
  }
}
