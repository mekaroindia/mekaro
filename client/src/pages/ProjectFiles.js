import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Container from "../components/Container";
import API from "../api/axios";
import { getApiBaseUrl, getImageUrl } from "../utils/imageUtils";
import { toast } from "react-toastify";
import {
  FaSearch,
  FaFilePdf,
  FaFileExcel,
  FaFileWord,
  FaFileCode,
  FaFileArchive,
  FaFileAlt,
  FaCube,
  FaDownload,
  FaEye,
  FaYoutube,
  FaGithub,
  FaExternalLinkAlt,
  FaTimes,
  FaFolderOpen,
  FaFilter,
  FaShareAlt
} from "react-icons/fa";

// Extract standard YouTube ID
function getYouTubeEmbedUrl(url) {
  if (!url) return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/);
  return match ? `https://www.youtube-nocookie.com/embed/${match[1]}?rel=0` : null;
}

// Icon helper by file type
function getFileIcon(fileType, fileName = "") {
  const type = (fileType || "").toUpperCase();
  const ext = (fileName.split(".").pop() || "").toLowerCase();

  if (type === "PDF" || ext === "pdf") {
    return <FaFilePdf style={{ color: "#ef4444" }} />;
  }
  if (type === "EXCEL" || ["xlsx", "xls", "csv", "ods"].includes(ext)) {
    return <FaFileExcel style={{ color: "#10b981" }} />;
  }
  if (type === "WORD" || ["docx", "doc", "odt", "rtf"].includes(ext)) {
    return <FaFileWord style={{ color: "#3b82f6" }} />;
  }
  if (type === "CODE" || ["py", "ino", "c", "cpp", "h", "js", "ts", "json", "html", "css", "txt"].includes(ext)) {
    return <FaFileCode style={{ color: "#8b5cf6" }} />;
  }
  if (type === "ZIP" || ["zip", "rar", "7z", "tar", "gz"].includes(ext)) {
    return <FaFileArchive style={{ color: "#f59e0b" }} />;
  }
  if (type === "CAD" || ["stl", "step", "stp", "obj"].includes(ext)) {
    return <FaCube style={{ color: "#06b6d4" }} />;
  }
  return <FaFileAlt style={{ color: "#94a3b8" }} />;
}

