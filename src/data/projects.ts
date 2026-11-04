export type Project = {
  id: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  tags: string[];
  repository: string;
  status?: string;
  visual: "tender" | "rag" | "agent" | "detector";
  preview?: string;
  demo?: string;
  metrics?: { label: string; value: string }[];
};
export const projects: Project[] = [
  {
    id: "01",
    title: "TenderProof AI",
    category: "Applied AI",
    summary: "From tender complexity to evidence-backed clarity.",
    description:
      "An AI-powered tender intelligence and eligibility verification project focused on Egyptian tender documents, company documentation, requirement analysis, and evidence-backed eligibility assessment.",
    tags: ["Document Intelligence", "Eligibility Analysis", "Applied AI"],
    repository: "https://github.com/Mohamed934789/TenderProof-Core",
    status: "In development",
    visual: "tender",
  },
  {
    id: "02",
    title: "RAG Document Q&A",
    category: "Generative AI",
    summary: "Your documents. Connected to answers.",
    description:
      "A document question-answering application built using Retrieval-Augmented Generation, semantic retrieval, embeddings, ChromaDB, OpenAI embeddings, Python, and FastAPI.",
    tags: ["Python", "FastAPI", "ChromaDB", "OpenAI Embeddings", "RAG"],
    repository: "https://github.com/Mohamed934789/rag-doc-qa",
    visual: "rag",
  },
  {
    id: "03",
    title: "Signal — AI Agent",
    category: "AI Agents",
    summary: "Exploring the connection between reasoning and action.",
    description:
      "An AI agent project exploring LLM-powered workflows, task execution, tool integration, and workflow orchestration.",
    tags: ["LLMs", "AI Agents", "Tool Integration", "Orchestration"],
    repository: "https://github.com/Mohamed934789/signal-ai-agent",
    visual: "agent",
  },
  {
    id: "04",
    title: "Fake Job Detector",
    category: "Machine Learning",
    summary: "Finding the signals behind fraudulent job postings.",
    description:
      "A Machine Learning and NLP application for detecting fraudulent job postings using the EMSCAD dataset.",
    tags: ["Machine Learning", "NLP", "EMSCAD"],
    repository: "https://github.com/Mohamed934789/fake-job-detector",
    visual: "detector",
    metrics: [
      { label: "Accuracy", value: "98.7%" },
      { label: "Precision", value: "95.0%" },
      { label: "Recall", value: "76.9%" },
      { label: "F1-score", value: "85.0%" },
      { label: "ROC-AUC", value: "0.983" },
    ],
  },
];
