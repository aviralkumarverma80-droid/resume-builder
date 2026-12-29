import Header from "../components/Header";
import ATSChecker from "../components/ATSChecker";
import MarqueeText from "../components/MarqueeText";
import ResumeForm from "../components/ResumeForm";
import ResumePreview from "../components/ResumePreview";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import "../styles/dashboard.css";

function Dashboard() {
  const navigate = useNavigate();
  const [zoom, setZoom] = useState(82);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const previewStageRef = useRef(null);
  const userAdjustedZoom = useRef(false);

  useEffect(() => {
    const stage = previewStageRef.current;
    if (!stage) return undefined;

    const fitZoomToStage = () => {
      if (userAdjustedZoom.current) return;
      const availableWidth = stage.clientWidth - 16;
      const pageWidth = (210 * 96) / 25.4;
      setZoom(Math.max(60, Math.min(82, Math.floor((availableWidth / pageWidth) * 100))));
    };

    fitZoomToStage();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", fitZoomToStage);
      return () => window.removeEventListener("resize", fitZoomToStage);
    }

    const observer = new ResizeObserver(fitZoomToStage);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateBackToTop = () => setShowBackToTop(window.scrollY > 400);
    updateBackToTop();
    window.addEventListener("scroll", updateBackToTop, { passive: true });
    return () => window.removeEventListener("scroll", updateBackToTop);
  }, []);

  const adjustZoom = (amount) => {
    userAdjustedZoom.current = true;
    setZoom((current) => Math.max(60, Math.min(120, current + amount)));
  };
  const previewScale = zoom / 100;

  return (
    <div className="app-shell">
      <Header />

      <main className="dashboard">
        <ResumeForm />

        <section className="preview-section">
          <div className="preview-toolbar">
            <div>
              <span className="toolbar-status-dot" />
              <strong><MarqueeText>Live Preview</MarqueeText></strong>
            </div>
            <div className="preview-actions">
              <div className="zoom-controls" aria-label="Preview zoom controls">
                <button
                  type="button"
                  aria-label="Zoom out"
                  onClick={() => adjustZoom(-10)}
                >
                  -
                </button>
                <span>{zoom}%</span>
                <button
                  type="button"
                  aria-label="Zoom in"
                  onClick={() => adjustZoom(10)}
                >
                  +
                </button>
              </div>
              <ATSChecker onOpen={() => navigate("/ats")} />
            </div>
          </div>

          <div
            className="preview-stage"
            ref={previewStageRef}
          >
            <div
              className="preview-canvas"
              style={{
                "--preview-scale": previewScale,
                width: `${210 * previewScale}mm`,
                height: `${297 * previewScale}mm`,
              }}
            >
              <ResumePreview />
            </div>
          </div>
        </section>
      </main>

      <footer className="creator-footer">
        <span className="creator-logo" aria-hidden="true">AK™</span>
        <p>Created by <strong>Aviral Kumar Verma</strong></p>
      </footer>

      {showBackToTop && (
        <button
          className="back-to-top"
          type="button"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          ↑
        </button>
      )}
    </div>
  );
}

export default Dashboard;