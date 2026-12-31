export type DemoId = "tenders" | "rag" | "agent" | "detector";
export type Shot = { src: string; alt: string; width: number; height: number; caption: string };
export type Project = {
  id: string;
  title: string;
  category: string;
  summary: string;
  points: string[];
  tags: string[];
  repository: string;
  context?: string;
  demo: DemoId;
  shot?: Shot;
  film?: Shot;
  live?: string;
  metrics?: { label: string; value: string }[];
};

export const projects: Project[] = [
  {
    id: "01",
    title: "Munaqasa AI",
    category: "Multi-agent platform for public tenders",
    summary:
      "Finds open Egyptian tenders that fit a company, reads the booklet condition by condition, and drafts a technical offer that only claims what the documents prove.",
    points: [
      "Four agents search, analyse, write and review. They read and suggest; code decides every status.",
      "Every condition keeps its exact wording and page. Anything unproven becomes a “to confirm” gap, never an invented fact.",
    ],
    tags: ["Python", "FastAPI", "OpenAI API", "Multi-agent", "SQLite", "Arabic + English"],
    repository: "https://github.com/Mohamed934789/munaqasa-ai",
    live: "https://munaqasa-ai-pink.vercel.app",
    context: "Designed and built end to end",
    demo: "tenders",
    film: {
      src: "/projects/munaqasa-film.mp4",
      alt: "/projects/munaqasa-film.webp",
      width: 1280,
      height: 720,
      caption: "Munaqasa AI, the 50-second film.",
    },
    metrics: [
      { label: "conditions read from one booklet", value: "182" },
      { label: "cited to the exact page", value: "99.5%" },
    ],
  },
  {
    id: "02",
    title: "RAG Document Q&A",
    category: "Retrieval-augmented generation",
    summary:
      "Give it a PDF, ask a question, get an answer grounded in the document. If the answer isn’t there, it says so.",
    points: [
      "Modular pipeline for cleaning, chunking, embedding and semantic retrieval over ChromaDB.",
      "Indexing and question-answering endpoints in FastAPI, packaged with Docker.",
    ],
    tags: ["Python", "LangChain", "ChromaDB", "OpenAI API", "FastAPI", "Docker"],
    repository: "https://github.com/Mohamed934789/rag-doc-qa",
    demo: "rag",
  },
  {
    id: "03",
    title: "Signal",
    category: "Streaming AI agent",
    summary:
      "An agent that thinks out loud. You see which tool it picks, what it found, and only then the answer.",
    points: [
      "Hand-built tool-calling loop with a bounded iteration count, no AgentExecutor shortcut.",
      "Tools run in parallel with asyncio while tokens stream to the browser over Server-Sent Events.",
    ],
    tags: ["Python", "LangChain", "FastAPI", "asyncio", "SSE", "Next.js"],
    repository: "https://github.com/Mohamed934789/signal-ai-agent",
    demo: "agent",
    shot: {
      src: "/projects/signal.webp",
      alt: "Signal home screen asking: What do you want to know?",
      width: 1500,
      height: 708,
      caption: "Signal, running in the browser.",
    },
  },
  {
    id: "04",
    title: "Fake Job Detector",
    category: "NLP classification",
    summary:
      "Scores a job posting for fraud with four models and a fifth that learns when to trust each of them.",
    points: [
      "Trained and tested on 17,880 EMSCAD postings, only 866 of them fraudulent.",
      "Stacking ensemble chosen after comparing five approaches, including DistilBERT embeddings.",
    ],
    tags: ["Python", "scikit-learn", "XGBoost", "TF-IDF", "Streamlit"],
    repository: "https://github.com/Mohamed934789/fake-job-detector",
    demo: "detector",
    metrics: [
      { label: "F1", value: "85.0%" },
      { label: "Precision", value: "95.0%" },
      { label: "Recall", value: "76.9%" },
    ],
  },
];

export const moreProjects = [
  {
    title: "Banking ETL Pipeline",
    line: "Transactions through HDFS and PySpark into a Snowflake star schema, scheduled by Airflow.",
    href: "https://github.com/Mohamed934789/-Banking-Transactions-ETL-Pipeline",
    action: "Repository",
  },
  {
    title: "AI Multi-Model Assistant",
    line: "Text, summaries, sentiment and image captions behind one router, using OpenAI and Hugging Face.",
    href: "https://github.com/Mohamed934789/AI-Multi-Model-Assistant",
    action: "Repository",
  },
];
