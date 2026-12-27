/* Approfondimento 5A: figura "Segui una rete". Il contenuto di partenza è già nell'HTML. */
(() => {
  const PE1 = "10.0.0.1 (PE1)";
  const PE2 = "10.0.0.3 (PE2)";
  const states = {
    internal: {
      a1: { sub: "area standard, qui nasce la rete", lsa: [["LSA 1 · Router", "10.0.0.1", PE1, true]], route: "La rete è una voce Stub Network della LSA 1 di PE1. Un altro router dell'area la vedrebbe come O." },
      a0: { sub: "backbone", lsa: [["LSA 3 · Summary", "10.10.1.0", PE1, true]], route: "PE1, come ABR, scrive una LSA 3. Il P vede O IA con costo 2: 1 fino a PE1 più 1 scritto nella LSA." },
      a2: { sub: "area standard", lsa: [["LSA 3 · Summary", "10.10.1.0", PE2, true]], route: "PE2 scrive una LSA 3 nuova. Stesso Link ID, Advertising Router diverso: è un'altra LSA." },
      title: "Tre LSA per la stessa rete.",
      text: "La rete interna cambia veicolo a ogni confine: LSA 1 nella propria area, poi una LSA 3 scritta da ogni ABR. La topologia dell'area 1 non esce mai."
    },
    external: {
      a1: { sub: "area standard", lsa: [["LSA 5 · External", "198.51.100.0", PE2, false], ["LSA 4 · ASBR Summary", "10.0.0.3", PE1, true]], route: "La LSA 5 è identica a quella delle altre aree. La LSA 4, scritta da PE1, dice come raggiungere l'ASBR." },
      a0: { sub: "backbone", lsa: [["LSA 5 · External", "198.51.100.0", PE2, false]], route: "Nessuna LSA 4: PE2 è nell'area 0 e il P lo conosce già dalla sua LSA 1. La rotta è O E2 con costo 20." },
      a2: { sub: "area standard", lsa: [["LSA 5 · External", "198.51.100.0", PE2, true]], route: "PE2 è l'ASBR: importa la rete e scrive la LSA 5. Neppure qui serve la LSA 4." },
      title: "Una sola LSA 5 per tutto il dominio.",
      text: "La rete esterna non cambia veicolo: l'Advertising Router resta PE2 ovunque. Cambia soltanto il bisogno di una LSA 4, che nasce dove l'ASBR non c'è."
    },
    nssa: {
      a1: { sub: "totally stubby", lsa: [["LSA 3 · Summary", "0.0.0.0", PE1, true]], route: "La rete esterna non entra. PE1 offre soltanto la default, con una LSA 3." },
      a0: { sub: "backbone", lsa: [["LSA 5 · External", "198.51.100.0", PE2, true]], route: "Per il P non cambia nulla: la rete arriva ancora con una LSA 5." },
      a2: { sub: "NSSA", lsa: [["LSA 7 · NSSA External", "198.51.100.0", PE2, true]], route: "Nella NSSA la LSA 5 non è ammessa. PE2 annuncia la stessa rete con una LSA 7: un altro router dell'area la vedrebbe come O N2." },
      title: "La stessa rete esterna, tre forme.",
      text: "Con l'area 1 totally stubby e l'area 2 NSSA, la rete è una LSA 7 dove nasce, una LSA 5 nel backbone e soltanto una default nell'area 1."
    }
  };

  const buttons = [...document.querySelectorAll("[data-follow]")];
  const title = document.getElementById("followTitle");
  const text = document.getElementById("followText");
  if (!buttons.length) return;

  const lsaCard = ([name, linkId, adv, isNew]) => {
    const card = document.createElement("div");
    card.className = isNew ? "u5a-lsa new" : "u5a-lsa";
    const b = document.createElement("b");
    b.textContent = name;
    const id = document.createElement("span");
    id.textContent = `Link ID  ${linkId}`;
    const router = document.createElement("span");
    router.textContent = `ADV Router  ${adv}`;
    card.append(b, id, router);
    return card;
  };

  const show = (key) => {
    const state = states[key];
    buttons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.follow === key)));
    ["a1", "a0", "a2"].forEach((area) => {
      const box = document.querySelector(`[data-follow-area="${area}"]`);
      box.querySelector("small").textContent = state[area].sub;
      box.querySelector("[data-follow-lsa]").replaceChildren(...state[area].lsa.map(lsaCard));
      box.querySelector(".u5a-route").textContent = state[area].route;
    });
    title.textContent = state.title;
    text.textContent = state.text;
  };
  buttons.forEach((button) => button.addEventListener("click", () => show(button.dataset.follow)));
  show("internal");
})();
