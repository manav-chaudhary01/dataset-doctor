import { useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  BarChart3,
  Check,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  Database,
  FileBarChart,
  FileCheck2,
  FileSpreadsheet,
  FlaskConical,
  Gauge,
  HeartPulse,
  Image as ImageIcon,
  LayoutDashboard,
  Menu,
  Microscope,
  RefreshCw,
  ScanSearch,
  Settings,
  ShieldCheck,
  Sparkles,
  Table2,
  Target,
  X,
  XCircle,
} from "lucide-react";
import { analyzeImageDataset } from "./services/imageApi";
import { analyzeTabularDataset } from "./services/tabularApi";
import type { DatasetType, TabularResult } from "./types";

type View = "dashboard" | "dataset" | "diagnosis" | "patterns" | "prescription" | "reports";

const navItems: Array<{ id: View; label: string; icon: typeof LayoutDashboard }> = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "dataset", label: "Dataset", icon: Database },
  { id: "diagnosis", label: "Diagnosis", icon: Microscope },
  { id: "patterns", label: "Pattern Discovery", icon: Activity },
  { id: "prescription", label: "AI Prescription", icon: ClipboardList },
  { id: "reports", label: "Reports", icon: FileBarChart },
];

const tabularExtensions = ".csv,.xlsx,.xls";
const imageExtensions = ".jpg,.jpeg,.png,.bmp,.webp,.tiff,.tif";

function formatNumber(value: number | undefined) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value ?? 0);
}

function scoreTone(score: number) {
  if (score >= 90) return "excellent";
  if (score >= 75) return "good";
  if (score >= 50) return "attention";
  return "critical";
}

function scoreLabel(score: number) {
  if (score >= 90) return "Excellent";
  if (score >= 75) return "Healthy with minor issues";
  if (score >= 50) return "Needs attention";
  return "Critical";
}

function severityTone(severity: string) {
  if (["high", "critical"].includes(severity.toLowerCase())) return "danger";
  if (["medium", "warning"].includes(severity.toLowerCase())) return "warning";
  return "info";
}

