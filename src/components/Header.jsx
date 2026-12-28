import SaveButton from "./SaveButton";
import DownloadButton from "./DownloadButton";
import MarqueeText from "./MarqueeText";
import "../styles/header.css";

function Header() {
  return (
    <header className="header">
      <div className="header-left">
        <div className="logo-box">
          <img src={`${import.meta.env.BASE_URL}favicon.png`} alt="" />
        </div>
        <div className="header-title">
          <h1>
            <MarqueeText>Resume<span className="brand-name">Studio</span></MarqueeText>
          </h1>
          <p><MarqueeText>Craft Your Resume. Shape Your Future.</MarqueeText></p>
        </div>
        <button className="workspace-switcher" type="button">
          <span className="workspace-icon" aria-hidden="true">▣</span>
          <span>Personal workspace</span>
          <small>⌄</small>
        </button>
      </div>
      <div className="header-right">
        <button className="header-icon-btn" type="button" aria-label="Notifications">
          <span>◔</span>
          <i />
        </button>
        <SaveButton />
        <DownloadButton />
        <button className="avatar-btn" type="button" aria-label="Open account menu">
          AK
        </button>
      </div>
    </header>
  );
}


export default Header;