import { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowDown,
  ArrowUp,
  Github,
  Linkedin,
  Mail,
  Sun,
  Moon,
  X,
  Play,
  PackageCheck,
  FlaskConical,
  Table2,
  CloudSun,
  MapPin,
} from "lucide-react";
import Terrain from "./Terrain";
import {
  DEMO_ORDERS,
  evaluateOrder,
  evaluateSoilRoutine,
  parseAndValidateSheet,
  type EvaluatedOrder,
  type SoilScenario,
} from "./demo";
import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./style.css";

const gh = "https://github.com/WillianSchwantz",
  li = "https://www.linkedin.com/in/willian-felipe-schwantz/";

const SHEET_PRESETS = {
  errors: [
    "SKU,Produto,Quantidade,Data",
    "SP-001,Soro fisiológico 500ml,36,14/10/2027",
    ",Cateter 20G,50,19/06/2027",
    "ES-019,Esparadrapo,0,31/02/2027",
    "AL-500,Algodão 500g,20,05/01/2028",
  ].join("\n"),
  inverted: [
    "Validade\tUnidades\tMaterial\tReferencia",
    "18/09/2027\t15\tLuva de procedimento M\tcx 104",
    "01/12/2027\t80\tMáscara tripla\tms 300",
  ].join("\n"),
  cleanBr: [
    "Cód. Produto;Descrição;Qtde;Validade",
    "gz 015;Compressa de gaze;40;10/05/2027",
    "at 008;Atadura 10cm;60;28/02/2028",
  ].join("\n"),
};

interface SavedConference extends EvaluatedOrder {
  id: number;
  key: string;
}

