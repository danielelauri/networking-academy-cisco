(() => {
  const setPressed = (buttons, active, key) => {
    buttons.forEach((button) => {
      button.setAttribute("aria-pressed", button.dataset[key] === active ? "true" : "false");
    });
  };

  const packetStates = {
    hello: {
      type: "1",
      payload: "parametri Hello e lista dei vicini conosciuti",
      title: "Hello: scoprire e mantenere i vicini.",
      text: "Verifica la compatibilità di parametri essenziali, rende visibile la comunicazione bidirezionale e partecipa all'elezione di Designated Router e Backup Designated Router sui segmenti multiaccess."
    },
    dbd: {
      type: "2",
      payload: "riepilogo degli header LSA presenti nella LSDB",
      title: "Database Description: confrontare il contenuto dei database.",
      text: "Durante EXSTART ed EXCHANGE i router negoziano la relazione primary-secondary, numerano i messaggi e descrivono sinteticamente le LSA conosciute."
    },
    lsr: {
      type: "3",
      payload: "identificatori delle LSA richieste",
      title: "Link State Request: chiedere le informazioni mancanti.",
      text: "Il router richiede al vicino una versione completa o più recente delle LSA individuate durante il confronto dei Database Description."
    },
    lsu: {
      type: "4",
      payload: "una o più Link State Advertisement complete",
      title: "Link State Update: trasportare le LSA.",
      text: "È il contenitore usato per flooding, risposta alle richieste e aggiornamento. Pacchetto LSU e singola LSA non sono sinonimi."
    },
    lsack: {
      type: "5",
      payload: "header delle LSA ricevute e confermate",
      title: "Link State Acknowledgment: rendere affidabile il flooding.",
      text: "Conferma la ricezione delle LSA; in assenza di acknowledgment il mittente può ritrasmettere secondo i meccanismi OSPF."
    }
  };

  const packetButtons = [...document.querySelectorAll("[data-packet]")];
  const packetType = document.getElementById("packetType");
  const packetPayload = document.getElementById("packetPayload");
  const packetTitle = document.getElementById("packetTitle");
  const packetText = document.getElementById("packetText");
  const showPacket = (key) => {
    const state = packetStates[key];
    setPressed(packetButtons, key, "packet");
    packetType.textContent = state.type;
    packetPayload.textContent = state.payload;
    packetTitle.textContent = state.title;
    packetText.textContent = state.text;
  };
  packetButtons.forEach((button) => button.addEventListener("click", () => showPacket(button.dataset.packet)));

  const neighborStates = {
    down: ["DOWN: nessun Hello valido ricevuto.", "Controlla innanzitutto interfaccia, abilitazione OSPF, passive-interface, filtri e compatibilità dei parametri Hello su entrambi i lati."],
    init: ["INIT: comunicazione unidirezionale.", "Il router riceve Hello dal vicino, ma il proprio Router ID non appare nella lista dei neighbor vista dal remoto. Verifica il percorso nella direzione opposta, filtri e multicast."],
    "2way": ["2-WAY: comunicazione bidirezionale.", "Può essere lo stato corretto fra due DROTHER su una rete broadcast. Su point-to-point o verso DR/BDR dovrebbe normalmente proseguire verso la piena adiacenza."],
    exstart: ["EXSTART: negoziazione dello scambio.", "I router scelgono primary e secondary e il numero di sequenza iniziale. Se lo stato persiste, controlla MTU, Router ID duplicati e negoziazione."],
    exchange: ["EXCHANGE: confronto mediante Database Description.", "Gli header LSA vengono confrontati. Uno stato bloccato suggerisce problemi di MTU, sequenze DBD o compatibilità nell'elaborazione dello scambio."],
    loading: ["LOADING: recupero delle LSA mancanti.", "Il router invia Link State Request e attende Link State Update. Se persiste, verifica le richieste non soddisfatte, la raggiungibilità unicast e i log."],
    full: ["FULL: Link State Database sincronizzata.", "I router sono completamente adiacenti. Se le rotte attese mancano ancora, la diagnosi deve proseguire su LSDB, calcolo SPF, selezione nella RIB, filtri o installazione nella FIB."]
  };

  const neighborButtons = [...document.querySelectorAll("[data-neighbor-state]")];
  const neighborTitle = document.getElementById("neighborTitle");
  const neighborText = document.getElementById("neighborText");
  const showNeighbor = (key) => {
    setPressed(neighborButtons, key, "neighborState");
    neighborTitle.textContent = neighborStates[key][0];
    neighborText.textContent = neighborStates[key][1];
  };
  neighborButtons.forEach((button) => button.addEventListener("click", () => showNeighbor(button.dataset.neighborState)));

  // Vita della Router-LSA di PE-A: per ogni passo, sequenza ed età della copia su ciascun router.
  const routers = ["r1", "r2", "r3", "r4"];
  const floodStates = {
    "0": { seq: ["80000005", "80000005", "80000005", "80000005"], age: ["640 s", "640 s", "640 s", "640 s"], updated: [], links: [], title: "Stato stabile.", text: "Tutti i router dell'area possiedono la stessa versione della LSA scritta da PE-A." },
    "1": { seq: ["80000006", "80000005", "80000005", "80000005"], age: ["0 s", "641 s", "641 s", "641 s"], updated: ["r1"], links: [], title: "PE-A scrive una nuova versione.", text: "Il costo del collegamento verso P1 è cambiato. PE-A riscrive la propria Router-LSA: numero di sequenza più alto, età zero. Gli altri hanno ancora la versione precedente." },
    "2": { seq: ["80000006", "80000006", "80000006", "80000005"], age: ["2 s", "2 s", "2 s", "643 s"], updated: ["r1", "r2", "r3"], links: ["12", "23"], title: "La LSA passa di vicino in vicino.", text: "P1 confronta i numeri di sequenza, installa la versione nuova, la conferma a PE-A e la rilancia verso P2, che fa lo stesso. Chi non riceve la conferma ritrasmette. PE-B sta per riceverla." },
    "3": { seq: ["80000006", "80000006", "80000006", "80000006"], age: ["3 s", "3 s", "3 s", "3 s"], updated: ["r1", "r2", "r3", "r4"], links: ["12", "23", "34"], title: "I database tornano uguali.", text: "Il contenuto della LSA è cambiato, quindi ogni router dell'area riesegue il calcolo SPF dalla propria posizione." },
    "4": { seq: ["80000007", "80000007", "80000007", "80000007"], age: ["1 s", "1 s", "1 s", "1 s"], updated: ["r1", "r2", "r3", "r4"], links: ["12", "23", "34"], title: "Dopo 30 minuti PE-A rinnova la LSA.", text: "Il contenuto è identico, ma il numero di sequenza cresce e l'età riparte da zero. Il rinnovo impedisce alla LSA di scadere; i percorsi non cambiano." },
    "5": { seq: ["80000007", "80000007", "80000007", "80000007"], age: ["3600 s", "3600 s", "3600 s", "3600 s"], updated: [], withdrawn: true, links: ["12", "23", "34"], title: "PE-A ritira la propria LSA.", text: "OSPF viene spento in modo ordinato su PE-A, che rimanda la LSA con l'età massima, 3600 secondi. È il segnale di cancellazione: ogni router la conferma, la rilancia e la toglie dal database." }
  };

  const floodButtons = [...document.querySelectorAll("[data-flood-step]")];
  const floodRouters = [...document.querySelectorAll("[data-router]")];
  const floodLinks = [...document.querySelectorAll("[data-link]")];
  const floodTitle = document.getElementById("floodTitle");
  const floodText = document.getElementById("floodText");
  const showFlood = (key) => {
    const state = floodStates[key];
    setPressed(floodButtons, key, "floodStep");
    floodRouters.forEach((node) => {
      const i = routers.indexOf(node.dataset.router);
      node.querySelector('[data-life="seq"]').textContent = state.seq[i];
      node.querySelector('[data-life="age"]').textContent = state.age[i];
      node.classList.toggle("active", state.updated.includes(node.dataset.router));
      node.classList.toggle("updated", state.updated.includes(node.dataset.router));
      node.classList.toggle("withdrawn", Boolean(state.withdrawn));
    });
    floodLinks.forEach((link) => link.classList.toggle("active", state.links.includes(link.dataset.link)));
    floodTitle.textContent = state.title;
    floodText.textContent = state.text;
  };
  floodButtons.forEach((button) => button.addEventListener("click", () => showFlood(button.dataset.floodStep)));
  showFlood("0");

  const areaStates = {
    backbone: ["Backbone: la dorsale di OSPF.", "Contiene le proprie LSA 1 e 2, le LSA 3 di tutte le altre aree e le LSA 5. Non può essere configurata come stub né come NSSA, perché tutte le altre aree passano da qui."],
    standard: ["Standard: riceve tutto.", "Un router interno vede rotte O, O IA e O E1/E2. È il comportamento predefinito di ogni area diversa dalla 0."],
    stub: ["Stub: niente rotte esterne.", "L'ABR ferma le LSA 4 e 5 e offre al loro posto una default. Un router interno vede rotte O, O IA e la default, anch'essa O IA. Se il comando manca su un router, quel router non forma il vicinato."],
    tstub: ["Totally stubby: resta soltanto la default.", "L'ABR ferma anche le LSA 3, tranne quella della default. È adatta a una sede con una sola uscita: conoscere ogni rete lontana non cambierebbe la scelta."],
    nssa: ["NSSA: stub, ma con un'uscita esterna propria.", "Un ASBR interno può importare rotte con la LSA 7. Un solo ABR, quello con il router ID più alto, la traduce in LSA 5 per il resto del dominio. Sui router Cisco la default va chiesta: area 10 nssa default-information-originate."],
    tnssa: ["Totally NSSA: uscita esterna propria e sola default.", "Accetta le LSA 7 locali, ma l'ABR ferma le LSA 3 e offre una default automatica con una LSA 3."]
  };
  const areaButtons = [...document.querySelectorAll("[data-area-type]")];
  const areaRows = [...document.querySelectorAll("[data-area-row]")];
  const areaTitle = document.getElementById("areaTitle");
  const areaText = document.getElementById("areaText");
  const showArea = (key) => {
    setPressed(areaButtons, key, "areaType");
    areaRows.forEach((row) => row.classList.toggle("selected", row.dataset.areaRow === key));
    areaTitle.textContent = areaStates[key][0];
    areaText.textContent = areaStates[key][1];
  };
  areaButtons.forEach((button) => button.addEventListener("click", () => showArea(button.dataset.areaType)));
  showArea("standard");

  const costButtons = [...document.querySelectorAll("[data-cost-mode]")];
  const topPath = document.querySelector('[data-path="top"]');
  const bottomPath = document.querySelector('[data-path="bottom"]');
  const r1r3Cost = document.getElementById("r1r3Cost");
  const spfTitle = document.getElementById("spfTitle");
  const spfText = document.getElementById("spfText");
  const showCost = (key) => {
    setPressed(costButtons, key, "costMode");
    const low = key === "low";
    r1r3Cost.textContent = low ? "5" : "30";
    topPath.classList.toggle("active", !low);
    bottomPath.classList.toggle("active", low);
    spfTitle.textContent = low ? "Vince R1 → R3 → rete: costo 10." : "Vince R1 → R2 → rete: costo 20.";
    spfText.textContent = low
      ? "Il percorso alternativo via R2 costa 20. OSPF propone il cammino metricamente minore; la RIB confronterà poi eventuali sorgenti diverse."
      : "Il percorso via R3 ora costa 35. La topologia non è cambiata, ma la metrica modifica l'albero SPF e il next hop candidato.";
  };
  costButtons.forEach((button) => button.addEventListener("click", () => showCost(button.dataset.costMode)));
  showCost("low");

  const troubleStates = {
    none: {
      meaning: "Nessun Hello OSPF valido è stato ricevuto dal neighbor atteso.",
      checks: "Interfaccia e line protocol; OSPF abilitato; passive-interface; Area ID; timer; autenticazione; tipo di area; ACL o firewall; multicast sul link. Il network type conta solo se cambia i timer o la scoperta multicast.",
      commands: "show ip interface brief\nshow ip ospf interface\nshow ip ospf neighbor"
    },
    init: {
      meaning: "Il router riceve Hello, ma la comunicazione bidirezionale non è confermata.",
      checks: "Direzione di ritorno; filtri asimmetrici; multicast; subnet e maschera; lista dei neighbor nel pacchetto Hello; stato sul router remoto.",
      commands: "show ip ospf neighbor\nshow ip ospf interface\nshow logging"
    },
    "2way": {
      meaning: "La comunicazione è bidirezionale; lo stato può essere corretto o incompleto.",
      checks: "Network type e ruoli DR/BDR/DROTHER. Fra DROTHER su broadcast è normale; su point-to-point o verso DR/BDR richiede diagnosi.",
      commands: "show ip ospf neighbor\nshow ip ospf interface"
    },
    exstart: {
      meaning: "La negoziazione o lo scambio Database Description non termina.",
      checks: "Maximum Transmission Unit su entrambi i lati; Router ID univoci; network type; sequenze DBD; filtri unicast e log.",
      commands: "show ip interface\nshow ip ospf neighbor\nshow ip ospf interface\nshow logging"
    },
    loading: {
      meaning: "Il router richiede LSA mancanti ma la sincronizzazione non raggiunge FULL.",
      checks: "Link State Request non soddisfatte; Link State Update; stabilità del link; filtri unicast; LSDB e log.",
      commands: "show ip ospf neighbor\nshow ip ospf database\nshow logging"
    },
    full: {
      meaning: "L'adiacenza è completa; il problema è successivo alla sincronizzazione.",
      checks: "Nell'ordine: la LSA è nel database? Il calcolo può usarla, cioè network type uguale sui due lati e ASBR raggiungibile? La rotta viene scelta, per tipo, costo, distanza amministrativa e filtri?",
      commands: "show ip ospf database\nshow ip ospf interface\nshow ip ospf border-routers\nshow ip route ospf\nshow logging"
    }
  };

  const troubleButtons = [...document.querySelectorAll("[data-trouble]")];
  const troubleMeaning = document.getElementById("troubleMeaning");
  const troubleChecks = document.getElementById("troubleChecks");
  const troubleCommands = document.getElementById("troubleCommands");
  const showTrouble = (key) => {
    const state = troubleStates[key];
    setPressed(troubleButtons, key, "trouble");
    troubleMeaning.textContent = state.meaning;
    troubleChecks.textContent = state.checks;
    troubleCommands.textContent = state.commands;
  };
  troubleButtons.forEach((button) => button.addEventListener("click", () => showTrouble(button.dataset.trouble)));
  showTrouble("none");
})();
