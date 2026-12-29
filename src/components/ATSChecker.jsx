import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { ResumeContext } from "../context/ResumeContext";
import { calculateAtsScore, calculateAtsScoreFromText } from "../utils/atsScore";
import "../styles/ats.css";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_PDF_PAGES = 20;

function getScoreTone(score) {
  if (score >= 80) return "strong";
  if (score >= 60) return "building";
  return "early";
}

async function extractPdfText(file) {
  const [pdfjs, worker] = await Promise.all([
    import("pdfjs-dist"),
    import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const loadingTask = pdfjs.getDocument({ data: await file.arrayBuffer() });

  try {
    const pdf = await loadingTask.promise;
    if (pdf.numPages > MAX_PDF_PAGES) {
      throw new Error(`Please choose a PDF with ${MAX_PDF_PAGES} pages or fewer.`);
    }

    const pageTexts = [];
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      let previousY = null;
      const text = content.items.reduce((result, item) => {
        if (!("str" in item) || !item.str.trim()) return result;
        const y = item.transform?.[5];
        const separator = previousY === null ? "" : Math.abs(y - previousY) > 2 ? "\n" : " ";
        previousY = y;
        return `${result}${separator}${item.str}`;
      }, "");
      pageTexts.push(text);
      page.cleanup();
    }
    return pageTexts.join("\n");
  } finally {
    await loadingTask.destroy();
  }
}

function ATSChecker({ variant = "popover", onOpen, onClose }) {
  const { resumeData } = useContext(ResumeContext);
  const [isOpen, setIsOpen] = useState(variant === "page");
  const [externalReport, setExternalReport] = useState(null);
  const [externalFileName, setExternalFileName] = useState("");
  const [externalError, setExternalError] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const rootRef = useRef(null);
  const profileReport = useMemo(() => calculateAtsScore(resumeData), [resumeData]);
  const report = externalReport || profileReport;
  const tone = getScoreTone(report.score);
  const improvements = report.checks.filter((check) => !check.complete).length;
  const completedCount = report.checks.length - improvements;
  const nextStep = report.checks
    .filter((check) => !check.complete)
    .reduce(
      (best, check) =>
        !best || check.points - check.earned > best.points - best.earned ? check : best,
      null
    );
  const scoreMessage =
    report.score >= 80
      ? "Strong foundation"
      : report.score >= 60
        ? "Building momentum"
        : "Start with the essentials";

  const handleExternalResume = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setExternalReport(null);
    setExternalFileName("");
    setExternalError("");

    if (file.size > MAX_FILE_SIZE) {
      setExternalError("Choose a file smaller than 10 MB.");
      return;
    }

    const extension = file.name.split(".").pop().toLowerCase();
    if (extension !== "pdf" && extension !== "txt") {
      setExternalError("Choose a PDF or plain-text (.txt) resume.");
      return;
    }

    setIsScanning(true);
    try {
      const extractedText = extension === "pdf" ? await extractPdfText(file) : await file.text();
      if (!extractedText.trim()) {
        throw new Error("No readable text found. Scanned image PDFs are not supported.");
      }

      setExternalReport(calculateAtsScoreFromText(extractedText));
      setExternalFileName(file.name);
    } catch (error) {
      setExternalError(
        error instanceof Error
          ? error.message
          : "The resume could not be read. Try a text-based PDF or plain-text file."
      );
    } finally {
      setIsScanning(false);
    }
  };

  useEffect(() => {
    if (!isOpen || variant === "page") return undefined;

    const handlePointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setIsOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, variant]);

  return (
    <div className={`ats-checker${variant === "page" ? " ats-checker-page" : ""}`} ref={rootRef}>
      {variant !== "page" && <button
        className={`ats-trigger ats-${tone}`}
        type="button"
        aria-expanded={isOpen}
        aria-controls="ats-check-panel"
        aria-label={`ATS readiness score ${report.score} out of 100. ${completedCount} of ${report.checks.length} checks complete.`}
        onClick={() => {
          if (onOpen) {
            onOpen();
            return;
          }
          setIsOpen((open) => !open);
        }}
      >
        <span
          className="ats-trigger-orbit"
          style={{ "--ats-score-angle": `${report.score * 3.6}deg` }}
        >
          <span className="ats-trigger-score">{report.score}</span>
        </span>
        <span className="ats-trigger-label">
          <span>RESUME HEALTH</span>
          <strong>ATS Check</strong>
        </span>
        <span className="ats-trigger-arrow" aria-hidden="true">↗</span>
      </button>}

      {isOpen && (
        <section
          className={variant === "page" ? "ats-page" : "ats-popover"}
          id="ats-check-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="ats-panel-title"
          aria-describedby="ats-panel-description"
        >
          <div className="ats-hero">
            <div className="ats-panel-header">
              <div className="ats-panel-title-row">
                <span className="ats-mark" aria-hidden="true">✦</span>
                <div>
                  <span className="ats-eyebrow">PRIVATE RESUME SCAN</span>
                  <h2 id="ats-panel-title">ATS readiness</h2>
                </div>
              </div>
              <button
                className="ats-close"
                type="button"
                aria-label="Close ATS check"
                onClick={() => {
                  if (onClose) {
                    onClose();
                    return;
                  }
                  setIsOpen(false);
                }}
              >
                ×
              </button>
            </div>

            <div className="ats-score-summary">
              <div
                className={`ats-score-ring ats-${tone}`}
                style={{ "--ats-score-angle": `${report.score * 3.6}deg` }}
                aria-label={`${report.score} out of 100`}
              >
                <strong>{report.score}</strong>
                <span>/100</span>
              </div>
              <div className="ats-score-copy">
                <span className="ats-score-kicker">YOUR READINESS SCORE</span>
                <strong>{scoreMessage}</strong>
                <p>
                  {improvements
                    ? `${improvements} signals still have room to grow.`
                    : "Every core profile signal is complete."}
                </p>
              </div>
            </div>

            <div className="ats-progress-meta">
              <span>Profile signals</span>
              <strong>{completedCount} <span>/ {report.checks.length}</span></strong>
            </div>
            <div
              className="ats-progress-track"
              role="progressbar"
              aria-label="ATS readiness"
              aria-valuenow={report.score}
              aria-valuemin="0"
              aria-valuemax="100"
            >
              <span style={{ width: `${report.score}%` }} />
            </div>
          </div>

          <div className="ats-panel-body">
            <p className="ats-disclaimer" id="ats-panel-description">
              <span className="ats-info-icon" aria-hidden="true">i</span>
              <span><strong>Private & on-device.</strong> This checklist is not a job-specific ATS match; photos and visual design are not scored.</span>
            </p>

            <section className="external-resume-scan" aria-labelledby="external-scan-title">
              <div className="external-scan-heading">
                <span className="ats-eyebrow">ALREADY HAVE A RESUME?</span>
                <h3 id="external-scan-title">Scan an existing resume</h3>
                <p>Check a text-based PDF or TXT file privately on this device.</p>
              </div>
              <label className={`external-upload-button${isScanning ? " is-loading" : ""}`}>
                <input
                  type="file"
                  accept=".pdf,.txt,text/plain,application/pdf"
                  onChange={handleExternalResume}
                  disabled={isScanning}
                  aria-label="Choose an existing resume PDF or text file"
                />
                <span aria-hidden="true">{isScanning ? "◌" : "↑"}</span>
                {isScanning ? "Scanning resume..." : "Choose resume"}
              </label>
              <p className="external-scan-privacy">
                Files stay on your device. Scanned image PDFs and password-protected PDFs can't be read.
              </p>

              {externalError && <p className="external-scan-error" role="alert">{externalError}</p>}

              {externalReport && (
                <div className="external-scan-result" aria-live="polite">
                  <div className="external-result-summary">
                    <div className={`external-result-score ats-${getScoreTone(externalReport.score)}`}>
                      <strong>{externalReport.score}</strong><span>/100</span>
                    </div>
                    <div>
                      <strong>YOUR READINESS SCORE</strong>
                      <span title={externalFileName}>{externalFileName}</span>
                    </div>
                  </div>
                  <div
                    className="external-result-track"
                    role="progressbar"
                    aria-label="External resume ATS readiness"
                    aria-valuenow={externalReport.score}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  >
                    <span style={{ width: `${externalReport.score}%` }} />
                  </div>
                  <ul className="external-result-checks">
                    {externalReport.checks.map((check) => (
                      <li className={check.complete ? "is-complete" : ""} key={check.id}>
                        <span aria-hidden="true">{check.complete ? "✓" : "↗"}</span>
                        <div>
                          <strong>{check.title}</strong>
                          {!check.complete && <p>{check.tip}</p>}
                        </div>
                        <b>{check.earned}<i>/{check.points}</i></b>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {nextStep && (
              <div className="ats-next-step">
                <span className="ats-next-label"><span aria-hidden="true">✦</span> BEST NEXT MOVE</span>
                <div className="ats-next-heading">
                  <strong>{nextStep.title}</strong>
                  <span>+{nextStep.points - nextStep.earned} pts</span>
                </div>
                <p>{nextStep.tip}</p>
              </div>
            )}

            <div className="ats-check-list-heading">
              <div>
                <span className="ats-eyebrow">THE BREAKDOWN</span>
                <strong>Readiness signals</strong>
              </div>
              <span>{improvements} to improve</span>
            </div>

            <ul className="ats-check-list">
              {report.checks.map((check) => (
                <li className={check.complete ? "is-complete" : ""} key={check.id}>
                  <span className="ats-check-icon" aria-hidden="true">
                    {check.complete ? "✓" : "↗"}
                  </span>
                  <div className="ats-check-copy">
                    <div className="ats-check-heading">
                      <strong>{check.title}</strong>
                      <span>{check.earned}<i>/{check.points}</i></span>
                    </div>
                    {!check.complete && <p>{check.tip}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}

export default ATSChecker;
