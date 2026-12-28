import Header from "../components/Header";
import ATSChecker from "../components/ATSChecker";
import MarqueeText from "../components/MarqueeText";
import ResumeForm from "../components/ResumeForm";
import ResumePreview from "../components/ResumePreview";
import { useEffect, useRef, useState } from "react";

import "../styles/dashboard.css";

function Dashboard() {
  const [zoom, setZoom] = useState(82);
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
              <ATSChecker />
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
    </div>
  );
}

export default Dashboard;