function App() {
  const [view, setView] = useState<View>("dashboard");
  const [datasetType, setDatasetType] = useState<DatasetType>("tabular");
  const [result, setResult] = useState<TabularResult | null>(null);
  const [fileName, setFileName] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [scanStage, setScanStage] = useState(0);
  const [error, setError] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [clusterCount, setClusterCount] = useState(3);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasDataset = Boolean(result);

  const scanMessages =
    datasetType === "image"
      ? [
          "Scanning image files...",
          "Checking image integrity...",
          "Analyzing visual quality...",
          "Detecting duplicates...",
          "Preparing diagnosis...",
        ]
      : [
          "Reading dataset...",
          "Profiling columns...",
          "Checking missing values...",
          "Detecting outliers...",
          "Preparing diagnosis...",
        ];

  const selectView = (nextView: View) => {
    setView(nextView);
    setMobileNavOpen(false);
  };

  const startUpload = () => fileInputRef.current?.click();

  const handleFile = async (file?: File) => {
    if (!file) return;
    setFileName(file.name);
    setError("");
    setIsScanning(true);
    setScanStage(0);

    const stageTimer = window.setInterval(() => {
      setScanStage((current) => Math.min(current + 1, scanMessages.length - 1));
    }, 800);

    try {
      if (datasetType === "image") {
        await analyzeImageDataset(file);
      } else {
        const nextResult = await analyzeTabularDataset(file);
        setResult(nextResult);
        setView("dataset");
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Dataset Doctor could not complete the checkup.");
    } finally {
      window.clearInterval(stageTimer);
      setIsScanning(false);
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    void handleFile(event.target.files?.[0]);
    event.target.value = "";
  };

  const renderView = () => {
    if (isScanning) {
      return <ScanningState messages={scanMessages} activeStage={scanStage} fileName={fileName} />;
    }

    if (view === "dashboard" || !hasDataset) {
      return (
        <Dashboard
          datasetType={datasetType}
          onTypeChange={setDatasetType}
          onUpload={startUpload}
          error={error}
        />
      );
    }

    if (!result) return null;

    switch (view) {
      case "dataset":
        return <DatasetOverview result={result} fileName={fileName} onRecheck={startUpload} />;
      case "diagnosis":
        return <Diagnosis result={result} />;
      case "patterns":
        return <Patterns clusterCount={clusterCount} onClusterCountChange={setClusterCount} />;
      case "prescription":
        return <Prescription result={result} fileName={fileName} />;
      case "reports":
        return <Reports />;
      default:
        return null;
    }
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}>
        <div className="brand-lockup">
          <div className="brand-mark">
            <HeartPulse size={22} strokeWidth={2.4} />
          </div>
          <div>
            <div className="brand-name">Dataset Doctor</div>
            <div className="brand-tagline">Diagnose. Clean. Discover.</div>
          </div>
          <button className="mobile-close" onClick={() => setMobileNavOpen(false)} aria-label="Close navigation">
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-section-label">Workspace</div>
        <nav className="main-nav">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              className={`nav-item ${view === id ? "active" : ""} ${!hasDataset && id !== "dashboard" ? "nav-muted" : ""}`}
              key={id}
              onClick={() => selectView(id)}
            >
              <Icon size={18} />
              <span>{label}</span>
              {view === id && <span className="nav-indicator" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-health">
            <div className="sidebar-health-icon"><ShieldCheck size={18} /></div>
            <div>
              <strong>{hasDataset ? "Checkup active" : "Ready for checkup"}</strong>
              <span>{hasDataset ? "Analysis complete" : "Your workspace is clear"}</span>
            </div>
          </div>
          <button className="nav-item">
            <Settings size={18} />
            <span>Settings</span>
          </button>
          <div className="version">AI DATASET DOCTOR <span>v1.0</span></div>
        </div>
      </aside>

      {mobileNavOpen && <button className="nav-backdrop" onClick={() => setMobileNavOpen(false)} aria-label="Close navigation" />}

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileNavOpen(true)} aria-label="Open navigation">
            <Menu size={22} />
          </button>
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-separator">/</span>
            <strong>{navItems.find((item) => item.id === view)?.label ?? "Dashboard"}</strong>
          </div>
          <div className="topbar-actions">
            <button className="icon-button" aria-label="Help"><CircleHelp size={19} /></button>
            <div className="avatar">DD</div>
          </div>
        </header>

        <div className="page-container">
          {view !== "dashboard" && hasDataset && !isScanning && (
            <div className="page-heading">
              <div>
                <div className="eyebrow"><span className="eyebrow-dot" /> {datasetType === "tabular" ? "Tabular dataset" : "Image dataset"}</div>
                <h1>{navItems.find((item) => item.id === view)?.label ?? "Dataset"}</h1>
              </div>
              <button className="secondary-button" onClick={startUpload}>
                <RefreshCw size={16} /> Run another checkup
              </button>
            </div>
          )}
          {renderView()}
        </div>
      </main>

      <input
        ref={fileInputRef}
        className="visually-hidden"
        type="file"
        accept={datasetType === "tabular" ? tabularExtensions : imageExtensions}
        onChange={handleInputChange}
      />
    </div>
  );
}

function Dashboard({
  datasetType,
  onTypeChange,
  onUpload,
  error,
}: {
  datasetType: DatasetType;
  onTypeChange: (type: DatasetType) => void;
  onUpload: () => void;
  error: string;
}) {
  return (
    <div className="dashboard">
      <section className="welcome-row">
        <div>
          <div className="eyebrow"><span className="eyebrow-dot" /> Dataset health workspace</div>
          <h1>Good afternoon</h1>
          <p className="welcome-copy">Let&apos;s check the health of your dataset.</p>
        </div>
        <div className="date-chip"><Activity size={15} /> Live analysis engine</div>
      </section>

      <section className="hero-card">
        <div className="hero-copy">
          <div className="hero-icon"><ScanSearch size={24} /></div>
          <div className="eyebrow hero-eyebrow">New checkup</div>
          <h2>Start a Dataset Checkup</h2>
          <p>Upload your dataset and let Dataset Doctor examine its health before model training.</p>
          <div className="hero-actions">
            <button className="primary-button" onClick={onUpload}>
              Upload dataset <ArrowRight size={17} />
            </button>
            <span className="supported-note"><ShieldCheck size={15} /> Your files stay in your workspace</span>
          </div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="scan-orbit orbit-one" />
          <div className="scan-orbit orbit-two" />
          <div className="hero-pulse"><HeartPulse size={50} strokeWidth={1.3} /></div>
          <div className="hero-data-pill pill-top"><Activity size={13} /> Quality scan</div>
          <div className="hero-data-pill pill-bottom"><Check size={13} /> Ready to diagnose</div>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <div className="eyebrow">Step 01 / Examine</div>
            <h2>What are you checking today?</h2>
          </div>
          <span className="section-helper">Choose one dataset pipeline</span>
        </div>

        <div className="dataset-types">
          <DatasetTypeCard
            type="tabular"
            selected={datasetType === "tabular"}
            onClick={() => onTypeChange("tabular")}
            icon={<Table2 size={24} />}
            label="Tabular dataset"
            description="Analyze data quality, statistics, outliers, correlations and ML readiness."
            formats="CSV · XLS · XLSX"
          />
          <DatasetTypeCard
            type="image"
            selected={datasetType === "image"}
            onClick={() => onTypeChange("image")}
            icon={<ImageIcon size={24} />}
            label="Image dataset"
            description="Analyze image quality, duplicates, visual patterns and anomalies."
            formats="JPG · PNG · WEBP · TIFF"
            badge="API coming soon"
          />
        </div>

        <div className="upload-strip">
          <div className="upload-strip-icon"><FileCheck2 size={20} /></div>
          <div>
            <strong>Upload {datasetType === "tabular" ? "a table" : "an image folder archive"}</strong>
            <span>{datasetType === "tabular" ? "One CSV or Excel file, up to the limits of your analysis engine." : "Image analysis endpoint is not available in the current backend yet."}</span>
          </div>
          <button className="secondary-button upload-button" onClick={onUpload}>
            Choose file <ArrowRight size={16} />
          </button>
        </div>
        {error && <InlineError message={error} />}
      </section>

      <section className="principles-row">
        <Principle icon={<Microscope size={18} />} title="Examine" text="Understand the shape and structure." />
        <Principle icon={<Gauge size={18} />} title="Diagnose" text="Surface issues with context." />
        <Principle icon={<FlaskConical size={18} />} title="Prescribe" text="Move forward with confidence." />
      </section>
    </div>
  );
}

function DatasetTypeCard({
  type,
  selected,
  onClick,
  icon,
  label,
  description,
  formats,
  badge,
}: {
  type: DatasetType;
  selected: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  description: string;
  formats: string;
  badge?: string;
}) {
  return (
    <button className={`dataset-type-card ${selected ? "selected" : ""}`} onClick={onClick}>
      <div className="type-card-top">
        <div className="type-icon">{icon}</div>
        {badge ? <span className="coming-badge">{badge}</span> : <span className="selected-check"><Check size={14} /></span>}
      </div>
      <div className="type-card-label">{label}</div>
      <p>{description}</p>
      <div className="type-format"><FileSpreadsheet size={14} /> {formats}</div>
      <span className="card-radio">{selected && <span />}</span>
      <span className="type-card-corner" />
    </button>
  );
}

function Principle({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="principle">
      <div className="principle-icon">{icon}</div>
      <div><strong>{title}</strong><span>{text}</span></div>
    </div>
  );
}

function ScanningState({ messages, activeStage, fileName }: { messages: string[]; activeStage: number; fileName: string }) {
  return (
    <div className="scanning-page">
      <div className="scanning-card">
        <div className="scanner-visual">
          <div className="scanner-ring ring-outer" />
          <div className="scanner-ring ring-inner" />
          <div className="scanner-core"><HeartPulse size={36} /></div>
          <div className="scanner-line" />
        </div>
        <div className="eyebrow"><span className="eyebrow-dot pulse-dot" /> Checkup in progress</div>
        <h1>Examining your dataset</h1>
        <p className="scanning-file">{fileName}</p>
        <div className="scan-progress"><span style={{ width: `${((activeStage + 1) / messages.length) * 100}%` }} /></div>
        <div className="scan-stages">
          {messages.map((message, index) => (
            <div className={`scan-stage ${index < activeStage ? "complete" : ""} ${index === activeStage ? "current" : ""}`} key={message}>
              <span className="stage-dot">{index < activeStage ? <Check size={11} /> : index === activeStage ? <span /> : null}</span>
              <span>{message}</span>
              {index === activeStage && <span className="stage-status">Working</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function HealthScore({ result, compact = false }: { result: TabularResult; compact?: boolean }) {
  const score = result.health_score;
  const tone = scoreTone(score);
  const circumference = 2 * Math.PI * 44;
  return (
    <div className={`health-card ${compact ? "compact" : ""}`}>
      <div className="health-heading">
        <div><div className="eyebrow">Dataset health</div><h3>Overall condition</h3></div>
        <ShieldCheck size={20} className="health-shield" />
      </div>
      <div className="health-score-row">
        <div className={`score-dial ${tone}`}>
          <svg viewBox="0 0 104 104">
            <circle className="dial-track" cx="52" cy="52" r="44" />
            <circle className="dial-value" cx="52" cy="52" r="44" strokeDasharray={circumference} strokeDashoffset={circumference - (circumference * score) / 100} />
          </svg>
          <div className="dial-label"><strong>{score}</strong><span>/ 100</span></div>
        </div>
        <div className="score-copy"><strong>{scoreLabel(score)}</strong><span>{result.health_breakdown.message}</span></div>
      </div>
      {!compact && <div className="health-breakdown">{Object.entries(result.health_breakdown.components).map(([name, component]) => (
        <div className="breakdown-line" key={name}><span>{name.replace("_", " ")}</span><div className="mini-bar"><span style={{ width: `${(component.score / component.maximum) * 100}%` }} /></div><strong>{component.score}/{component.maximum}</strong></div>
      ))}</div>}
    </div>
  );
}

function DatasetOverview({ result, fileName, onRecheck }: { result: TabularResult; fileName: string; onRecheck: () => void }) {
  const [activeColumn, setActiveColumn] = useState<string | null>(null);
  const previewUnavailable = !("preview" in result);
  return (
    <div className="results-page">
      <div className="result-summary-grid">
        <div className="dataset-identity">
          <div className="file-large-icon"><FileSpreadsheet size={25} /></div>
          <div><span className="eyebrow">Current dataset</span><h2>{fileName}</h2><span className="muted-copy">Tabular analysis completed successfully</span></div>
        </div>
        <HealthScore result={result} compact />
      </div>

      <div className="metric-grid">
        <MetricCard label="Rows" value={formatNumber(result.dataset.rows)} icon={<Table2 size={17} />} tone="blue" />
        <MetricCard label="Columns" value={formatNumber(result.dataset.columns)} icon={<Database size={17} />} tone="teal" />
        <MetricCard label="Missing values" value={formatNumber(result.quality.total_missing_values)} detail={`${result.quality.missing_ratio}% of cells`} icon={<AlertCircle size={17} />} tone={result.quality.total_missing_values ? "amber" : "green"} />
        <MetricCard label="Duplicate rows" value={formatNumber(result.quality.duplicate_rows)} detail={`${result.quality.duplicate_percentage}% of rows`} icon={<CopyIcon />} tone={result.quality.duplicate_rows ? "amber" : "green"} />
      </div>

      <div className="content-grid two-thirds">
        <section className="panel preview-panel">
          <div className="panel-header"><div><div className="eyebrow">Dataset anatomy</div><h2>Column profile</h2></div><span className="panel-count">{result.quality.data_types.length} features</span></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Column</th><th>Data type</th><th>Unique values</th><th>Missing</th></tr></thead>
              <tbody>
                {result.quality.data_types.map((column) => {
                  const missing = result.quality.missing_values.find((item) => item.column === column.column);
                  return <tr key={column.column} onClick={() => setActiveColumn(column.column)} className={activeColumn === column.column ? "row-selected" : ""}><td><strong>{column.column}</strong></td><td><span className="type-pill">{column.dtype}</span></td><td>{formatNumber(column.unique_values)}</td><td><span className={`table-status ${missing?.missing_count ? "status-warning" : "status-good"}`}>{formatNumber(missing?.missing_count ?? 0)}</span></td></tr>;
                })}
              </tbody>
            </table>
          </div>
          <div className="table-footer">Select a column to focus its health signals.</div>
        </section>
        <HealthScore result={result} />
      </div>

      <section className="panel">
        <div className="panel-header"><div><div className="eyebrow">Data preview</div><h2>First ten records</h2></div><span className="not-available"><CircleHelp size={14} /> Not included in current response</span></div>
        <div className="empty-inline"><Database size={19} /><div><strong>Preview data is not exposed by this endpoint</strong><span>The backend returned the dataset profile and quality analysis. A preview route can be connected when it is available.</span></div></div>
      </section>

      <div className="results-footer-note"><ShieldCheck size={16} /> Analysis is based on the live response from the FastAPI tabular pipeline. <button onClick={onRecheck}>Check another file</button></div>
    </div>
  );
}

function MetricCard({ label, value, detail, icon, tone }: { label: string; value: string; detail?: string; icon: React.ReactNode; tone: string }) {
  return <div className="metric-card"><div className={`metric-icon ${tone}`}>{icon}</div><div><span>{label}</span><strong>{value}</strong>{detail && <small>{detail}</small>}</div></div>;
}

function CopyIcon() {
  return <ClipboardList size={17} />;
}

function Diagnosis({ result }: { result: TabularResult }) {
  const highCount = result.recommendations.filter((recommendation) => severityTone(recommendation.severity) === "danger").length;
  const warningCount = result.recommendations.filter((recommendation) => severityTone(recommendation.severity) === "warning").length;
  return (
    <div className="results-page">
      <div className="diagnosis-intro"><div><p className="lead-copy">Here&apos;s what Dataset Doctor found.</p><span className="muted-copy">Every finding below comes directly from the tabular quality engine.</span></div><div className={`diagnosis-stat ${scoreTone(result.health_score)}`}><Gauge size={18} /><span>Health score</span><strong>{result.health_score}</strong></div></div>
      <div className="severity-summary"><SeveritySummary tone="danger" label="High priority" count={highCount} /><SeveritySummary tone="warning" label="Review recommended" count={warningCount} /><SeveritySummary tone="info" label="Total findings" count={result.recommendations.length} /></div>
      <div className="diagnosis-list">
        {result.recommendations.length === 0 ? <EmptyState icon={<ShieldCheck size={26} />} title="No issues found" text="The quality engine found no recommendations for this dataset." /> : result.recommendations.map((recommendation, index) => <DiagnosisCard recommendation={recommendation} index={index} key={`${recommendation.problem}-${recommendation.column ?? "dataset"}`} />)}
      </div>
      <div className="content-grid">
        <section className="panel">
          <div className="panel-header"><div><div className="eyebrow">Quality signals</div><h2>Structural observations</h2></div></div>
          <SignalRow label="Constant columns" value={result.quality.constant_columns.length} detail={result.quality.constant_columns.join(", ") || "None detected"} />
          <SignalRow label="Near-constant columns" value={result.quality.near_constant_columns.length} detail={result.quality.near_constant_columns.map((item) => item.column).join(", ") || "None detected"} />
          <SignalRow label="High-cardinality columns" value={result.quality.high_cardinality_columns.length} detail={result.quality.high_cardinality_columns.map((item) => item.column).join(", ") || "None detected"} />
          <SignalRow label="Infinite values" value={result.quality.infinite_values} detail={result.quality.infinite_values ? "Review before modeling" : "None detected"} />
        </section>
        <section className="panel">
          <div className="panel-header"><div><div className="eyebrow">Distribution watchlist</div><h2>Skewed columns</h2></div><BarChart3 size={19} className="panel-icon" /></div>
          {result.quality.highly_skewed_columns.length ? result.quality.highly_skewed_columns.map((item) => <div className="watch-item" key={item.column}><span>{item.column}</span><strong>{item.skewness}</strong><small>skewness</small></div>) : <EmptyState icon={<Check size={23} />} title="Balanced distributions" text="No highly skewed columns were returned." compact />}
        </section>
      </div>
    </div>
  );
}

function SeveritySummary({ tone, label, count }: { tone: string; label: string; count: number }) {
  return <div className={`severity-summary-card ${tone}`}><span className="severity-dot" /><div><strong>{count}</strong><span>{label}</span></div></div>;
}

function DiagnosisCard({ recommendation, index }: { recommendation: TabularResult["recommendations"][number]; index: number }) {
  const tone = severityTone(recommendation.severity);
  return <article className={`diagnosis-card ${tone}`}><div className="diagnosis-card-number">{String(index + 1).padStart(2, "0")}</div><div className="diagnosis-card-body"><div className="diagnosis-card-meta"><span className={`severity-label ${tone}`}>{recommendation.severity}</span>{recommendation.column && <span className="column-label"><Target size={13} /> {recommendation.column}</span>}</div><h3>{recommendation.problem}</h3><p>{recommendation.recommendation}</p></div><ArrowRight size={18} className="diagnosis-arrow" /></article>;
}

function SignalRow({ label, value, detail }: { label: string; value: number; detail: string }) {
  return <div className="signal-row"><div><strong>{label}</strong><span>{detail}</span></div><b>{formatNumber(value)}</b></div>;
}

function Patterns({ clusterCount, onClusterCountChange }: { clusterCount: number; onClusterCountChange: (count: number) => void }) {
  return <div className="results-page"><section className="panel unavailable-panel"><div className="unavailable-illustration"><Activity size={27} /></div><div className="eyebrow">Step 03 / Discover</div><h2>Pattern discovery is ready for the next connection</h2><p>The backend contains clustering and correlation services, but the current HTTP endpoint only returns the tabular quality analysis. This screen will render real PCA and cluster data as soon as those routes are exposed.</p><div className="unavailable-controls"><label htmlFor="cluster-count">Clusters</label><select id="cluster-count" value={clusterCount} onChange={(event) => onClusterCountChange(Number(event.target.value))}>{Array.from({ length: 9 }, (_, index) => index + 2).map((count) => <option value={count} key={count}>{count}</option>)}</select><span>Preferred range: 2–10</span></div></section><div className="content-grid"><SmallInfo title="Correlations" icon={<BarChart3 size={19} />} text="No correlation payload was returned by the active route." /><SmallInfo title="Clustering" icon={<Activity size={19} />} text="The K-Means service is present but not exposed over HTTP yet." /></div></div>;
}

function SmallInfo({ title, icon, text }: { title: string; icon: React.ReactNode; text: string }) {
  return <section className="panel small-info"><div className="small-info-icon">{icon}</div><div><h3>{title}</h3><p>{text}</p></div></section>;
}

function Prescription({ result, fileName }: { result: TabularResult; fileName: string }) {
  return <div className="results-page"><section className="prescription-header"><div className="prescription-stamp"><ClipboardList size={24} /></div><div><div className="eyebrow">Step 04 / Prescribe</div><h2>AI Prescription</h2><p>Evidence-based next steps for <strong>{fileName}</strong>.</p></div><div className={`prescription-status ${scoreTone(result.health_score)}`}><span>Diagnosis</span><strong>{scoreLabel(result.health_score)}</strong></div></section><div className="prescription-list">{result.recommendations.length ? result.recommendations.map((recommendation, index) => <div className="prescription-item" key={`${recommendation.problem}-${index}`}><div className="prescription-index">{String(index + 1).padStart(2, "0")}</div><div><span className="eyebrow">Recommended treatment</span><h3>{recommendation.problem}</h3>{recommendation.column && <div className="affected-field">Affected field <strong>{recommendation.column}</strong></div>}<p>{recommendation.recommendation}</p></div><FileCheck2 size={19} className="prescription-check" /></div>) : <EmptyState icon={<ShieldCheck size={26} />} title="No treatment required" text="The backend returned no recommendations for this dataset." />}</div><div className="prescription-note"><Sparkles size={16} /> Recommendations are generated by the active Dataset Doctor quality rules; no treatment was applied automatically.</div></div>;
}

function Reports() {
  return <div className="results-page"><section className="panel reports-intro"><div className="report-icon"><FileBarChart size={26} /></div><div><div className="eyebrow">Step 05 / Document</div><h2>Reports</h2><p>Keep a clear record of your dataset checkup and the next steps.</p></div></section><div className="report-list"><ReportRow title="Dataset quality report" detail="Profile, quality signals and health score" /><ReportRow title="Diagnosis report" detail="Findings and recommendations from the active checkup" /><ReportRow title="Treatment report" detail="Available when a treatment endpoint is connected" disabled /><ReportRow title="Pattern discovery report" detail="Available when clustering and correlation routes are connected" disabled /></div><div className="empty-inline report-footnote"><CircleHelp size={18} /><div><strong>Download routes are not available yet</strong><span>The current FastAPI surface returns analysis JSON only. Download buttons will be enabled when report endpoints are exposed.</span></div></div></div>;
}

function ReportRow({ title, detail, disabled }: { title: string; detail: string; disabled?: boolean }) {
  return <div className={`report-row ${disabled ? "disabled" : ""}`}><div className="report-row-icon"><FileBarChart size={18} /></div><div><strong>{title}</strong><span>{detail}</span></div><button disabled={disabled} className="secondary-button">{disabled ? "Unavailable" : "Download"} <ArrowRight size={15} /></button></div>;
}

function EmptyState({ icon, title, text, compact = false }: { icon: React.ReactNode; title: string; text: string; compact?: boolean }) {
  return <div className={`empty-state ${compact ? "compact" : ""}`}><div className="empty-state-icon">{icon}</div><strong>{title}</strong><span>{text}</span></div>;
}

function InlineError({ message }: { message: string }) {
  return <div className="inline-error"><XCircle size={18} /><span>{message}</span></div>;
}

export default App;