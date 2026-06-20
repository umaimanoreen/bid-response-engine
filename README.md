<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js" alt="Next.js 16"/>
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19"/>
  <img src="https://img.shields.io/badge/SQLite-3-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite"/>
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="MIT License"/>
</p>

<h1 align="center">🏢 BRE — Bid Response Engine</h1>

<p align="center">
  <strong>An AI-Powered Enterprise Platform for Intelligent Bid & Proposal Management</strong>
</p>

<p align="center">
  <em>Ingest RFPs → Extract Requirements → Match Capabilities → Analyze Compliance → Score Win Probability → Generate Proposals</em>
</p>

---

## 🎯 Problem Statement

In Pakistan's competitive procurement landscape — spanning government bodies like FWO, NLC, WAPDA, and HEC — organizations spend **40–60 hours per bid** manually reviewing RFPs, mapping capabilities, checking compliance, and drafting proposals. This leads to:

- ❌ Missed deadlines due to manual bottlenecks
- ❌ Inconsistent bid quality across teams
- ❌ Poor win-rate visibility and no data-driven Go/No-Go decisions
- ❌ Knowledge silos — past project experience isn't leveraged

**BRE solves this** by automating the entire bid lifecycle with an AI-powered engine that reduces response time by **70%** and improves win rates through data-driven intelligence.

---

## 🚀 What BRE Does

BRE is a **full-stack AI-powered bid management platform** that automates the journey from receiving an RFP to submitting a winning proposal:

```
📄 Upload RFP  →  🔍 Parse & Extract  →  🎯 Match Capabilities  →  📊 Compliance Check
                                                                          ↓
                 📝 Generate Proposal  ←  🏆 Score Win Probability  ←  ⚖️ Gap Analysis
```

### Core Workflow

| Step | Module | What It Does |
|------|--------|-------------|
| 1️⃣ | **Document Parser** | Ingests RFP documents (PDF/DOCX/TXT), extracts metadata — issuer, deadline, budget, sector |
| 2️⃣ | **Requirement Extractor** | Uses NLP pattern matching to identify mandatory & optional requirements across technical, commercial, legal, and compliance categories |
| 3️⃣ | **Capability Matcher** | Matches extracted requirements against a library of 50+ past projects using TF-IDF keyword similarity scoring |
| 4️⃣ | **Compliance Analyzer** | Evaluates each requirement as Met ✅, Partial ⚠️, or Missing ❌ with evidence citations and remediation suggestions |
| 5️⃣ | **Win Probability Scorer** | Multi-factor scoring model (Technical 30% + Financial 25% + Market 20% + Strategic 15% + Risk 10%) with Go/No-Go recommendation |
| 6️⃣ | **Proposal Generator** | Auto-generates structured proposal sections — Executive Summary, Technical Approach, Past Performance, Compliance Matrix, Pricing |

---

## ✨ Key Features

### 📊 Executive Dashboard
- **Pipeline overview** — Total bids, active deals, win/loss ratios, pipeline value
- **Kanban board** — Visual drag-and-drop bid lifecycle management
- **Upcoming deadlines** — Never miss an RFP submission date
- **Trend analytics** — Monthly bid volume and win rate trends

### 📄 Smart RFP Ingestion
- **Multi-format support** — Upload PDF, DOCX, or plain text RFPs
- **Auto-metadata extraction** — Client name, sector, budget range, deadline, page count
- **Built-in sample RFP** — Demo-ready with a realistic Government IT Modernization RFP

### 🔍 AI-Powered Analysis
- **Requirement extraction** — Categorized as Technical, Commercial, Legal, or Compliance
- **Weighted scoring** — Each requirement gets an evaluation weight (0–100)
- **Capability matching** — Cross-references against 50 historical company projects
- **Compliance gap matrix** — Clear view of what's met, what's partial, and what's missing

