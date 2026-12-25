window.PORTFOLIO_DATA = {
  profile: {
    nodeCode: "00_INGEST",
    nodeLabel: "Pipeline Entry",
    name: "Sanjay P",
    role: "Agentic AI / Software Developer",
    stackSummary: ".NET, Python",
    photo: {
      src: "./profile.jpg",
      alt: "Portrait of Sanjay P"
    },
    ctas: [
      { label: "View Work", href: "#projects", variant: "primary" },
      { label: "Download Resume", href: "./resume.pdf", variant: "secondary", download: true }
    ],
    heroFlow: {
      traceLabel: "AGENT_GRAPH // QUERY_TRACE",
      nodes: [
        { id: "documents", label: "Documents" },
        { id: "embeddings", label: "Embeddings" },
        { id: "pgvector", label: "pgvector" },
        { id: "agent", label: "Agent" },
        { id: "answer", label: "Answer" }
      ]
    }
  },

  navigation: [
    { id: "about", label: "About", code: "01" },
    { id: "experience", label: "Experience", code: "02" },
    { id: "projects", label: "Projects", code: "03" },
    { id: "skills", label: "Skills", code: "04" },
    { id: "education", label: "Education", code: "05" },
    { id: "contact", label: "Contact", code: "06" }
  ],

  about: {
    nodeCode: "01_CONTEXT",
    title: "About",
    headline: "{{totalExperience}} in backend engineering and Generative / Agentic AI.",
    summary:
      "Software developer working across .NET and Python to build backend services, retrieval pipelines, and LLM-driven agent workflows.",
    facts: [
      { label: "Total Experience", value: "{{totalExperience}}" },
      { label: "Core Stack", value: ".NET, Python, Go, SQL" },
      { label: "Focus", value: "Backend Engineering & Agentic AI" }
    ]
  },

  queryPresets: {
    title: "Pre-indexed questions",
    subtitle: "Click a question to filter highlights, or use Show All to view everything.",
    items: [
      {
        id: "rag-llm",
        question: "What RAG & LLM workflows has he built?",
        keywords: ["rag", "pgvector", "langchain", "langgraph", "mcp", "pii", "llm"]
      },
      {
        id: "dotnet-go",
        question: "Show .NET, Go & enterprise backend work",
        keywords: ["asp.net", ".net 10", "quickbooks", "windows service", "go", "snappy", "xenox"]
      },
      {
        id: "search-apis",
        question: "Search indexing & API engineering?",
        keywords: ["fastapi", "elasticsearch", "logstash", "4m+", "5 seconds", "spell checker"]
      },
      {
        id: "ml-vision",
        question: "What ML & computer vision projects?",
        keywords: ["lstm", "cnn", "pytorch", "opencv", "botnet", "traffic sign"]
      }
    ]
  },

  experience: {
    nodeCode: "02_EXECUTION",
    title: "Experience",
    items: [
      {
        company: "Lumina Datamatics",
        role: "Software Developer - Trainee",
        start: "2026-05",
        end: null,
        stack: [
          "Python",
          "pgvector",
          "LangChain",
          "LangGraph",
          "MCP",
          "FastAPI",
          "Elasticsearch",
          "Logstash"
        ],
        highlights: [
          "Built a RAG pipeline backed by pgvector.",
          "Developed LLM workflows using LangChain, LangGraph, and MCP.",
          "Built a PII de-identification tool.",
          "Created a FastAPI spell checker service.",
          "Worked with Elasticsearch and Logstash across 4M+ records."
        ]
      },
      {
        company: "Sardonyx Technologies",
        role: "Software Developer",
        start: "2025-05",
        end: "2026-05",
        stack: [
          "ASP.NET Core",
          ".NET 10",
          "React",
          "Linux",
          "QuickBooks SDK",
          "Windows Service",
          "Go",
          "Docker"
        ],
        highlights: [
          "Snappy Alarm Control Panel: built with ASP.NET Core (.NET 10) and React on Linux, delivering alerts within 5 seconds.",
          "Xenox Books UAE e-invoicing: built with .NET 10, QuickBooks SDK, Windows Service, Go, and Docker."
        ]
      }
    ]
  },

  projects: {
    nodeCode: "03_ARTIFACTS",
    title: "Projects",
    items: [
      {
        title: "Botnet Attack Detection",
        tags: ["LSTM", "CNN"],
        problem: "Identifying botnet traffic anomalies in a network.",
        approach: "Built an intrusion detection tool using LSTM and CNN models.",
        result: "95% accuracy, 92% recall."
      },
      {
        title: "Traffic Sign Detection",
        tags: ["PyTorch", "OpenCV"],
        problem: "Classifying traffic signs under variable lighting and weather.",
        approach: "Built a detection pipeline with PyTorch and OpenCV.",
        result: "A real-time traffic sign detection pipeline."
      }
    ]
  },

  skills: {
    nodeCode: "04_TOOLKIT",
    title: "Skills",
    groups: [
      {
        name: "Agentic & AI",
        items: ["LangChain", "LangGraph", "RAG", "MCP"]
      },
      {
        name: "Languages",
        items: ["Python", "C#", "Go", "SQL"]
      },
      {
        name: "Backend & Services",
        items: ["FastAPI", "ASP.NET Core", "REST APIs", "Windows Services"]
      },
      {
        name: "Data & Search",
        items: ["PostgreSQL", "pgvector", "Elasticsearch"]
      },
      {
        name: "Infrastructure",
        items: ["Docker", "Linux"]
      }
    ]
  },

  education: {
    nodeCode: "05_TRAINING",
    title: "Education",
    items: [
      {
        degree: "B.E. CSE",
        institution: "IFET College of Engineering",
        period: "2020-2024",
        scoreLabel: "CGPA",
        scoreValue: "7.8"
      }
    ]
  },

  contact: {
    nodeCode: "06_OUTPUT",
    title: "Contact",
    headline: "Open to conversations around backend engineering and agentic AI systems.",
    links: [
      {
        label: "Email",
        display: "sanjaypalanisamy862@gmail.com",
        href: "mailto:sanjaypalanisamy862@gmail.com",
        external: false
      },
      {
        label: "LinkedIn",
        display: "linkedin.com/in/sanjay-p-3aa736281",
        href: "https://www.linkedin.com/in/sanjay-p-3aa736281/",
        external: true
      },
      {
        label: "GitHub",
        display: "github.com/sanjay862",
        href: "https://github.com/sanjay862",
        external: true
      },
      {
        label: "LeetCode",
        display: "leetcode.com/u/SANJAY_offi",
        href: "https://leetcode.com/u/SANJAY_offi/",
        external: true
      }
    ]
  },

  footer: {
    note: "Back to top"
  }
};
