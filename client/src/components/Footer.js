import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FaInstagram,
  FaLinkedin,
  FaYoutube,
  FaChevronDown,
  FaChevronUp,
  FaEnvelope,
  FaMapMarkerAlt,
} from "react-icons/fa";
import API from "../api/axios";
import { toast } from "react-toastify";

export default function Footer({ hideOnMobile }) {
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState({});

  const toggleSection = (section) => {
    if (window.innerWidth <= 768) {
      setExpanded((prev) => ({ ...prev, [section]: !prev[section] }));
    }
  };

  const handleSubscribe = async (e) => {
    if (e) e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      toast.error("Please enter an email address.");
      return;
    }
    setLoading(true);
    try {
      await API.post("/api/subscribe/", { email: trimmed });
      toast.success("Subscribed successfully. Check your inbox for updates.");
      setEmail("");
    } catch (err) {
      console.error(err);
      toast.error("Failed to subscribe. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const corporateSectionHref = (id) => (location.pathname === "/" ? `#${id}` : `/#${id}`);
  const logoRefreshTarget = location.pathname.startsWith("/store") ? "/store" : "/";

  return (
    <footer className={`mk-footer ${hideOnMobile ? "hide-on-mobile" : ""}`}>
      <div className="mk-footer-container">
        {/* COL 1: BRAND & VERIFIED CONTACT */}
        <div className="mk-footer-col mk-brand-col">
          <a
            href={logoRefreshTarget}
            className="mk-footer-logo"
            aria-label={logoRefreshTarget === "/store" ? "Mekaro Store Home" : "Mekaro India Home"}
            onClick={(e) => {
              e.preventDefault();
              window.location.assign(logoRefreshTarget);
            }}
          >
            <img
              src="/mekaro_logo.png"
              alt="Mekaro India"
              className="mk-footer-logo-img"
              width="128"
              height="44"
            />
          </a>
          <p className="mk-footer-desc">
            Mekaro India delivers practical robotics education, structured STEM learning programs,
            institutional partnerships, turnkey robotics laboratories, and engineering hardware.
          </p>
          <div className="mk-footer-meta">
            <a href="mailto:mekaro.india@gmail.com" className="mk-footer-meta-row">
              <FaEnvelope /> <span>mekaro.india@gmail.com</span>
            </a>
            <div className="mk-footer-meta-row">
              <FaMapMarkerAlt /> <span>Ambattur, Chennai, Tamil Nadu, India</span>
            </div>
          </div>
          <div className="mk-social-icons">
            <a
              href="https://www.instagram.com/mekaro.india/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Mekaro Instagram"
            >
              <FaInstagram className="mk-social-icon" />
            </a>
            <a
              href="https://www.youtube.com/channel/UCErg7lS9-M7jEeUR-k-qilA"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Mekaro YouTube"
            >
              <FaYoutube className="mk-social-icon" />
            </a>
            <a
              href="https://www.linkedin.com/company/mekaro-india/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Mekaro LinkedIn"
            >
              <FaLinkedin className="mk-social-icon" />
            </a>
          </div>
        </div>

        {/* COL 2: CORPORATE */}
        <div className="mk-footer-col">
          <button
            type="button"
            className="mk-footer-title-row"
            onClick={() => toggleSection("corporate")}
            aria-expanded={Boolean(expanded.corporate)}
          >
            <span className="mk-footer-title">Corporate</span>
            <span className="mk-mobile-toggle">
              {expanded.corporate ? <FaChevronUp /> : <FaChevronDown />}
            </span>
          </button>
          <div className={`mk-footer-link-list ${expanded.corporate ? "expanded" : ""}`}>
            <a href={corporateSectionHref("about")} className="mk-footer-link">About</a>
            <a href={corporateSectionHref("solutions")} className="mk-footer-link">Solutions</a>
            <a href={corporateSectionHref("education")} className="mk-footer-link">Education</a>
            <a href={corporateSectionHref("laboratories")} className="mk-footer-link">Laboratories</a>
            <a href={corporateSectionHref("projects")} className="mk-footer-link">Projects</a>
            <a href={corporateSectionHref("contact")} className="mk-footer-link">Contact</a>
          </div>
        </div>

        {/* COL 3: STORE & RESOURCES */}
        <div className="mk-footer-col">
          <button
            type="button"
            className="mk-footer-title-row"
            onClick={() => toggleSection("store")}
            aria-expanded={Boolean(expanded.store)}
          >
            <span className="mk-footer-title">Store &amp; Resources</span>
            <span className="mk-mobile-toggle">
              {expanded.store ? <FaChevronUp /> : <FaChevronDown />}
            </span>
          </button>
          <div className={`mk-footer-link-list ${expanded.store ? "expanded" : ""}`}>
            <Link to="/store" className="mk-footer-link">Explore Store</Link>
            <Link to="/store/projects" className="mk-footer-link">Engineering Projects</Link>
            <Link to="/store/project-files" className="mk-footer-link">Project Blueprints &amp; Files</Link>
            <Link to="/store/workshops" className="mk-footer-link">Workshops</Link>
            <Link to="/store/team" className="mk-footer-link">Instructors &amp; Team</Link>
            <Link to="/store/track-order" className="mk-footer-link">Track Store Order</Link>
          </div>
        </div>

        {/* COL 4: INSTITUTIONAL UPDATES & LEGAL */}
        <div className="mk-footer-col mk-newsletter-col">
          <span className="mk-footer-title">Institutional Updates</span>
          <p className="mk-footer-text">
            Receive updates on new robotics kits, workshop schedules, and educational releases.
          </p>
          <form className="mk-newsletter-form" onSubmit={handleSubscribe}>
            <label htmlFor="footer-subscribe-email" className="mk-sr-only">
              Email for updates
            </label>
            <input
              id="footer-subscribe-email"
              type="email"
              placeholder="Enter work or personal email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mk-newsletter-input"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="mk-newsletter-btn"
            >
              {loading ? "..." : "Subscribe"}
            </button>
          </form>

          <div className="mk-footer-legal-links">
            <Link to="/store/terms" className="mk-footer-link">Terms</Link>
            <Link to="/store/privacy" className="mk-footer-link">Privacy</Link>
            <Link to="/store/shipping-policy" className="mk-footer-link">Shipping Policy</Link>
          </div>
        </div>
      </div>

      <div className="mk-footer-bottom">
        <span>© {new Date().getFullYear()} Mekaro India. All rights reserved.</span>
        <span>Robotics Education • Institutional STEM Labs • Engineering Store</span>
      </div>

      <style>{`
        .mk-sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }

        .mk-footer {
          background: #0a1628;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          padding: 64px 0 28px;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          color: #cbd5e1;
          margin-top: auto;
        }

        .mk-footer-container {
          max-width: 1240px;
          margin: 0 auto;
          padding: 0 24px;
          display: grid;
          grid-template-columns: 1.55fr 0.9fr 1fr 1.25fr;
          gap: 48px;
        }

        .mk-footer-col {
          display: flex;
          flex-direction: column;
        }

        .mk-footer-logo {
          display: inline-flex;
          align-items: center;
          margin-bottom: 18px;
          width: fit-content;
          text-decoration: none;
        }

        .mk-footer-logo-img {
          height: 44px;
          width: auto;
          object-fit: contain;
          display: block;
        }

        .mk-footer-desc {
          font-size: 14px;
          line-height: 1.65;
          color: #94a3b8;
          margin: 0 0 18px;
          max-width: 340px;
        }

        .mk-footer-meta {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 20px;
        }

        .mk-footer-meta-row {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          color: #cbd5e1;
          font-size: 13.5px;
          text-decoration: none;
        }

        .mk-footer-meta-row svg {
          color: #22d3ee;
          flex-shrink: 0;
        }

        .mk-footer-meta-row:hover {
          color: #ffffff;
        }

        .mk-social-icons {
          display: flex;
          gap: 14px;
        }

        .mk-social-icons a {
          width: 36px;
          height: 36px;
          border-radius: 6px;
          border: 1px solid rgba(255, 255, 255, 0.14);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #cbd5e1;
          transition: border-color 0.2s ease, color 0.2s ease, background-color 0.2s ease;
        }

        .mk-social-icons a:hover {
          color: #22d3ee;
          border-color: #22d3ee;
          background: rgba(34, 211, 238, 0.08);
        }

        .mk-social-icon {
          font-size: 16px;
        }

        .mk-footer-title-row {
          background: none;
          border: none;
          padding: 0;
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          cursor: default;
          text-align: left;
        }

        .mk-footer-title {
          color: #ffffff;
          font-family: 'Space Grotesk', 'Inter', sans-serif;
          font-size: 13px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          margin-bottom: 18px;
          display: block;
        }

        .mk-mobile-toggle {
          display: none;
          color: #cbd5e1;
          font-size: 12px;
        }

        .mk-footer-link-list {
          display: flex;
          flex-direction: column;
          gap: 11px;
        }

        .mk-footer-link {
          color: #94a3b8;
          text-decoration: none;
          font-size: 14px;
          transition: color 0.2s ease;
          width: fit-content;
        }

        .mk-footer-link:hover {
          color: #22d3ee;
        }

        .mk-footer-text {
          font-size: 13.5px;
          line-height: 1.6;
          color: #94a3b8;
          margin: 0 0 14px;
        }

        .mk-newsletter-form {
          display: flex;
          border: 1px solid rgba(255, 255, 255, 0.16);
          border-radius: 6px;
          overflow: hidden;
          background: rgba(255, 255, 255, 0.04);
        }

        .mk-newsletter-form:focus-within {
          border-color: #22d3ee;
        }

        .mk-newsletter-input {
          background: transparent;
          border: none;
          padding: 11px 13px;
          color: #ffffff;
          flex: 1;
          min-width: 0;
          font-size: 13.5px;
          outline: none;
        }

        .mk-newsletter-input::placeholder {
          color: #64748b;
        }

        .mk-newsletter-btn {
          background: #0891b2;
          color: #ffffff;
          border: none;
          padding: 0 16px;
          font-weight: 600;
          font-size: 13px;
          cursor: pointer;
          transition: background-color 0.2s ease;
        }

        .mk-newsletter-btn:hover:not(:disabled) {
          background: #0e7490;
        }

        .mk-newsletter-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .mk-footer-legal-links {
          display: flex;
          flex-wrap: wrap;
          gap: 16px;
          margin-top: 18px;
          font-size: 12.5px;
        }

        .mk-footer-legal-links .mk-footer-link {
          font-size: 12.5px;
          color: #64748b;
        }

        .mk-footer-bottom {
          max-width: 1240px;
          margin: 44px auto 0;
          padding: 20px 24px 0;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          font-size: 13px;
          color: #64748b;
        }

        @media (max-width: 1024px) {
          .mk-footer-container {
            grid-template-columns: 1fr 1fr;
            gap: 36px;
          }
        }

        @media (max-width: 768px) {
          .mk-footer.hide-on-mobile {
            display: none !important;
          }

          .mk-footer {
            padding: 44px 0 24px;
          }

          .mk-footer-container {
            grid-template-columns: 1fr;
            gap: 0;
          }

          .mk-brand-col {
            margin-bottom: 24px;
          }

          .mk-footer-title-row {
            padding: 14px 0;
            border-bottom: 1px solid rgba(255, 255, 255, 0.08);
            cursor: pointer;
          }

          .mk-footer-title {
            margin-bottom: 0;
          }

          .mk-mobile-toggle {
            display: inline-flex;
          }

          .mk-footer-link-list {
            max-height: 0;
            overflow: hidden;
            transition: max-height 0.25s ease, margin 0.25s ease;
          }

          .mk-footer-link-list.expanded {
            max-height: 280px;
            margin: 12px 0;
          }

          .mk-newsletter-col {
            margin-top: 24px;
          }

          .mk-newsletter-col .mk-footer-title {
            margin-bottom: 10px;
          }

          .mk-footer-bottom {
            flex-direction: column;
            align-items: flex-start;
            margin-top: 32px;
          }
        }
      `}</style>
    </footer>
  );
}