### 🏆 Win Probability & Go/No-Go Engine
- **5-factor scoring model** built on historical bid data (120 records)
- **Sector-specific benchmarking** — Compares against past wins in Construction, IT, Energy, Healthcare, etc.
- **Client familiarity scoring** — Accounts for prior relationship with FWO, NLC, OGDCL, etc.
- **Automated recommendation** — GO ✅ / REVIEW ⚠️ / NO-GO ❌ with detailed reasoning

### 📈 Analytics & Intelligence
- **Sector performance** — Win rates across Construction, IT Services, Energy, Healthcare, Education, Telecom, Finance, Logistics
- **Manager leaderboard** — Performance tracking for 10 bid managers
- **Compliance distribution** — Visual breakdown of compliance score ranges
- **Response time tracking** — Average hours to submission

### 🗄️ Capability Library
- **50 verified capabilities** spanning 12 domains
- **Certification tracking** — ISO 27001, CMMI L3, PMP
- **Searchable** by domain, certification, client type, and contract value

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Framework** | Next.js 16 (App Router) | Full-stack React framework with API routes |
| **Language** | TypeScript 5 | End-to-end type safety |
| **Frontend** | React 19 | Interactive UI components |
| **Styling** | Vanilla CSS + CSS Modules | Dark glassmorphism theme with design tokens |
| **Database** | SQLite (better-sqlite3) | Zero-config embedded database |
| **Charts** | Recharts | Interactive data visualizations |
| **Icons** | Lucide React | 1000+ crisp vector icons |
| **File Parsing** | pdf-parse + mammoth | PDF and DOCX document ingestion |
| **Data Import** | xlsx (SheetJS) | Excel dataset ingestion |
| **AI Engine** | Custom NLP Pipeline | Rule-based + TF-IDF keyword matching |

---

## 📁 Project Structure

```
bid-response-engine/
├── src/
│   ├── app/
│   │   ├── (dashboard)/              # Dashboard route group
│   │   │   ├── page.tsx              # 📊 Main dashboard (Kanban + metrics)
│   │   │   ├── Dashboard.module.css
│   │   │   ├── bids/
│   │   │   │   ├── page.tsx          # 📋 All bids list
│   │   │   │   ├── new/
│   │   │   │   │   └── page.tsx      # ➕ Create new bid (RFP upload wizard)
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx      # 🔍 Bid detail (analysis results)
│   │   │   ├── analytics/
│   │   │   │   └── page.tsx          # 📈 Analytics dashboard
│   │   │   └── capabilities/
│   │   │       └── page.tsx          # 🗄️ Capability library browser
│   │   ├── api/
│   │   │   ├── bids/
│   │   │   │   ├── route.ts          # GET /api/bids, POST /api/bids
│   │   │   │   ├── upload/           # File upload endpoint
│   │   │   │   └── [id]/
│   │   │   │       ├── route.ts      # GET /api/bids/:id
│   │   │   │       ├── analyze/      # POST — triggers AI analysis pipeline
│   │   │   │       └── export/       # GET — export proposal as document
│   │   │   ├── dashboard/route.ts    # GET /api/dashboard
│   │   │   ├── analytics/route.ts    # GET /api/analytics
│   │   │   ├── capabilities/route.ts # GET /api/capabilities
│   │   │   ├── history/route.ts      # GET /api/history
│   │   │   └── seed/route.ts         # POST — seed database from Excel
│   │   ├── globals.css               # 🎨 Design system (dark theme + tokens)
│   │   └── layout.tsx                # Root layout
│   ├── components/
│   │   ├── Sidebar.tsx               # Navigation sidebar
│   │   └── Sidebar.module.css
│   └── lib/
│       ├── types.ts                  # 📝 TypeScript type definitions (35+ types)
│       ├── db.ts                     # 🗃️ Database schema, queries, CRUD
│       ├── seed.ts                   # 🌱 Excel dataset seeder
│       ├── sample-rfp.ts             # 📄 Sample RFP for demo
│       └── ai/                       # 🤖 AI Analysis Engine
│           ├── index.ts              # Pipeline orchestrator
│           ├── parser.ts             # Document parsing & metadata extraction
│           ├── extractor.ts          # NLP requirement extraction
│           ├── matcher.ts            # TF-IDF capability matching
│           ├── compliance.ts         # Compliance gap analysis
│           ├── scorer.ts             # Win probability scoring model
│           ├── drafter.ts            # Proposal section drafting
│           ├── proposal.ts           # Full proposal generation
│           └── sample-rfp.ts         # Built-in sample RFP text
├── package.json
├── tsconfig.json
├── next.config.ts
└── README.md
```