export default function ProjectFiles() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedFormat, setSelectedFormat] = useState("All");
  const [activeProject, setActiveProject] = useState(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await API.get("/api/projects/showcase/");
      setProjects(res.data);
    } catch (err) {
      console.error("Failed to load projects:", err);
      toast.error("Failed to load project files");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (e, file) => {
    e.stopPropagation();
    const downloadUrl = `${getApiBaseUrl()}/api/projects/files/${file.id}/download/`;
    
    // Create temporary link and trigger download
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.setAttribute("download", file.file_name || "project_file");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.info(`Downloading ${file.file_name || "file"}...`);

    // Increment download count locally for instant responsive feedback
    setProjects(prevProjects =>
      prevProjects.map(proj => {
        if (!proj.files) return proj;
        return {
          ...proj,
          files: proj.files.map(f => (f.id === file.id ? { ...f, download_count: (f.download_count || 0) + 1 } : f))
        };
      })
    );

    if (activeProject && activeProject.files) {
      setActiveProject(prev => ({
        ...prev,
        files: prev.files.map(f => (f.id === file.id ? { ...f, download_count: (f.download_count || 0) + 1 } : f))
      }));
    }
  };

  const handleShare = (project) => {
    if (navigator.share) {
      navigator.share({
        title: `${project.title} - Mekaro Projects`,
        text: `Check out the documentation, schematics, and source code for ${project.title} on Mekaro!`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  const categories = ["All", "Robotics", "IoT / Embedded", "Drone / UAV", "PCB Design", "Automation", "Other"];
  const formats = [
    { label: "All Formats", value: "All" },
    { label: "PDF Documents", value: "PDF" },
    { label: "Code & Firmware", value: "Code" },
    { label: "Excel / BOMs", value: "Excel" },
    { label: "ZIP Archives", value: "ZIP" },
    { label: "CAD & 3D", value: "CAD" },
  ];

  // Filtering
  const filteredProjects = projects.filter(proj => {
    const q = search.toLowerCase();
    const matchSearch =
      !search ||
      proj.title.toLowerCase().includes(q) ||
      (proj.description && proj.description.toLowerCase().includes(q)) ||
      (proj.category && proj.category.toLowerCase().includes(q)) ||
      (proj.files && proj.files.some(f => f.file_name && f.file_name.toLowerCase().includes(q)));

    const matchCategory =
      selectedCategory === "All" ||
      (proj.category && proj.category.toLowerCase() === selectedCategory.toLowerCase());

    const matchFormat =
      selectedFormat === "All" ||
      (proj.files && proj.files.some(f => f.file_type && f.file_type.toUpperCase() === selectedFormat.toUpperCase()));

    return matchSearch && matchCategory && matchFormat;
  });

  return (
    <div className="project-files-page">
      <Navbar />

      {/* HERO SECTION */}
      <section className="pf-hero">
        <Container>
          <div className="pf-hero-badge">
            <FaFolderOpen /> Mekaro Engineering Resource Vault
          </div>
          <h1 className="pf-hero-title">
            Project Files, Code & <span className="highlight-text">Blueprints</span>
          </h1>
          <p className="pf-hero-desc">
            Explore and download official schematics (PDF), firmware source code, Excel BOMs, 3D CAD models,
            and walkthrough tutorials for projects engineered under Mekaro.
          </p>

          {/* SEARCH & FILTERS CONTAINER */}
          <div className="pf-search-bar-wrap">
            <div className="pf-search-box">
              <FaSearch className="pf-search-icon" />
              <input
                type="text"
                placeholder="Search by project name, schematic, firmware, or technology..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button className="pf-clear-search" onClick={() => setSearch("")}>
                  <FaTimes />
                </button>
              )}
            </div>
          </div>

          {/* CATEGORY CHIPS */}
          <div className="pf-filter-group">
            <span className="pf-filter-label"><FaFilter /> Categories:</span>
            <div className="pf-chips-list">
              {categories.map(cat => (
                <button
                  key={cat}
                  className={`pf-chip ${selectedCategory === cat ? "active" : ""}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* FORMAT CHIPS */}
          <div className="pf-filter-group">
            <span className="pf-filter-label">File Type:</span>
            <div className="pf-chips-list">
              {formats.map(fmt => (
                <button
                  key={fmt.value}
                  className={`pf-chip format-chip ${selectedFormat === fmt.value ? "active" : ""}`}
                  onClick={() => setSelectedFormat(fmt.value)}
                >
                  {fmt.label}
                </button>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* MAIN LISTINGS SECTION */}
      <section className="pf-content-section">
        <Container>
          <div className="pf-results-header">
            <div className="pf-results-count">
              Showing <strong>{filteredProjects.length}</strong> {filteredProjects.length === 1 ? "project" : "projects"}
              {selectedCategory !== "All" && ` in ${selectedCategory}`}
              {selectedFormat !== "All" && ` with ${selectedFormat} files`}
            </div>
          </div>

          {loading ? (
            <div className="pf-loader-wrap">
              <div className="pf-spinner"></div>
              <p>Loading Mekaro project blueprints & files...</p>
            </div>
          ) : projects.length === 0 ? (
            <div className="pf-empty-state">
              <div className="pf-empty-icon"><FaFolderOpen /></div>
              <h3>No Project Files Uploaded Yet</h3>
              <p>Official project schematics, code files, and documentation will appear here as soon as they are uploaded by the admin.</p>
              {localStorage.getItem("token") && (
                <a
                  href="/admin/project-files"
                  className="pf-btn pf-download-btn"
                  style={{ textDecoration: "none", marginTop: "16px", display: "inline-flex" }}
                >
                  Go to Admin Panel to Upload Files ➜
                </a>
              )}
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="pf-empty-state">
              <div className="pf-empty-icon"><FaFolderOpen /></div>
              <h3>No matching project files found</h3>
              <p>Try adjusting your search query or removing the category/file type filter.</p>
              <button
                className="pf-btn pf-btn-secondary"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("All");
                  setSelectedFormat("All");
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="pf-grid">
              {filteredProjects.map((project) => {
                const totalDownloads = (project.files || []).reduce((acc, f) => acc + (f.download_count || 0), 0);
                const hasYoutube = !!project.youtube_url;

                return (
                  <div
                    key={project.id}
                    className="pf-card"
                    onClick={() => setActiveProject(project)}
                  >
                    {/* CARD THUMBNAIL / BANNER */}
                    <div className="pf-card-media">
                      {project.cover_image_url || project.cover_image ? (
                        <img
                          src={getImageUrl(project.cover_image_url || project.cover_image)}
                          alt={project.title}
                          className="pf-card-img"
                        />
                      ) : (
                        <div className="pf-card-placeholder">
                          <span className="placeholder-cat">{project.category}</span>
                          <span className="placeholder-logo">MEKARO</span>
                        </div>
                      )}

                      <div className="pf-card-badges">
                        <span className="pf-badge pf-badge-cat">{project.category}</span>
                        <span className="pf-badge pf-badge-status">{project.status}</span>
                      </div>

                      {hasYoutube && (
                        <div className="pf-badge-youtube">
                          <FaYoutube /> Video Demo
                        </div>
                      )}
                    </div>

                    {/* CARD INFO */}
                    <div className="pf-card-body">
                      <h3 className="pf-card-title">{project.title}</h3>
                      <p className="pf-card-desc">
                        {project.description && project.description.length > 140
                          ? `${project.description.substring(0, 140)}...`
                          : project.description || "Comprehensive technical documentation and resource files."}
                      </p>

                      {/* FILE SUMMARY PILLS */}
                      <div className="pf-files-preview">
                        {project.files && project.files.length > 0 ? (
                          project.files.slice(0, 3).map((f) => (
                            <span key={f.id} className="pf-file-pill" title={f.file_name}>
                              <span className="pill-icon">{getFileIcon(f.file_type, f.file_name)}</span>
                              <span className="pill-name">{f.file_type || "File"}</span>
                            </span>
                          ))
                        ) : (
                          <span className="pf-no-files">No files attached yet</span>
                        )}
                        {project.files && project.files.length > 3 && (
                          <span className="pf-file-pill-more">+{project.files.length - 3} more</span>
                        )}
                      </div>

                      {/* CARD FOOTER */}
                      <div className="pf-card-footer">
                        <div className="pf-stats-group">
                          <span className="pf-stat">
                            <FaFolderOpen /> {project.files ? project.files.length : 0} {project.files?.length === 1 ? "File" : "Files"}
                          </span>
                          {totalDownloads > 0 && (
                            <span className="pf-stat">
                              <FaDownload /> {totalDownloads}
                            </span>
                          )}
                        </div>

                        <button
                          className="pf-btn pf-btn-explore"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveProject(project);
                          }}
                        >
                          View Files &amp; Media ➜
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Container>
      </section>

      {/* MODAL: PROJECT DETAIL & FILE VAULT */}
      {activeProject && (
        <div className="pf-modal-backdrop" onClick={() => setActiveProject(null)}>
          <div className="pf-modal-container" onClick={(e) => e.stopPropagation()}>
            {/* MODAL HEADER */}
            <div className="pf-modal-header">
              <div className="pf-modal-title-wrap">
                <div className="pf-modal-tags">
                  <span className="pf-badge pf-badge-cat">{activeProject.category}</span>
                  <span className="pf-badge pf-badge-status">{activeProject.status}</span>
                </div>
                <h2>{activeProject.title}</h2>
              </div>
              <div className="pf-modal-actions">
                <button className="pf-icon-btn" onClick={() => handleShare(activeProject)} title="Share">
                  <FaShareAlt />
                </button>
                <button className="pf-close-btn" onClick={() => setActiveProject(null)}>
                  <FaTimes />
                </button>
              </div>
            </div>

            {/* MODAL BODY */}
            <div className="pf-modal-body">
              {/* YOUTUBE VIDEO EMBED */}
              {activeProject.youtube_url && getYouTubeEmbedUrl(activeProject.youtube_url) && (
                <div className="pf-video-section">
                  <div className="pf-video-container">
                    <iframe
                      src={getYouTubeEmbedUrl(activeProject.youtube_url)}
                      title={`${activeProject.title} Demo`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  </div>
                  <div className="pf-video-caption">
                    <span><FaYoutube style={{ color: "#ef4444" }} /> Video Walkthrough &amp; Demonstration</span>
                    <a
                      href={activeProject.youtube_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pf-yt-link"
                    >
                      Watch on YouTube <FaExternalLinkAlt style={{ fontSize: "11px" }} />
                    </a>
                  </div>
                </div>
              )}

              {/* PROJECT OVERVIEW */}
              <div className="pf-overview-card">
                <h3>About This Project</h3>
                <p className="pf-full-desc">{activeProject.description}</p>

                {/* EXTERNAL LINKS */}
                <div className="pf-ext-links">
                  {activeProject.github_url && (
                    <a
                      href={activeProject.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pf-ext-btn github"
                    >
                      <FaGithub /> GitHub Repository
                    </a>
                  )}
                  {activeProject.live_demo_url && (
                    <a
                      href={activeProject.live_demo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pf-ext-btn demo"
                    >
                      <FaExternalLinkAlt /> Live Demo / Simulation
                    </a>
                  )}
                </div>
              </div>

              {/* FILES REPOSITORY */}
              <div className="pf-files-section">
                <div className="pf-files-header">
                  <h3>
                    <FaFolderOpen /> Downloadable Project Assets (
                    {activeProject.files ? activeProject.files.length : 0})
                  </h3>
                  <span className="pf-files-subtitle">
                    Free, instant access to schematics, code, BOMs, and CAD archives.
                  </span>
                </div>

                {!activeProject.files || activeProject.files.length === 0 ? (
                  <div className="pf-no-files-notice">
                    No files have been uploaded for this project yet. Please check back soon!
                  </div>
                ) : (
                  <div className="pf-files-list">
                    {activeProject.files.map((file) => (
                      <div key={file.id} className="pf-file-row">
                        <div className="pf-file-icon-box">
                          {getFileIcon(file.file_type, file.file_name)}
                        </div>

                        <div className="pf-file-details">
                          <div className="pf-file-title-row">
                            <span className="pf-file-name">{file.file_name}</span>
                            <span className="pf-file-type-badge">{file.file_type || "FILE"}</span>
                          </div>
                          {file.description && (
                            <p className="pf-file-description">{file.description}</p>
                          )}
                          <div className="pf-file-meta">
                            {file.file_size && <span className="meta-size">{file.file_size}</span>}
                            <span className="meta-dot">•</span>
                            <span className="meta-downloads">
                              <FaDownload style={{ fontSize: "10px" }} /> {file.download_count || 0} downloads
                            </span>
                          </div>
                        </div>

                        <div className="pf-file-actions">
                          {file.file_url && (file.file_type === "PDF" || file.file_type === "Image") && (
                            <a
                              href={file.file_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="pf-file-btn pf-preview-btn"
                              title="Preview in new tab"
                            >
                              <FaEye /> Preview
                            </a>
                          )}
                          <button
                            className="pf-file-btn pf-download-btn"
                            onClick={(e) => handleDownload(e, file)}
                          >
                            <FaDownload /> Download
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />

      {/* PAGE SPECIFIC STYLES */}
      <style>{`
        .project-files-page {
          background: #090d16;
          min-height: 100vh;
          color: #f1f5f9;
          font-family: 'Outfit', sans-serif;
        }

        /* HERO */
        .pf-hero {
          padding: 120px 0 50px 0;
          background: radial-gradient(circle at 50% 20%, rgba(6, 182, 212, 0.15) 0%, rgba(9, 13, 22, 1) 70%);
          border-bottom: 1px solid rgba(255, 255, 255, 0.07);
          text-align: center;
        }

        .pf-hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 16px;
          border-radius: 999px;
          background: rgba(6, 182, 212, 0.12);
          border: 1px solid rgba(6, 182, 212, 0.35);
          color: #22d3ee;
          font-size: 0.85rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 16px;
        }

        .pf-hero-title {
          font-size: 2.8rem;
          font-weight: 800;
          line-height: 1.2;
          margin-bottom: 16px;
          color: #ffffff;
        }

        .highlight-text {
          background: linear-gradient(135deg, #22d3ee 0%, #38bdf8 50%, #818cf8 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .pf-hero-desc {
          font-size: 1.1rem;
          color: #94a3b8;
          max-width: 760px;
          margin: 0 auto 35px auto;
          line-height: 1.6;
        }

        /* SEARCH BAR */
        .pf-search-bar-wrap {
          max-width: 680px;
          margin: 0 auto 30px auto;
        }

        .pf-search-box {
          position: relative;
          display: flex;
          align-items: center;
          background: rgba(30, 41, 59, 0.85);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 14px;
          padding: 6px 16px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
          transition: all 0.3s ease;
        }

        .pf-search-box:focus-within {
          border-color: #22d3ee;
          box-shadow: 0 0 25px rgba(6, 182, 212, 0.3);
        }

        .pf-search-icon {
          color: #94a3b8;
          font-size: 1.1rem;
          margin-right: 12px;
        }

        .pf-search-box input {
          flex: 1;
          background: transparent;
          border: none;
          outline: none;
          color: #fff;
          font-size: 1rem;
          padding: 8px 0;
          font-family: inherit;
        }

        .pf-clear-search {
          background: transparent;
          border: none;
          color: #94a3b8;
          cursor: pointer;
          font-size: 0.9rem;
          padding: 4px;
        }

        /* FILTERS */
        .pf-filter-group {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-bottom: 14px;
          flex-wrap: wrap;
        }

        .pf-filter-label {
          font-size: 0.85rem;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .pf-chips-list {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          justify-content: center;
        }

        .pf-chip {
          padding: 6px 14px;
          border-radius: 8px;
          font-size: 0.85rem;
          font-weight: 500;
          background: rgba(30, 41, 59, 0.6);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: #cbd5e1;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .pf-chip:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #fff;
        }

        .pf-chip.active {
          background: #0284c7;
          border-color: #38bdf8;
          color: #fff;
          font-weight: 600;
          box-shadow: 0 2px 10px rgba(2, 132, 199, 0.4);
        }

        /* CONTENT SECTION */
        .pf-content-section {
          padding: 50px 0 100px 0;
        }

        .pf-results-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          color: #94a3b8;
          font-size: 0.95rem;
        }

        /* GRID */
        .pf-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
          gap: 28px;
        }

        /* CARD */
        .pf-card {
          background: rgba(15, 23, 42, 0.75);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          position: relative;
          backdrop-filter: blur(8px);
        }

        .pf-card:hover {
          transform: translateY(-6px);
          border-color: rgba(6, 182, 212, 0.4);
          box-shadow: 0 20px 35px -10px rgba(0, 0, 0, 0.6), 0 0 20px rgba(6, 182, 212, 0.15);
        }

        .pf-card-media {
          position: relative;
          height: 200px;
          background: #0f172a;
          overflow: hidden;
        }

        .pf-card-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s ease;
        }

        .pf-card:hover .pf-card-img {
          transform: scale(1.05);
        }

        .pf-card-placeholder {
          height: 100%;
          background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 8px;
        }

        .placeholder-cat {
          font-size: 1.1rem;
          font-weight: 700;
          color: #38bdf8;
        }

        .placeholder-logo {
          font-size: 0.8rem;
          letter-spacing: 2px;
          color: #64748b;
          font-weight: 800;
        }

        .pf-card-badges {
          position: absolute;
          top: 14px;
          left: 14px;
          display: flex;
          gap: 8px;
          z-index: 2;
        }

        .pf-badge {
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          backdrop-filter: blur(8px);
        }

        .pf-badge-cat {
          background: rgba(14, 165, 233, 0.85);
          color: #fff;
        }

        .pf-badge-status {
          background: rgba(16, 185, 129, 0.85);
          color: #fff;
        }

        .pf-badge-youtube {
          position: absolute;
          bottom: 12px;
          right: 12px;
          background: rgba(220, 38, 38, 0.9);
          color: #fff;
          font-size: 0.75rem;
          font-weight: 600;
          padding: 4px 10px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          gap: 5px;
          z-index: 2;
        }

        .pf-card-body {
          padding: 22px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .pf-card-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: #ffffff;
          margin-bottom: 10px;
          line-height: 1.35;
        }

        .pf-card-desc {
          font-size: 0.9rem;
          color: #94a3b8;
          line-height: 1.5;
          margin-bottom: 18px;
          flex: 1;
        }

        .pf-files-preview {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-bottom: 18px;
        }

        .pf-file-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.08);
          padding: 3px 8px;
          border-radius: 6px;
          font-size: 0.75rem;
          color: #cbd5e1;
        }

        .pf-file-pill-more {
          background: rgba(6, 182, 212, 0.1);
          color: #22d3ee;
          padding: 3px 8px;
          border-radius: 6px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .pf-no-files {
          font-size: 0.8rem;
          color: #64748b;
          font-style: italic;
        }

        .pf-card-footer {
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          padding-top: 14px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .pf-stats-group {
          display: flex;
          gap: 12px;
        }

        .pf-stat {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 0.8rem;
          color: #94a3b8;
        }

        .pf-btn-explore {
          background: transparent;
          border: 1px solid rgba(6, 182, 212, 0.4);
          color: #38bdf8;
          padding: 6px 14px;
          border-radius: 8px;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .pf-btn-explore:hover {
          background: #0284c7;
          border-color: #0284c7;
          color: #fff;
        }

        /* MODAL */
        .pf-modal-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(3, 7, 18, 0.8);
          backdrop-filter: blur(10px);
          z-index: 2000;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
        }

        .pf-modal-container {
          background: #0f172a;
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 20px;
          width: 100%;
          max-width: 860px;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 25px 60px rgba(0, 0, 0, 0.8);
          display: flex;
          flex-direction: column;
        }

        .pf-modal-header {
          padding: 24px 28px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
          position: sticky;
          top: 0;
          background: rgba(15, 23, 42, 0.95);
          backdrop-filter: blur(10px);
          z-index: 10;
        }

        .pf-modal-tags {
          display: flex;
          gap: 8px;
          margin-bottom: 8px;
        }

        .pf-modal-header h2 {
          font-size: 1.5rem;
          font-weight: 700;
          color: #fff;
          margin: 0;
        }

        .pf-modal-actions {
          display: flex;
          gap: 10px;
        }

        .pf-icon-btn, .pf-close-btn {
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: #cbd5e1;
          width: 36px;
          height: 36px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
        }

        .pf-icon-btn:hover, .pf-close-btn:hover {
          background: rgba(255, 255, 255, 0.15);
          color: #fff;
        }

        .pf-modal-body {
          padding: 28px;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        /* VIDEO EMBED */
        .pf-video-section {
          border-radius: 14px;
          overflow: hidden;
          background: #020617;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .pf-video-container {
          position: relative;
          padding-bottom: 56.25%;
          height: 0;
        }

        .pf-video-container iframe {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          border: 0;
        }

        .pf-video-caption {
          padding: 10px 16px;
          background: rgba(255, 255, 255, 0.02);
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.85rem;
          color: #94a3b8;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
        }

        .pf-yt-link {
          color: #38bdf8;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-weight: 500;
        }

        /* OVERVIEW CARD */
        .pf-overview-card {
          background: rgba(30, 41, 59, 0.4);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 14px;
          padding: 20px;
        }

        .pf-overview-card h3 {
          font-size: 1.1rem;
          color: #f1f5f9;
          margin-bottom: 10px;
        }

        .pf-full-desc {
          font-size: 0.95rem;
          color: #cbd5e1;
          line-height: 1.6;
          margin-bottom: 16px;
          white-space: pre-line;
        }

        .pf-ext-links {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .pf-ext-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 14px;
          border-radius: 8px;
          font-size: 0.85rem;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.2s;
        }

        .pf-ext-btn.github {
          background: #1e293b;
          border: 1px solid rgba(255, 255, 255, 0.15);
          color: #fff;
        }

        .pf-ext-btn.github:hover {
          background: #334155;
        }

        .pf-ext-btn.demo {
          background: rgba(6, 182, 212, 0.15);
          border: 1px solid rgba(6, 182, 212, 0.4);
          color: #22d3ee;
        }

        .pf-ext-btn.demo:hover {
          background: #0284c7;
          color: #fff;
        }

        /* FILES SECTION */
        .pf-files-section {
          background: rgba(15, 23, 42, 0.6);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          padding: 22px;
        }

        .pf-files-header {
          margin-bottom: 18px;
        }

        .pf-files-header h3 {
          font-size: 1.15rem;
          color: #fff;
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 4px;
        }

        .pf-files-subtitle {
          font-size: 0.85rem;
          color: #94a3b8;
        }

        .pf-files-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .pf-file-row {
          background: rgba(30, 41, 59, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.07);
          border-radius: 12px;
          padding: 14px 18px;
          display: flex;
          align-items: center;
          gap: 16px;
          transition: all 0.2s ease;
        }

        .pf-file-row:hover {
          background: rgba(30, 41, 59, 0.8);
          border-color: rgba(6, 182, 212, 0.3);
        }

        .pf-file-icon-box {
          font-size: 1.8rem;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.04);
          flex-shrink: 0;
        }

        .pf-file-details {
          flex: 1;
          min-width: 0;
        }

        .pf-file-title-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 3px;
        }

        .pf-file-name {
          font-size: 0.95rem;
          font-weight: 600;
          color: #f1f5f9;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .pf-file-type-badge {
          background: rgba(255, 255, 255, 0.08);
          color: #94a3b8;
          font-size: 0.7rem;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: 4px;
          text-transform: uppercase;
        }

        .pf-file-description {
          font-size: 0.85rem;
          color: #94a3b8;
          margin-bottom: 4px;
        }

        .pf-file-meta {
          font-size: 0.75rem;
          color: #64748b;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .pf-file-actions {
          display: flex;
          gap: 8px;
          flex-shrink: 0;
        }

        .pf-file-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 14px;
          border-radius: 8px;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          text-decoration: none;
        }

        .pf-preview-btn {
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.12);
          color: #cbd5e1;
        }

        .pf-preview-btn:hover {
          background: rgba(255, 255, 255, 0.15);
          color: #fff;
        }

        .pf-download-btn {
          background: #0284c7;
          border: 1px solid #38bdf8;
          color: #fff;
          box-shadow: 0 2px 8px rgba(2, 132, 199, 0.3);
        }

        .pf-download-btn:hover {
          background: #0369a1;
          box-shadow: 0 4px 14px rgba(2, 132, 199, 0.5);
          transform: translateY(-1px);
        }

        .pf-no-files-notice {
          padding: 20px;
          text-align: center;
          color: #94a3b8;
          font-size: 0.9rem;
          background: rgba(255, 255, 255, 0.02);
          border-radius: 10px;
        }

        /* EMPTY STATE & LOADER */
        .pf-empty-state, .pf-loader-wrap {
          text-align: center;
          padding: 80px 20px;
          color: #94a3b8;
        }

        .pf-empty-icon {
          font-size: 3rem;
          color: #334155;
          margin-bottom: 16px;
        }

        .pf-empty-state h3 {
          font-size: 1.4rem;
          color: #cbd5e1;
          margin-bottom: 8px;
        }

        .pf-spinner {
          width: 44px;
          height: 44px;
          border: 3px solid rgba(6, 182, 212, 0.2);
          border-top-color: #22d3ee;
          border-radius: 50%;
          animation: pf-spin 0.8s linear infinite;
          margin: 0 auto 16px auto;
        }

        @keyframes pf-spin {
          to { transform: rotate(360deg); }
        }

        /* RESPONSIVE */
        @media (max-width: 768px) {
          .pf-hero { padding: 90px 15px 40px 15px; }
          .pf-hero-title { font-size: 2rem; }
          .pf-grid { grid-template-columns: 1fr; }
          .pf-modal-container { max-height: 95vh; margin: 10px; }
          .pf-modal-body { padding: 16px; }
          .pf-file-row { flex-direction: column; align-items: flex-start; }
          .pf-file-actions { width: 100%; justify-content: flex-end; margin-top: 8px; }
        }
      `}</style>
    </div>
  );
}
