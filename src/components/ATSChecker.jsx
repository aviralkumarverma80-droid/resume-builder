import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { ResumeContext } from "../context/ResumeContext";
import { calculateAtsScore } from "../utils/atsScore";
import "../styles/ats.css";

function getScoreTone(score) {
  if (score >= 80) return "strong";
  if (score >= 60) return "building";
  return "early";
}

function ATSChecker() {
  const { resumeData } = useContext(ResumeContext);
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef(null);
  const report = useMemo(() => calculateAtsScore(resumeData), [resumeData]);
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

  useEffect(() => {
    if (!isOpen) return undefined;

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
  }, [isOpen]);

  return (
    <div className="ats-checker" ref={rootRef}>
      <button
        className={`ats-trigger ats-${tone}`}
        type="button"
        aria-expanded={isOpen}
        aria-controls="ats-check-panel"
        aria-label={`ATS readiness score ${report.score} out of 100. ${completedCount} of ${report.checks.length} checks complete.`}
        onClick={() => setIsOpen((open) => !open)}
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
      </button>

      {isOpen && (
        <section
          className="ats-popover"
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
                onClick={() => setIsOpen(false)}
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