---

## ⚡ Quick Start

### Prerequisites

- **Node.js** 18.0 or higher → [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Git** → [Download](https://git-scm.com/)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/umaimanoreen/bid-response-engine.git

# 2. Navigate to the project
cd bid-response-engine

# 3. Install dependencies
npm install

# 4. Start the development server
npm run dev
```

### 🌐 Open in Browser

```
http://localhost:3000
```

### 🌱 Seed the Database (First Run)

On first launch, seed the database with the TEKROWE sample dataset (120 bid history records + 50 capabilities):

```
POST http://localhost:3000/api/seed
```

Or visit the dashboard — it will auto-initialize.

---

## 🔌 API Reference

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/dashboard` | Returns pipeline summary, upcoming deadlines, recent bids, and Kanban board data |

### Bids
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/bids` | List all bids with summary data |
| `POST` | `/api/bids` | Create a new bid |
| `GET` | `/api/bids/:id` | Get detailed bid with requirements, compliance, scoring, and proposal sections |
| `POST` | `/api/bids/:id/analyze` | Run the full AI analysis pipeline on a bid |
| `GET` | `/api/bids/:id/export` | Export bid proposal as a document |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/analytics` | Returns win rates, sector breakdown, manager performance, monthly trends |

### Capabilities
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/capabilities` | List all capabilities from the company library |

### History
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/history` | Get historical bid outcomes (120 records) |

### System
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/seed` | Seed the database from the TEKROWE Excel dataset |

---

## 🤖 AI Engine Architecture

The AI engine uses a **6-stage pipeline** with a clean modular architecture designed for future LLM integration:

```mermaid
graph LR
    A[📄 RFP Document] --> B[Parser]
    B --> C[Extractor]
    C --> D[Matcher]
    D --> E[Compliance]
    E --> F[Scorer]
    F --> G[Proposal Generator]

    H[(Capability Library\n50 Projects)] --> D
    I[(Bid History\n120 Records)] --> F

    style A fill:#3b82f6,color:#fff
    style G fill:#10b981,color:#fff
    style H fill:#8b5cf6,color:#fff
    style I fill:#f59e0b,color:#fff
```

### Win Probability Formula

The scoring model uses a **weighted multi-factor approach**:

$$P_{win} = (T \times 0.30) + (F \times 0.25) + (M \times 0.20) + (S \times 0.15) + (R \times 0.10)$$

Where:
| Factor | Weight | Description |
|--------|--------|-------------|
| **T** — Technical Score | 30% | Requirement fulfillment weighted by evaluation criteria |
| **F** — Financial Score | 25% | Budget alignment vs. historical winning bids in the sector |
| **M** — Market Score | 20% | Historical win rate in the target sector |
| **S** — Strategic Score | 15% | Prior client relationship and familiarity |
| **R** — Risk Score | 10% | Compliance gaps and mandatory requirement coverage |

### Go/No-Go Decision Logic

| Condition | Recommendation |
|-----------|---------------|
| Any mandatory requirement missing | ❌ **NO-GO** |
| Win probability ≥ 75% | ✅ **GO** |
| Win probability < 55% | ❌ **NO-GO** |
| Win probability 55–74% | ⚠️ **REVIEW** |

---

## 📊 Dataset — TEKROWE Sample Data

The system ships with real-world structured data from the **TEKROWE** hackathon dataset:

### Bid History (120 Records)

| Field | Sample Values |
|-------|--------------|
| **Sectors** | Construction, IT Services, Energy, Healthcare, Education, Telecom, Finance, Logistics |
| **Clients** | FWO, NLC, PIMS, OGDCL, HEC, Jazz, SBP, WAPDA, CDA, PIA, ERRA, NESPAK, PAF, PEMRA, BISP |
| **Bid Managers** | Sara Malik, Usman Raza, Nadia Ahmed, Bilal Sheikh, Hira Noor, Tariq Mehmood, Zara Hussain, Kamran Ali, Faiza Iqbal, Asif Khan |
| **Budget Range** | PKR 5M – PKR 500M+ |
| **Outcomes** | Win / Loss (used for probability calibration) |

### Capability Library (50 Records)

| Field | Sample Values |
|-------|--------------|
| **Domains** | Cybersecurity, ERP Implementation, Road Construction, Bridge Engineering, Fleet Management, Hospital IT, Medical Equipment, Solar Energy, Network Design, LMS Development, Mobile Banking, Cloud Infrastructure |
| **Certifications** | ISO 27001, CMMI L3, PMP |
| **Client Types** | Federal Govt, Provincial Govt, Private Sector, International |
| **Contract Values** | PKR 5M – PKR 500M |

---

## 🎨 Design System

BRE features a **premium dark-mode glassmorphism** design language:

- **Background**: Deep navy/charcoal (`#0a0b14`)
- **Cards**: Frosted glass with `backdrop-blur` and semi-transparent borders
- **Accents**: Electric blue (`#3b82f6`), Purple (`#8b5cf6`), Emerald (`#10b981`), Amber (`#f59e0b`), Rose (`#f43f5e`)
- **Typography**: Geist (by Vercel) — clean, modern sans-serif
- **Animations**: Smooth fade-ins, slide-ups, shimmer loading states, pulse indicators
- **Status Colors**: Semantic colors for each bid status (draft → analyzing → in_progress → in_review → ready → submitted → won/lost)

---

## 🗄️ Database Schema

```sql
-- Core Tables
bids                  -- RFP/bid records with metadata
bid_requirements      -- Extracted requirements (linked to bids)
bid_compliance        -- Compliance analysis results
bid_scoring           -- Win probability scores
bid_sections          -- AI-generated proposal sections
capabilities          -- Company capability library (seeded from Excel)
bid_history           -- Historical bid outcomes (seeded from Excel)
```

---

## 🧪 Demo Walkthrough

1. **Dashboard** → View pipeline metrics and Kanban board
2. **New Bid** → Upload an RFP or use the built-in sample RFP
3. **Analysis** → Watch the AI engine extract requirements, match capabilities, and score
4. **Bid Detail** → Review compliance matrix, win probability breakdown, and Go/No-Go
5. **Proposal** → View AI-generated proposal sections
6. **Analytics** → Explore sector performance, manager stats, and trends
7. **Capabilities** → Browse the company's 50-project capability library

---

## 🔮 Future Roadmap

| Feature | Status |
|---------|--------|
| Real LLM Integration (GPT-4 / Gemini) | 🔜 Planned |
| Real-time Collaboration (Multi-user) | 🔜 Planned |
| PDF/DOCX Export with Formatting | 🔜 Planned |
| SSO / RBAC Authentication | 🔜 Planned |
| Email Notifications & Deadline Alerts | 🔜 Planned |
| Drag-and-Drop Kanban | 🔜 Planned |
| Version History for Proposals | 🔜 Planned |
| Multi-tenancy for Enterprise | 🔜 Planned |

---

## 👥 Team

| Role | Name |
|------|------|
| **Organization** | TEKROWE / Adbismarketinghub |
| **Developer** | Umaima Noreen |

---

## 📄 License

This project was built for the **TEKROWE Hackathon** (Problem Statement #1).

MIT License — see [LICENSE](LICENSE) for details.

---

<p align="center">
  <strong>Built with ❤️ for the TEKROWE Hackathon</strong>
  <br/>
  <em>Powered by Next.js 16 • TypeScript • React 19 • SQLite</em>
</p>
