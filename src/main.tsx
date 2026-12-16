import { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowDown,
  ArrowUp,
  Github,
  Linkedin,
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
import { motion, MotionConfig } from "framer-motion";
import Terrain from "./Terrain";
import { check, classify } from "./demo";
import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./style.css";

const gh = "https://github.com/WillianSchwantz",
  li = "https://www.linkedin.com/in/willian-felipe-schwantz/";
function App() {
  const [en, setEn] = useState(false),
    [light, setLight] = useState(false),
    [demo, setDemo] = useState(0),
    [qty, setQty] = useState(5),
    [value, setValue] = useState("5,9");
  const dialog = useRef<HTMLDialogElement>(null);
  const t = (pt: string, english: string) => (en ? english : pt);
  useEffect(() => {
    document.documentElement.lang = en ? "en" : "pt-BR";
    document.title =
      "Willian Schwantz — " +
      t("Desenvolvedor de Software", "Software Developer");
  }, [en]);
  const projects = [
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
      title: t("Conferência de Solo", "Soil Test Review"),
      icon: FlaskConical,
      repo: "conferencia-solo",
      stack: ["Python", "PySide6", "SQLite", "pytest"],
      desc: t(
        "Meu TCC na UNISC. Ajuda o químico a revisar análises de solo e automatiza a liberação dos resultados que ele aprova.",
        "My capstone at UNISC. Helps the lab chemist review soil test results and automates the release of approved results.",
      ),
    },
    {
      title: t("Padronizador de Planilhas", "Spreadsheet Converter"),
      icon: Table2,
      repo: "padronizador-planilhas-offline",
      stack: ["JavaScript", "HTML", "CSS"],
      desc: t(
        "Transforma planilhas de diferentes formatos em um único modelo de importação. A validação acontece no navegador, sem enviar os dados a um servidor.",
        "Converts different spreadsheets into a consistent import format. Validation happens in the browser, without uploading data to a server.",
      ),
    },
    {
      title: t("Painel Meteorológico", "Weather Dashboard"),
      icon: CloudSun,
      repo: "Painel-Meteorol-gico-Regi-o-Sul",
      stack: ["Java", "MySQL", "Swing"],
      desc: t(
        "Reúne dados de estações do Sul do Brasil em mapas de calor e tabelas para explorar o histórico e identificar eventos extremos.",
        "Shows historical weather data from southern Brazil in tables and heat maps to explore trends and extreme events.",
      ),
    },
  ];
  const result = classify(value),
    missing = check(3, qty);
  return (
    <MotionConfig reducedMotion="user">
      <div className={light ? "site light" : "site"} id="inicio">
        <a href="#projetos" className="skip">
          {t("Ir aos projetos", "Skip to projects")}
        </a>
        <header>
          <nav className="wrap flex items-center justify-between">
            <a href="#inicio" aria-label="Willian Schwantz" className="logo">
              ws<span>.</span>
            </a>
            <div className="links flex items-center">
              <a href="#projetos">{t("Projetos", "Projects")}</a>
              <a href="#sobre">{t("Sobre", "About")}</a>
              <a href="#contato">{t("Contato", "Contact")}</a>
            </div>
            <div className="controls flex items-center">
              <button
                onClick={() => setEn(!en)}
                aria-label={t("Switch to English", "Mudar para português")}
              >
                {en ? "PT" : "EN"}
              </button>
              <button
                aria-label={t("Alternar tema", "Toggle theme")}
                onClick={() => setLight(!light)}
              >
                {light ? <Moon /> : <Sun />}
              </button>
            </div>
          </nav>
        </header>
        <main>
          <section className="wrap hero relative">
            <div className="art">
              <Terrain light={light} />
            </div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="intro relative"
            >
              <div className="label flex items-center gap-3">
                <i />
                {t("Disponível para oportunidades", "Open to opportunities")}
              </div>
              <h1>
                Willian
                <br />
                Schwantz<span>.</span>
              </h1>
              <h2>{t("Desenvolvedor de Software", "Software Developer")}</h2>
              <p>
                {t(
                  "Crio automações e integro sistemas para simplificar o trabalho de quem lida com planilhas, pedidos e dados de laboratório.",
                  "I build automations and connect systems for people working with spreadsheets, orders and lab data.",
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
            </motion.div>
            <div className="place flex items-center gap-2">
              <MapPin size={15} /> Santa Cruz do Sul, RS ·{" "}
              {t("Brasil", "Brazil")}
            </div>
          </section>
          <section className="wrap area" id="projetos">
            <div className="title">
              <small>01 / {t("Portfólio", "Portfolio")}</small>
              <h2>{t("Projetos selecionados", "Selected projects")}</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-5">
              {projects.map(({ title, desc, repo, icon: Icon, stack }, i) => (
                <article key={repo} className="flex flex-col">
                  <div className="flex items-center justify-between">
                    <Icon size={31} strokeWidth={1.55} />
                    <a href={gh + "/" + repo} aria-label={"GitHub — " + title}>
                      <ArrowUpRight size={22} />
                    </a>
                  </div>
                  <h3>
                    <a href={gh + "/" + repo}>{title}</a>
                  </h3>
                  <p>{desc}</p>
                  <div className="tags flex flex-wrap gap-2">
                    {stack.map((k) => (
                      <span key={k}>{k}</span>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-6 mt-auto">
                    <a href={gh + "/" + repo}>
                      <Github size={17} />
                      {t("Ver código", "Source code")}
                    </a>
                    {i < 2 && (
                      <button
                        onClick={() => {
                          setDemo(i);
                          setQty(5);
                          setValue("5,9");
                          dialog.current?.showModal();
                        }}
                      >
                        <Play size={15} />
                        {t("Testar exemplo", "Try demo")}
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
          <section className="wrap area pair" id="sobre">
            <div className="title">
              <small>02 / {t("Sobre", "About")}</small>
              <h2>{t("Como comecei", "How I started")}</h2>
            </div>
            <div>
              <p>
                {t(
                  "Meu primeiro problema de programação no laboratório da UNISC chegou em uma planilha. Cada cliente enviava os dados das amostras de um jeito diferente, e a equipe precisava reorganizar tudo antes do cadastro.",
                  "My first coding challenge at the UNISC lab arrived in a spreadsheet. Each client sent sample data in a different format, and the team had to reorganize everything before registration.",
                )}
              </p>
              <p>
                {t(
                  "Comecei com macros em Excel e passei a criar aplicações web que funcionam sem internet. Hoje, cerca de cinco pessoas usam as ferramentas que desenvolvo e mantenho.",
                  "I started with Excel macros and moved on to web apps that work offline. Around five people now use the tools I build and maintain.",
                )}
              </p>
              <p>
                {t(
                  "Curso Ciência da Computação na Universidade de Santa Cruz do Sul. Meu TCC foi aprovado e minha formatura está prevista para fevereiro de 2027.",
                  "I study Computer Science at Universidade de Santa Cruz do Sul. I passed my capstone project and expect to graduate in February 2027.",
                )}
              </p>
            </div>
          </section>
          <section className="wrap area pair" id="contato">
            <div className="title">
              <small>03 / {t("Contato", "Contact")}</small>
              <h2>{t("Vamos conversar?", "Get in touch")}</h2>
            </div>
            <div>
              <p>
                {t(
                  "Busco uma oportunidade como desenvolvedor júnior, com foco em Python, APIs e automação de processos.",
                  "I’m looking for a junior developer role focused on Python, APIs and process automation.",
                )}
              </p>
              <a className="primary" href={li}>
                LinkedIn <ArrowUpRight size={18} />
              </a>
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
                "Simulação local · Dados fictícios",
                "Local simulation · Sample data",
              )}
            </small>
            <button
              onClick={() => dialog.current?.close()}
              aria-label={t("Fechar", "Close")}
            >
              <X />
            </button>
          </div>
          <h3 id="demoHeading">{projects[demo].title}</h3>
          {demo === 0 ? (
            <>
              <p>
                {t(
                  "Um cliente pede rolos de etiquetas. Há 3 rolos em estoque. Ajuste o pedido para conferir se é possível atendê-lo.",
                  "A customer orders label rolls. There are 3 rolls in stock. Adjust the order to check availability.",
                )}
              </p>
              <label>
                {t("Quantidade solicitada", "Order quantity")} · {qty}
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={qty}
                  onChange={(e) => setQty(+e.target.value)}
                />
              </label>
              <output>
                {missing
                  ? t(
                      "Faltam " + missing + " de " + qty + " no estoque.",
                      missing + " of " + qty + " unavailable.",
                    )
                  : t(
                      "Estoque suficiente para o pedido.",
                      "Enough stock for this order.",
                    )}
              </output>
            </>
          ) : (
            <>
              <p>
                {t(
                  "O químico aprovou um pH de 6,0. Escolha o que veio na planilha e veja o que acontece antes da liberação.",
                  "The chemist approved a pH of 6.0. Select the value in the spreadsheet to see how it is checked before release.",
                )}
              </p>
              <label>
                {t("Valor na planilha", "Spreadsheet value")}
                <select
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                >
                  <option value="5,9">{en ? "5.9" : "5,9"}</option>
                  <option value="6">{en ? "6.0" : "6,0"}</option>
                  <option value="">{t("Ausente", "Missing")}</option>
                </select>
              </label>
              <output>
                {result === "ok"
                  ? t("O valor confere com o aprovado.", "The values match.")
                  : result === "missing"
                    ? t(
                        "Amostra ausente. Conferência pendente.",
                        "Missing sample. Review required.",
                      )
                    : t(
                        "Os valores divergem. Revisão necessária.",
                        "Values differ. Review required.",
                      )}
              </output>
            </>
          )}
          <a href={gh + "/" + projects[demo].repo}>
            {t("Explorar o projeto", "Explore project")}{" "}
            <ArrowUpRight size={18} />
          </a>
        </dialog>
      </div>
    </MotionConfig>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