function App() {
  const [en, setEn] = useState(false),
    [light, setLight] = useState(false),
    [demo, setDemo] = useState(0);

  // Estado do Simulador 1: Conferência de Pedidos
  const [orderCode, setOrderCode] = useState("PED-1002"),
    [et02Stock, setEt02Stock] = useState(3),
    [erpOffline, setErpOffline] = useState(false),
    [history, setHistory] = useState<SavedConference[]>(() => [
      { ...evaluateOrder("PED-1002", 3), id: 1, key: "key-1" },
    ]),
    [httpNote, setHttpNote] = useState("");

  // Estado do Simulador 2: Conferência de Solo
  const [soilScenario, setSoilScenario] = useState<SoilScenario>("inversion"),
    [chemistDecision, setChemistDecision] = useState<
      "unset" | "approve" | "repeat"
    >("repeat"),
    [limsMismatch, setLimsMismatch] = useState(false);

  // Estado do Simulador 3: Padronizador de Planilhas
  const [rawSheet, setRawSheet] = useState(SHEET_PRESETS.errors);

  const dialog = useRef<HTMLDialogElement>(null);
  const t = (pt: string, english: string) => (en ? english : pt);

  useEffect(() => {
    document.documentElement.lang = en ? "en" : "pt-BR";
    document.title =
      "Willian Schwantz — " +
      t(
        "Suporte técnico, dados e automação",
        "Technical support, data and automation",
      );
  }, [en]);

  function openDemoModal(index: number) {
    setDemo(index);
    if (index === 2) {
      const initial = { ...evaluateOrder("PED-1002", 3), id: 1, key: "key-1" };
      setOrderCode("PED-1002");
      setEt02Stock(3);
      setErpOffline(false);
      setHistory([initial]);
      setHttpNote(
        en
          ? "HTTP 201 · Conference #1 saved (Idempotency-Key: key-1)."
          : "HTTP 201 · Conferência #1 gravada (Idempotency-Key: key-1).",
      );
    } else if (index === 1) {
      setSoilScenario("inversion");
      setChemistDecision("repeat");
      setLimsMismatch(false);
    } else if (index === 0) {
      setRawSheet(SHEET_PRESETS.errors);
    }
    dialog.current?.showModal();
  }

  function runNewConference() {
    const nextId = history.length + 1;
    const newKey = "key-" + nextId;
    if (erpOffline) {
      setHttpNote(
        t(
          `HTTP 502 · ERP fora do ar ao usar ${newKey}. Nenhuma gravação parcial foi feita e o histórico (#1..#${history.length}) foi preservado.`,
          `HTTP 502 · ERP offline using ${newKey}. No partial data was written and history (#1..#${history.length}) was preserved.`,
        ),
      );
      return;
    }
    const evaluated = evaluateOrder(orderCode, et02Stock);
    const saved: SavedConference = { ...evaluated, id: nextId, key: newKey };
    setHistory([saved, ...history]);
    setHttpNote(
      t(
        `HTTP 201 · Nova fotografia #${nextId} salva (${newKey}) com status ${evaluated.status}.`,
        `HTTP 201 · New snapshot #${nextId} saved (${newKey}) with status ${evaluated.status}.`,
      ),
    );
  }

  function repeatLastKey() {
    const last = history[0];
    if (!last) return;
    if (last.code !== orderCode) {
      setHttpNote(
        t(
          `HTTP 409 · Conflito: a chave ${last.key} pertence a ${last.code} e não pode ser reutilizada para ${orderCode}.`,
          `HTTP 409 · Conflict: key ${last.key} belongs to ${last.code} and cannot be reused for ${orderCode}.`,
        ),
      );
      return;
    }
    setHttpNote(
      t(
        `HTTP 200 · Chave ${last.key} repetida: devolveu a conferência original #${last.id} sem duplicar no banco${erpOffline ? " (mesmo com o ERP fora do ar!)" : ""}.`,
        `HTTP 200 · Key ${last.key} repeated: returned original conference #${last.id} without duplicating${erpOffline ? " (even with ERP offline!)" : ""}.`,
      ),
    );
  }

  // Resumo SQL equivalente ao ROW_NUMBER() OVER (PARTITION BY pedido ORDER BY id DESC)
  const latestByOrder = new Map<string, SavedConference>();
  for (const h of history) {
    if (!latestByOrder.has(h.code)) latestByOrder.set(h.code, h);
  }
  const summaryCounts = { DISPONIVEL: 0, PENDENTE: 0, REVISAO: 0 };
  for (const conf of latestByOrder.values()) {
    summaryCounts[conf.status]++;
  }

  const currentOrderView = history[0] ?? evaluateOrder(orderCode, et02Stock);
  const soilSamples = evaluateSoilRoutine(soilScenario);
  const sampleTarget = soilSamples[1];
  const parsedSheet = parseAndValidateSheet(rawSheet);

  const screens = [
    {
      file: "tela-padronizador",
      title: t("Padronizador de Planilhas", "Spreadsheet Converter"),
      alt: t(
        "Prévia de importação sinalizando erros de quantidade e data.",
        "Import preview highlighting quantity and date errors.",
      ),
    },
    {
      file: "tela-conferencia",
      title: t("Conferência de Pedidos", "Order Checker"),
      alt: t(
        "Pedido com dois itens e indicação de estoque insuficiente para um deles.",
        "Order with two items and a stock shortage for one of them.",
      ),
    },
  ];

  const projects = [
    {
      title: t("Padronizador de Planilhas", "Spreadsheet Converter"),
      icon: Table2,
      repo: "padronizador-planilhas-offline",
      stack: ["JavaScript", "CSV", "Excel", "HTML", "CSS"],
      desc: t(
        "Mapeia colunas de planilhas, aponta erros de código, quantidade e data e gera um CSV para importação. Os dados ficam no navegador.",
        "Maps columns, flags errors in codes, quantities and dates, and generates a CSV for import. All data stays in your browser.",
      ),
    },
    {
      title: t("Conferência de Solo", "Soil Test Review"),
      icon: FlaskConical,
      repo: "conferencia-solo",
      stack: ["Python", "PySide6", "SQLite", "RPA", "pytest"],
      desc: t(
        "Meu TCC na UNISC. Sinaliza resultados de análises de solo para revisão e libera apenas os aprovados pelo químico. Mais de 300 testes automatizados.",
        "My capstone at UNISC. Flags soil test results for review and releases only those approved by the chemist. Over 300 automated tests.",
      ),
    },
    {
      title: t("Conferência de Pedidos", "Order Checker"),
      icon: PackageCheck,
      repo: "conferencia-pedidos-api",
      stack: ["Python", "FastAPI", "Oracle", "Docker"],
      desc: t(
        "Consulta um ERP simulado e identifica faltas de estoque antes da separação de um pedido. Mantém o histórico sem duplicar registros.",
        "Checks stock against orders from a simulated ERP and flags shortages before picking. Keeps a history without duplicate records.",
      ),
    },
    {
      title: t(
        "Painel Meteorológico — Região Sul",
        "Weather Dashboard — Southern Brazil",
      ),
      icon: CloudSun,
      repo: "Painel-Meteorol-gico-Regi-o-Sul",
      stack: ["Java", "MySQL", "Swing"],
      desc: t(
        "Reúne dados de estações do Sul do Brasil em mapas de calor e tabelas para explorar o histórico e identificar eventos extremos.",
        "Shows historical weather data from southern Brazil in tables and heat maps to explore trends and extreme events.",
      ),
    },
  ];

  function renderSoilRpaOutcome() {
    if (!sampleTarget.canRelease) {
      return t(
        "RPA bloqueado para 104102/26: resultado vazio na planilha é tratado como pendente (nunca como zero). Apenas 104101/26 pode seguir.",
        "RPA blocked for 104102/26: blank cell is treated as pending (never as zero). Only 104101/26 can proceed.",
      );
    }
    if (chemistDecision === "unset") {
      return t(
        "Aguardando decisão do químico: a triagem separa nas pilhas A e B, mas nenhuma amostra é liberada automaticamente sem confirmação.",
        "Waiting for chemist decision: triage separates into piles A and B, but no sample is auto-released without confirmation.",
      );
    }
    if (chemistDecision === "repeat") {
      const grp = sampleTarget.group ?? "pH/SMP";
      return t(
        `Amostra 104102/26 enviada ao formulário FS012 para repetir o grupo ${grp}. O RPA libera no QualiLIMS somente 104101/26.`,
        `Sample 104102/26 added to form FS012 to repeat group ${grp}. RPA releases only 104101/26 in QualiLIMS.`,
      );
    }
    if (limsMismatch) {
      return t(
        "RPA abortou a gravação de 104102/26: antes de clicar em liberar, o robô leu a tela do QualiLIMS e detectou valor divergente da planilha conferida!",
        "RPA aborted saving 104102/26: before releasing, the bot read the QualiLIMS screen and detected a mismatch against the reviewed sheet!",
      );
    }
    return t(
      "RPA conferiu os valores exportados na tela do QualiLIMS e liberou com segurança as 2 amostras aprovadas pelo químico.",
      "RPA verified exported values on the QualiLIMS screen and safely released both chemist-approved samples.",
    );
  }

  return (
    <div className={light ? "site light" : "site"} id="inicio">
      <a href="#conteudo" className="skip">
        {t("Ir para o conteúdo", "Skip to content")}
      </a>
      <header>
        <nav className="wrap flex items-center justify-between">
          <a href="#inicio" aria-label="WS · Willian Schwantz" className="logo">
            ws<span>.</span>
          </a>
          <div className="links flex items-center">
            <a href="#projetos">{t("Projetos", "Projects")}</a>
            <a href="#sobre">{t("Sobre", "About")}</a>
            <a href="#contato">{t("Contato", "Contact")}</a>
          </div>
          <div className="controls flex items-center">
            <button
              type="button"
              onClick={() => setEn(!en)}
              aria-label={t(
                "EN · Switch to English",
                "PT · Mudar para português",
              )}
            >
              {en ? "PT" : "EN"}
            </button>
            <button
              type="button"
              aria-label={t("Tema claro", "Light mode")}
              aria-pressed={light}
              onClick={() => setLight(!light)}
            >
              {light ? <Moon /> : <Sun />}
            </button>
          </div>
        </nav>
      </header>
      <main id="conteudo" tabIndex={-1}>
        <section className="wrap hero relative">
          <div className="art">
            <Terrain light={light} />
          </div>
          <div className="intro relative">
            <div className="label flex items-center gap-3">
              <i />
              {t("Disponível para oportunidades", "Open to opportunities")}
            </div>
            <h1>
              Willian
              <br />
              Schwantz<span>.</span>
            </h1>
            <h2>
              {t(
                "Suporte técnico, dados e automação",
                "Technical support, data and automation",
              )}
            </h2>
            <p>
              {t(
                "Na UNISC, ajudo a equipe do laboratório a resolver erros de importação. Criei ferramentas que transformam planilhas de clientes em arquivos prontos para o cadastro de amostras.",
                "At UNISC, I help the lab team troubleshoot data imports. I built tools that turn client spreadsheets into files ready for sample registration.",
              )}
            </p>
            <div className="flex items-center gap-5 actions">
              <a className="primary" href="#projetos">
                {t("Ver projetos", "View projects")} <ArrowDown size={18} />
              </a>
              <a href={gh}>
                <Github size={19} />
                GitHub
              </a>
              <a href={li} aria-label="LinkedIn">
                <Linkedin size={19} />
              </a>
            </div>
          </div>
          <div className="place flex items-center gap-2">
            <MapPin size={15} /> Santa Cruz do Sul, RS · {t("Brasil", "Brazil")}
          </div>
        </section>
        <section className="wrap area" id="projetos">
          <div className="title">
            <h2>{t("Projetos selecionados", "Selected projects")}</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            {projects.map(({ title, desc, repo, icon: Icon, stack }, i) => (
              <article key={repo} className="flex flex-col">
                <div className="flex items-center justify-between">
                  <Icon size={31} strokeWidth={1.55} />
                  <small>
                    {
                      [
                        t("Web offline", "Offline web"),
                        t("TCC · Desktop", "Capstone · Desktop"),
                        t("API REST", "REST API"),
                        t("Visualização", "Visualization"),
                      ][i]
                    }
                  </small>
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
                <div className="tags flex flex-wrap gap-2">
                  {stack.map((k) => (
                    <span key={k}>{k}</span>
                  ))}
                </div>
                <div className="project-actions flex flex-wrap mt-auto">
                  <a
                    href={gh + "/" + repo}
                    aria-label={t("Ver código de ", "Source code for ") + title}
                  >
                    <Github size={17} />
                    {t("Ver código", "Source code")}
                  </a>
                  {i < 3 && (
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      aria-label={
                        t("Testar exemplo de ", "Try demo of ") + title
                      }
                      onClick={() => openDemoModal(i)}
                    >
                      <Play size={15} />
                      {t("Testar exemplo", "Try demo")}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
          <div className="screens grid md:grid-cols-2 gap-5">
            {screens.map(({ file, title, alt }) => (
              <a
                key={file}
                href={"./" + file + ".png"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={
                  t("Ampliar tela de ", "Enlarge screenshot of ") +
                  title +
                  t(" em nova aba", " in a new tab")
                }
              >
                <img
                  src={"./" + file + ".png"}
                  width="1024"
                  height="880"
                  loading="lazy"
                  alt={alt}
                />
                <span>
                  {title}
                  <ArrowUpRight size={17} />
                </span>
              </a>
            ))}
          </div>
        </section>
        <section className="wrap area pair" id="sobre">
          <div className="title">
            <h2>{t("Experiência", "Experience")}</h2>
            <strong>Central Analítica · UNISC</strong>
            <p className="role">
              {t(
                "Auxiliar de Serviços Gerais (Suporte Técnico e Automação de Processos)",
                "General Services Assistant (Technical Support and Process Automation)",
              )}
              <br />
              {t("Julho de 2024 até o presente", "July 2024 to present")}
            </p>
          </div>
          <div>
            <p>
              {t(
                "No recebimento de amostras de solo, oriento os colegas no uso do QualiLIMS e investigo falhas de importação. Quando um cliente muda o formato da planilha, ajusto o mapeamento das colunas e confiro os dados com a equipe.",
                "I help colleagues use QualiLIMS to register soil samples and troubleshoot import errors. When clients change spreadsheet layouts, I update the column mapping and check the data with the team.",
              )}
            </p>
            <p>
              {t(
                "Comecei com macros em Excel e passei a criar aplicações web que funcionam sem internet. Também automatizei por RPA cliques e preenchimentos repetitivos no sistema do laboratório. Cerca de cinco pessoas usam essas ferramentas diariamente.",
                "I started with Excel macros and moved on to web apps that work offline. I also used RPA to automate repetitive clicks and data entry in the lab system. About five people use these tools every day.",
              )}
            </p>
            <p>
              {t(
                "Antes da UNISC, atendi clientes no comércio e na indústria, pessoalmente e por telefone. Hoje curso Ciência da Computação na Universidade de Santa Cruz do Sul. Meu TCC foi aprovado e minha formatura está prevista para fevereiro de 2027.",
                "Before joining UNISC, I worked in customer service in retail and manufacturing, both in person and by phone. I study Computer Science at Universidade de Santa Cruz do Sul. I passed my capstone project and expect to graduate in February 2027.",
              )}
            </p>
            <p>
              {t(
                "Nos projetos mais recentes, uso assistentes de IA para escrever e revisar código. Defino as regras, tomo as decisões técnicas e valido os resultados.",
                "In recent projects, I use AI assistants to write and review code. I define the requirements, make technical decisions and validate the results.",
              )}
            </p>
          </div>
        </section>
        <section className="wrap area pair" id="contato">
          <div className="title">
            <h2>{t("Vamos conversar?", "Get in touch")}</h2>
          </div>
          <div>
            <p>
              {t(
                "Busco uma oportunidade júnior em suporte técnico, implantação de sistemas, migração de dados ou desenvolvimento de software. Moro em Santa Cruz do Sul, RS.",
                "I’m based in Santa Cruz do Sul, Brazil, and looking for a junior role in technical support, systems implementation, data migration or software development.",
              )}
            </p>
            <div className="flex items-center gap-5 actions">
              <a
                className="primary"
                href="mailto:willianfelipeschwantz@gmail.com"
              >
                <Mail size={18} />
                {t("Enviar e-mail", "Send email")}
              </a>
              <a href={li}>
                <Linkedin size={19} />
                LinkedIn <ArrowUpRight size={17} />
              </a>
              <a href={gh}>
                <Github size={19} />
                GitHub
              </a>
            </div>
          </div>
        </section>
      </main>
      <footer className="wrap flex justify-between items-center">
        Willian Felipe Schwantz
        <a href="#inicio" aria-label={t("Voltar ao topo", "Back to top")}>
          <ArrowUp size={20} />
        </a>
      </footer>

      <dialog ref={dialog} aria-labelledby="demoHeading">
        <div className="flex justify-between items-center">
          <small>
            {t(
              "Simulador interativo das regras reais · Dados fictícios",
              "Interactive rule simulator · Sample data",
            )}
          </small>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label={t("Fechar", "Close")}
          >
            <X />
          </button>
        </div>
        <h3 id="demoHeading">{projects[demo].title}</h3>

        {demo === 2 && (
          <div className="sim-box">
            <p className="sim-lead">
              {t(
                "Simule chamadas POST /api/conferencias ao ERP: teste soma de SKUs repetidos, SKU não cadastrado, reposição de estoque, queda do ERP (502) e repetição de Idempotency-Key.",
                "Simulate POST /api/conferencias calls against the ERP: test duplicate SKU aggregation, unknown SKUs, stock replenishment, ERP outage (502), and Idempotency-Key replay.",
              )}
            </p>

            <div className="sim-grid">
              <label className="sim-field">
                <span>{t("Pedido no ERP", "ERP Order")}</span>
                <select
                  value={orderCode}
                  onChange={(e) => setOrderCode(e.target.value)}
                >
                  {Object.entries(DEMO_ORDERS).map(([code, meta]) => (
                    <option key={code} value={code}>
                      {en ? meta.labelEn : meta.labelPt}
                    </option>
                  ))}
                </select>
              </label>

              <div className="sim-toggles">
                <button
                  type="button"
                  className="sim-chip"
                  onClick={() => setEt02Stock(et02Stock === 3 ? 8 : 3)}
                >
                  {t(
                    `ET-02: ${et02Stock} un. (3 ↔ 8)`,
                    `ET-02: ${et02Stock} u. (3 ↔ 8)`,
                  )}
                </button>
                <button
                  type="button"
                  className={erpOffline ? "sim-chip sim-warn" : "sim-chip"}
                  onClick={() => setErpOffline(!erpOffline)}
                >
                  {erpOffline
                    ? t("ERP: Fora do ar (502)", "ERP: Offline (502)")
                    : "ERP: Online"}
                </button>
              </div>
            </div>

            <div className="sim-actions">
              <button
                type="button"
                className="sim-btn-primary"
                onClick={runNewConference}
              >
                {t("Conferir pedido (nova chave)", "Check order (new key)")}
              </button>
              <button type="button" className="sim-btn" onClick={repeatLastKey}>
                {t(
                  `Repetir última chave (${history[0]?.key ?? "key-1"})`,
                  `Replay last key (${history[0]?.key ?? "key-1"})`,
                )}
              </button>
            </div>

            <output
              aria-live="polite"
              className={
                httpNote.startsWith("HTTP 502") ||
                httpNote.startsWith("HTTP 409")
                  ? "sim-output sim-output-warn"
                  : "sim-output"
              }
            >
              {httpNote}
            </output>

            <div className="sim-table-wrap">
              <table className="sim-table">
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>{t("Produto", "Product")}</th>
                    <th>{t("Solic.", "Req.")}</th>
                    <th>{t("Disp.", "Avail.")}</th>
                    <th>{t("Falta", "Short")}</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {currentOrderView.items.map((it) => (
                    <tr key={it.sku}>
                      <td>
                        <code>{it.sku}</code>
                      </td>
                      <td>{en ? it.nameEn : it.namePt}</td>
                      <td>{it.requested}</td>
                      <td>{it.available ?? "—"}</td>
                      <td>{it.missing ?? "—"}</td>
                      <td>
                        <span className={"sim-badge st-" + it.status}>
                          {it.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="sim-meta">
              <span>
                {t("Histórico gravado:", "Saved history:")}{" "}
                <strong>{history.length}</strong>{" "}
                {t("fotografia(s)", "snapshot(s)")}
              </span>
              <span>
                {t(
                  "Resumo SQL (ROW_NUMBER última por pedido):",
                  "SQL Summary (ROW_NUMBER latest per order):",
                )}{" "}
                <strong>{summaryCounts.DISPONIVEL}</strong> disp. ·{" "}
                <strong>{summaryCounts.PENDENTE}</strong> pend. ·{" "}
                <strong>{summaryCounts.REVISAO}</strong> rev.
              </span>
            </div>
          </div>
        )}

        {demo === 1 && (
          <div className="sim-box">
            <p className="sim-lead">
              {t(
                "Triagem de duas camadas do mesmo ponto (Talhão Pivô 1) antes da liberação por RPA no QualiLIMS. A triagem separa em Pilha A/B, mas a decisão final é sempre do químico.",
                "Two-depth triage at the same field point (Pivot 1) before RPA release in QualiLIMS. Triage separates into Pile A/B, while final approval always belongs to the chemist.",
              )}
            </p>

            <label className="sim-field">
              <span>
                {t(
                  "Cenário recebido na amostra 104102/26 (camada 20-40 cm)",
                  "Scenario received for sample 104102/26 (20-40 cm layer)",
                )}
              </span>
              <select
                value={soilScenario}
                onChange={(e) => {
                  const sc = e.target.value as SoilScenario;
                  setSoilScenario(sc);
                  setChemistDecision(
                    sc === "clean"
                      ? "approve"
                      : sc === "pending"
                        ? "unset"
                        : "repeat",
                  );
                }}
              >
                <option value="inversion">
                  {t(
                    "Inversão em profundidade: MO 4,9% maior que na camada 0-20 cm",
                    "Depth inversion: OM 4.9% higher than 0-20 cm layer",
                  )}
                </option>
                <option value="ph_smp">
                  {t(
                    "Incoerência química: pH 6,5 com índice SMP 4,9",
                    "Chemical mismatch: pH 6.5 with SMP index 4.9",
                  )}
                </option>
                <option value="pending">
                  {t(
                    "Célula vazia: Fósforo (P) ainda não digitado no LIMS",
                    "Blank cell: Phosphorus (P) not yet entered in LIMS",
                  )}
                </option>
                <option value="clean">
                  {t(
                    "Sem alerta: resultados coerentes entre 0-20 e 20-40 cm",
                    "No alert: consistent results across 0-20 and 20-40 cm",
                  )}
                </option>
              </select>
            </label>

            <div className="sim-table-wrap">
              <table className="sim-table">
                <thead>
                  <tr>
                    <th>{t("Amostra", "Sample")}</th>
                    <th>{t("Camada", "Depth")}</th>
                    <th>pH</th>
                    <th>SMP</th>
                    <th>MO%</th>
                    <th>P</th>
                    <th>{t("Pilha", "Pile")}</th>
                  </tr>
                </thead>
                <tbody>
                  {soilSamples.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <code>{s.id}</code>
                      </td>
                      <td>{s.depth}</td>
                      <td>{s.ph}</td>
                      <td>{s.smp}</td>
                      <td>{s.mo}</td>
                      <td>{s.p}</td>
                      <td>
                        <span
                          className={
                            s.pile === "A"
                              ? "sim-badge st-DISPONIVEL"
                              : "sim-badge st-PENDENTE"
                          }
                        >
                          {t("Pilha ", "Pile ") + s.pile}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="sim-reason">
              <strong>
                {t("Diagnóstico de 104102/26:", "104102/26 diagnosis:")}
              </strong>{" "}
              {en ? sampleTarget.reasonEn : sampleTarget.reasonPt}
              {sampleTarget.group &&
                t(
                  ` · Sugestão: repetir grupo ${sampleTarget.group}`,
                  ` · Suggested repeat: ${sampleTarget.group} group`,
                )}
            </div>

            <div className="sim-grid">
              <label className="sim-field">
                <span>
                  {t(
                    "Decisão do químico para 104102/26",
                    "Chemist decision for 104102/26",
                  )}
                </span>
                <select
                  value={chemistDecision}
                  disabled={!sampleTarget.canRelease}
                  onChange={(e) =>
                    setChemistDecision(
                      e.target.value as "unset" | "approve" | "repeat",
                    )
                  }
                >
                  <option value="repeat">
                    {t(
                      "Confirmar repetição (gerar FS012)",
                      "Confirm repeat (generate FS012)",
                    )}
                  </option>
                  <option value="approve">
                    {t("Aprovar amostra mesmo assim", "Approve sample anyway")}
                  </option>
                  <option value="unset">
                    {t("Ainda não conferida", "Not reviewed yet")}
                  </option>
                </select>
              </label>

              <div className="sim-toggles">
                <button
                  type="button"
                  disabled={
                    !sampleTarget.canRelease || chemistDecision !== "approve"
                  }
                  className={limsMismatch ? "sim-chip sim-warn" : "sim-chip"}
                  onClick={() => setLimsMismatch(!limsMismatch)}
                >
                  {limsMismatch
                    ? t(
                        "Tela LIMS: divergência detectada!",
                        "LIMS screen: mismatch detected!",
                      )
                    : t(
                        "Simular divergência na tela do LIMS",
                        "Simulate LIMS screen mismatch",
                      )}
                </button>
              </div>
            </div>

            <output
              aria-live="polite"
              className={
                !sampleTarget.canRelease ||
                (chemistDecision === "approve" && limsMismatch)
                  ? "sim-output sim-output-warn"
                  : "sim-output"
              }
            >
              {renderSoilRpaOutcome()}
            </output>
          </div>
        )}

        {demo === 0 && (
          <div className="sim-box">
            <p className="sim-lead">
              {t(
                "Edite ou troque o layout abaixo: o conversor detecta o separador (; , ou TAB do Excel), mapeia sinônimos de colunas e mostra apenas as linhas válidas na prévia do CSV.",
                "Edit or switch the layout below: the converter auto-detects the delimiter (; , or Excel TAB), maps column aliases, and previews valid CSV rows only.",
              )}
            </p>

            <div className="sim-actions">
              <button
                type="button"
                className="sim-chip"
                onClick={() => setRawSheet(SHEET_PRESETS.errors)}
              >
                {t("Lote com erros (31/02 e qtd 0)", "Batch with errors")}
              </button>
              <button
                type="button"
                className="sim-chip"
                onClick={() => setRawSheet(SHEET_PRESETS.inverted)}
              >
                {t(
                  "Colado do Excel (TAB invertido)",
                  "Excel paste (inverted TAB)",
                )}
              </button>
              <button
                type="button"
                className="sim-chip"
                onClick={() => setRawSheet(SHEET_PRESETS.cleanBr)}
              >
                {t("CSV ; com datas BR", "CSV ; with BR dates")}
              </button>
            </div>

            <textarea
              className="sim-textarea"
              rows={5}
              aria-label={t("Entrada da planilha", "Spreadsheet input")}
              value={rawSheet}
              onChange={(e) => setRawSheet(e.target.value)}
            />

            <div className="sim-table-wrap">
              <table className="sim-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>{t("Código", "Code")}</th>
                    <th>{t("Qtd", "Qty")}</th>
                    <th>{t("Data ISO", "ISO Date")}</th>
                    <th>{t("Validação", "Validation")}</th>
                  </tr>
                </thead>
                <tbody>
                  {parsedSheet.rows.map((r) => (
                    <tr key={r.line}>
                      <td>#{r.line}</td>
                      <td>
                        <code>{r.code}</code>
                      </td>
                      <td>{r.qty}</td>
                      <td>{r.isoDate}</td>
                      <td>
                        <span
                          className={
                            r.valid
                              ? "sim-badge st-DISPONIVEL"
                              : "sim-badge st-REVISAO"
                          }
                        >
                          {en ? r.errorEn : r.errorPt}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="sim-csv">
              <small>
                {t(
                  "Prévia do CSV com as linhas válidas",
                  "CSV preview with valid rows",
                )}
              </small>
              <pre>{parsedSheet.csvPreview}</pre>
            </div>
          </div>
        )}

        <a href={gh + "/" + projects[demo].repo} className="sim-repo-link">
          {t(
            "Ver repositório completo no GitHub",
            "View full repository on GitHub",
          )}{" "}
          <ArrowUpRight size={18} />
        </a>
      </dialog>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
