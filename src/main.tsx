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
  const screens = [
    {
      file: "tela-conferencia",
      title: t("Conferência de Pedidos", "Order Checker"),
      alt: t(
        "Pedido com dois itens e indicação de estoque insuficiente para um deles.",
        "Order with two items and a stock shortage for one of them.",
      ),
    },
    {
      file: "tela-padronizador",
      title: t("Padronizador de Planilhas", "Spreadsheet Converter"),
      alt: t(
        "Prévia de importação sinalizando erros de quantidade e data.",
        "Import preview highlighting quantity and date errors.",
      ),
    },
  ];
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
      stack: ["Python", "PySide6", "SQLite", "RPA", "pytest"],
      desc: t(
        "Meu TCC na UNISC. Sinaliza resultados de análises de solo para revisão e libera apenas os aprovados pelo químico. Mais de 300 testes automatizados.",
        "My capstone at UNISC. Flags soil test results for review and releases only those approved by the chemist. Over 300 automated tests.",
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
  const result = classify(value),
    missing = check(3, qty);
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
            <h2>{t("Desenvolvedor de Software", "Software Developer")}</h2>
            <p>
              {t(
                "Desenvolvo automações e APIs em Python. Na UNISC, criei ferramentas que a equipe do laboratório usa todos os dias para cadastrar amostras.",
                "I build automations and APIs in Python. At UNISC, I built tools the lab team uses every day to register samples.",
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
                        t("API REST", "REST API"),
                        t("TCC · Desktop", "Capstone · Desktop"),
                        t("Web offline", "Offline web"),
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
                  {i < 2 && (
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      aria-label={
                        t("Testar exemplo de ", "Try demo of ") + title
                      }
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
              {t("Auxiliar de Serviços Gerais", "General Services Assistant")}
              <br />
              {t("Julho de 2024 até o presente", "July 2024 to present")}
            </p>
          </div>
          <div>
            <p>
              {t(
                "Trabalho no recebimento de amostras de solo. Cada cliente enviava os dados das amostras de um jeito diferente, e a equipe precisava reorganizar tudo antes do cadastro.",
                "I help register soil samples at the university lab. Each client sent sample data in a different format, and the team had to reorganize everything before registration.",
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
                "Curso Ciência da Computação na Universidade de Santa Cruz do Sul. Meu TCC foi aprovado e minha formatura está prevista para fevereiro de 2027.",
                "I study Computer Science at Universidade de Santa Cruz do Sul. I passed my capstone project and expect to graduate in February 2027.",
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
                "Busco uma oportunidade como desenvolvedor júnior, com foco em Python, APIs e automação de processos.",
                "I’m looking for a junior developer role focused on Python, APIs and process automation.",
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
              "Simulação local · Dados fictícios",
              "Local simulation · Sample data",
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
                name="quantity"
                type="range"
                min="1"
                max="10"
                value={qty}
                onChange={(e) => setQty(+e.target.value)}
              />
            </label>
            <output aria-live="polite">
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
                name="sampleResult"
                value={value}
                onChange={(e) => setValue(e.target.value)}
              >
                <option value="5,9">{en ? "5.9" : "5,9"}</option>
                <option value="6">{en ? "6.0" : "6,0"}</option>
                <option value="">{t("Ausente", "Missing")}</option>
              </select>
            </label>
            <output aria-live="polite">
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
  );
}
createRoot(document.getElementById("root")!).render(<App />);
