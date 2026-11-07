import React, { useState, useEffect } from "react";
import API from "../../api/axios";
import { toast } from "react-toastify";
import ModernLoader from "../../components/ModernLoader";
import { getImageUrl, getApiBaseUrl } from "../../utils/imageUtils";
import {
  FaPlus,
  FaTrash,
  FaEdit,
  FaFolderOpen,
  FaYoutube,
  FaUpload,
  FaDownload,
  FaFilePdf,
  FaFileExcel,
  FaFileWord,
  FaFileCode,
  FaFileArchive,
  FaFileAlt,
  FaCube,
  FaTimes,
  FaSearch
} from "react-icons/fa";

// File icon helper
function getFileIcon(fileType, fileName = "") {
  const type = (fileType || "").toUpperCase();
  const ext = (fileName.split(".").pop() || "").toLowerCase();

  if (type === "PDF" || ext === "pdf") return <FaFilePdf style={{ color: "#ef4444" }} />;
  if (type === "EXCEL" || ["xlsx", "xls", "csv", "ods"].includes(ext)) return <FaFileExcel style={{ color: "#10b981" }} />;
  if (type === "WORD" || ["docx", "doc", "odt", "rtf"].includes(ext)) return <FaFileWord style={{ color: "#3b82f6" }} />;
  if (type === "CODE" || ["py", "ino", "c", "cpp", "h", "js", "ts", "json", "html", "css", "txt"].includes(ext)) return <FaFileCode style={{ color: "#8b5cf6" }} />;
  if (type === "ZIP" || ["zip", "rar", "7z", "tar", "gz"].includes(ext)) return <FaFileArchive style={{ color: "#f59e0b" }} />;
  if (type === "CAD" || ["stl", "step", "stp", "obj"].includes(ext)) return <FaCube style={{ color: "#06b6d4" }} />;
  return <FaFileAlt style={{ color: "#94a3b8" }} />;
}

export default function AdminProjectFiles() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Modals state
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [projectForm, setProjectForm] = useState({
    title: "",
    category: "Robotics",
    description: "",
    youtube_url: "",
    github_url: "",
    live_demo_url: "",
    status: "Completed",
    is_featured: false,
    cover_image: null,
    initial_files: []
  });

  // Manage Files Modal
  const [showFilesModal, setShowFilesModal] = useState(false);
  const [activeProjectForFiles, setActiveProjectForFiles] = useState(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [newFileState, setNewFileState] = useState({
    files: [],
    file_name: "",
    description: ""
  });

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await API.get("/api/projects/showcase/");
      setProjects(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Failed to load projects", err);
      toast.error("Failed to load projects");
      setLoading(false);
    }
  };

  // Open Create Modal
  const handleOpenCreate = () => {
    setIsEditing(false);
    setEditingId(null);
    setProjectForm({
      title: "",
      category: "Robotics",
      description: "",
      youtube_url: "",
      github_url: "",
      live_demo_url: "",
      status: "Completed",
      is_featured: false,
      cover_image: null,
      initial_files: []
    });
    setShowProjectModal(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (project) => {
    setIsEditing(true);
    setEditingId(project.id);
    setProjectForm({
      title: project.title,
      category: project.category || "Robotics",
      description: project.description || "",
      youtube_url: project.youtube_url || "",
      github_url: project.github_url || "",
      live_demo_url: project.live_demo_url || "",
      status: project.status || "Completed",
      is_featured: project.is_featured || false,
      cover_image: null,
      initial_files: []
    });
    setShowProjectModal(true);
  };

  // Submit Project (Create or Edit)
  const handleSubmitProject = async (e) => {
    e.preventDefault();
    if (!projectForm.title.trim()) {
      toast.error("Project title is required");
      return;
    }

    const formData = new FormData();
    formData.append("title", projectForm.title);
    formData.append("category", projectForm.category);
    formData.append("description", projectForm.description);
    if (projectForm.youtube_url) formData.append("youtube_url", projectForm.youtube_url);
    if (projectForm.github_url) formData.append("github_url", projectForm.github_url);
    if (projectForm.live_demo_url) formData.append("live_demo_url", projectForm.live_demo_url);
    formData.append("status", projectForm.status);
    formData.append("is_featured", projectForm.is_featured ? "true" : "false");

    if (projectForm.cover_image) {
      formData.append("cover_image", projectForm.cover_image);
    }

    if (projectForm.initial_files && projectForm.initial_files.length > 0) {
      Array.from(projectForm.initial_files).forEach((file) => {
        formData.append("uploaded_files", file);
      });
    }

    try {
      if (isEditing) {
        await API.patch(`/api/projects/showcase/${editingId}/`, formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        toast.success("Project updated successfully!");
      } else {
        await API.post("/api/projects/showcase/", formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        toast.success("Project created with files successfully!");
      }
      setShowProjectModal(false);
      fetchProjects();
    } catch (err) {
      console.error(err);
      toast.error("Operation failed. Check inputs.");
    }
  };

  // Delete Project
  const handleDeleteProject = async (project) => {
    if (window.confirm(`Are you sure you want to delete "${project.title}" and all its attached files?`)) {
      try {
        await API.delete(`/api/projects/showcase/${project.id}/`);
        toast.success("Project and files deleted!");
        fetchProjects();
      } catch (err) {
        console.error(err);
        toast.error("Failed to delete project");
      }
    }
  };

  // Open Manage Files Modal
  const handleOpenManageFiles = (project) => {
    setActiveProjectForFiles(project);
    setNewFileState({ files: [], file_name: "", description: "" });
    setShowFilesModal(true);
  };

  // Upload Additional File(s)
  const handleUploadAdditionalFiles = async (e) => {
    e.preventDefault();
    if (!newFileState.files || newFileState.files.length === 0) {
      toast.error("Please select a file to upload");
      return;
    }

    setUploadingFile(true);
    const formData = new FormData();
    Array.from(newFileState.files).forEach((f) => {
      formData.append("uploaded_files", f);
    });

    if (newFileState.file_name) formData.append("file_name", newFileState.file_name);
    if (newFileState.description) formData.append("description", newFileState.description);

    try {
      await API.post(`/api/projects/showcase/${activeProjectForFiles.id}/files/`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      toast.success("File(s) uploaded successfully!");
      setNewFileState({ files: [], file_name: "", description: "" });
      
      // Refresh current project files
      const updated = await API.get(`/api/projects/showcase/${activeProjectForFiles.id}/`);
      setActiveProjectForFiles(updated.data);
      fetchProjects();
    } catch (err) {
      console.error(err);
      toast.error("File upload failed");
    } finally {
      setUploadingFile(false);
    }
  };

  // Delete File
  const handleDeleteFile = async (fileId) => {
    if (window.confirm("Delete this file permanently?")) {
      try {
        await API.delete(`/api/projects/files/${fileId}/`);
        toast.success("File deleted successfully");
        // Update local modal state
        setActiveProjectForFiles((prev) => ({
          ...prev,
          files: prev.files.filter((f) => f.id !== fileId)
        }));
        fetchProjects();
      } catch (err) {
        console.error(err);
        toast.error("Failed to delete file");
      }
    }
  };

  if (loading) return <ModernLoader />;

  // Quick stats
  const totalFiles = projects.reduce((acc, p) => acc + (p.files ? p.files.length : 0), 0);
  const totalDownloads = projects.reduce(
    (acc, p) => acc + (p.files ? p.files.reduce((fa, f) => fa + (f.download_count || 0), 0) : 0),
    0
  );
  const totalVideos = projects.filter((p) => p.youtube_url).length;

  // Filtered
  const filtered = projects.filter(
    (p) =>
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="admin-project-files">
      {/* HEADER */}
      <div className="apf-header">
        <div>
          <h2>Manage Project Blueprints &amp; Files</h2>
          <p className="apf-subtitle">
            Upload schematics (PDF), firmware, Excel sheets, ZIP packages, CAD models, and YouTube video demos.
          </p>
        </div>
        <button className="apf-add-btn" onClick={handleOpenCreate}>
          <FaPlus /> Add New Project
        </button>
      </div>

      {/* STATS CARDS */}
      <div className="apf-stats-grid">
        <div className="apf-stat-card">
          <div className="apf-stat-icon" style={{ background: "rgba(6, 182, 212, 0.15)", color: "#06b6d4" }}>
            <FaFolderOpen />
          </div>
          <div>
            <div className="apf-stat-val">{projects.length}</div>
            <div className="apf-stat-lbl">Active Projects</div>
          </div>
        </div>

        <div className="apf-stat-card">
          <div className="apf-stat-icon" style={{ background: "rgba(16, 185, 129, 0.15)", color: "#10b981" }}>
            <FaUpload />
          </div>
          <div>
            <div className="apf-stat-val">{totalFiles}</div>
            <div className="apf-stat-lbl">Files Hosted</div>
          </div>
        </div>

        <div className="apf-stat-card">
          <div className="apf-stat-icon" style={{ background: "rgba(245, 158, 11, 0.15)", color: "#f59e0b" }}>
            <FaDownload />
          </div>
          <div>
            <div className="apf-stat-val">{totalDownloads}</div>
            <div className="apf-stat-lbl">Total Downloads</div>
          </div>
        </div>

        <div className="apf-stat-card">
          <div className="apf-stat-icon" style={{ background: "rgba(239, 68, 68, 0.15)", color: "#ef4444" }}>
            <FaYoutube />
          </div>
          <div>
            <div className="apf-stat-val">{totalVideos}</div>
            <div className="apf-stat-lbl">Video Demos</div>
          </div>
        </div>
      </div>

      {/* SEARCH BAR */}
      <div className="apf-search-row">
        <div className="apf-search-input-wrap">
          <FaSearch className="apf-search-icon" />
          <input
            type="text"
            placeholder="Search projects by title or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* PROJECTS TABLE */}
      <div className="apf-table-container">
        <table className="apf-table">
          <thead>
            <tr>
              <th>Cover</th>
              <th>Project Title</th>
              <th>Category</th>
              <th>Files Attached</th>
              <th>Downloads</th>
              <th>YouTube Link</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>
                  No projects found. Click "Add New Project" to create one.
                </td>
              </tr>
            ) : (
              filtered.map((proj) => {
                const projDownloads = (proj.files || []).reduce((acc, f) => acc + (f.download_count || 0), 0);
                return (
                  <tr key={proj.id}>
                    <td>
                      {proj.cover_image_url || proj.cover_image ? (
                        <img
                          src={getImageUrl(proj.cover_image_url || proj.cover_image)}
                          alt={proj.title}
                          className="apf-table-img"
                        />
                      ) : (
                        <div className="apf-table-placeholder">MEKARO</div>
                      )}
                    </td>
                    <td>
                      <strong>{proj.title}</strong>
                      <div className="apf-date-sub">
                        {new Date(proj.created_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td>
                      <span className="apf-cat-badge">{proj.category}</span>
                    </td>
                    <td>
                      <button
                        className="apf-files-btn"
                        onClick={() => handleOpenManageFiles(proj)}
                        title="Click to view & add files"
                      >
                        <FaFolderOpen /> {proj.files ? proj.files.length : 0} Files
                      </button>
                    </td>
                    <td>
                      <span className="apf-downloads-count">{projDownloads}</span>
                    </td>
                    <td>
                      {proj.youtube_url ? (
                        <a
                          href={proj.youtube_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="apf-yt-badge"
                        >
                          <FaYoutube /> Demo Link
                        </a>
                      ) : (
                        <span style={{ color: "#64748b", fontSize: "0.85rem" }}>None</span>
                      )}
                    </td>
                    <td>
                      <span className={`apf-status-pill ${proj.status.toLowerCase().replace(" ", "-")}`}>
                        {proj.status}
                      </span>
                    </td>
                    <td>
                      <div className="apf-action-btns">
                        <button
                          className="apf-act-btn edit"
                          onClick={() => handleOpenEdit(proj)}
                          title="Edit Project"
                        >
                          <FaEdit />
                        </button>
                        <button
                          className="apf-act-btn files"
                          onClick={() => handleOpenManageFiles(proj)}
                          title="Manage Files"
                        >
                          <FaUpload />
                        </button>
                        <button
                          className="apf-act-btn delete"
                          onClick={() => handleDeleteProject(proj)}
                          title="Delete Project"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL 1: CREATE / EDIT PROJECT */}
      {showProjectModal && (
        <div className="apf-modal-backdrop" onClick={() => setShowProjectModal(false)}>
          <div className="apf-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="apf-modal-hdr">
              <h3>{isEditing ? "Edit Project" : "Create New Mekaro Project"}</h3>
              <button className="apf-modal-close" onClick={() => setShowProjectModal(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmitProject} className="apf-modal-form">
              <div className="form-group">
                <label>Project Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Autonomous ROS2 Navigation Rover"
                  value={projectForm.title}
                  onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={projectForm.category}
                    onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value })}
                  >
                    <option value="Robotics">Robotics</option>
                    <option value="IoT / Embedded">IoT / Embedded</option>
                    <option value="Drone / UAV">Drone / UAV</option>
                    <option value="PCB Design">PCB Design</option>
                    <option value="Automation">Automation</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Status</label>
                  <select
                    value={projectForm.status}
                    onChange={(e) => setProjectForm({ ...projectForm, status: e.target.value })}
                  >
                    <option value="Completed">Completed</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Open Source">Open Source</option>
                    <option value="Featured">Featured</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Project Description &amp; Technical Details</label>
                <textarea
                  rows="4"
                  placeholder="Describe the hardware architecture, firmware, features, and components..."
                  value={projectForm.description}
                  onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                ></textarea>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>
                    <FaYoutube style={{ color: "#ef4444" }} /> YouTube Video Link (Optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={projectForm.youtube_url}
                    onChange={(e) => setProjectForm({ ...projectForm, youtube_url: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>GitHub Repository URL (Optional)</label>
                  <input
                    type="url"
                    placeholder="https://github.com/..."
                    value={projectForm.github_url}
                    onChange={(e) => setProjectForm({ ...projectForm, github_url: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Live Demo or Simulation URL (Optional)</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={projectForm.live_demo_url}
                  onChange={(e) => setProjectForm({ ...projectForm, live_demo_url: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Cover Image (Optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setProjectForm({ ...projectForm, cover_image: e.target.files[0] })}
                />
              </div>

              {!isEditing && (
                <div className="form-group">
                  <label>
                    Attach Initial Files (PDFs, Code, Excel, ZIP, CAD, etc.)
                  </label>
                  <input
                    type="file"
                    multiple
                    onChange={(e) => setProjectForm({ ...projectForm, initial_files: e.target.files })}
                  />
                  <small style={{ color: "var(--text-muted)", marginTop: "4px", display: "block" }}>
                    You can select multiple files at once. You can also add or delete files later.
                  </small>
                </div>
              )}

              <div className="apf-modal-footer">
                <button
                  type="button"
                  className="apf-btn-cancel"
                  onClick={() => setShowProjectModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="apf-btn-submit">
                  {isEditing ? "Update Project" : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: MANAGE FILES FOR PROJECT */}
      {showFilesModal && activeProjectForFiles && (
        <div className="apf-modal-backdrop" onClick={() => setShowFilesModal(false)}>
          <div className="apf-modal-box large" onClick={(e) => e.stopPropagation()}>
            <div className="apf-modal-hdr">
              <div>
                <h3>Manage Files for "{activeProjectForFiles.title}"</h3>
                <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                  Upload PDFs, code files (.ino, .py, .cpp), Excel BOMs, 3D CAD (.stl), or ZIP archives.
                </span>
              </div>
              <button className="apf-modal-close" onClick={() => setShowFilesModal(false)}>
                <FaTimes />
              </button>
            </div>

            <div className="apf-modal-body">
              {/* UPLOAD NEW FILE FORM */}
              <div className="apf-upload-box">
                <h4>
                  <FaUpload /> Upload New File(s)
                </h4>
                <form onSubmit={handleUploadAdditionalFiles}>
                  <div className="form-row">
                    <div className="form-group" style={{ flex: 1.5 }}>
                      <label>Select File(s) *</label>
                      <input
                        type="file"
                        required
                        multiple
                        onChange={(e) => setNewFileState({ ...newFileState, files: e.target.files })}
                      />
                    </div>
                    <div className="form-group" style={{ flex: 1 }}>
                      <label>Custom Display Name (Optional)</label>
                      <input
                        type="text"
                        placeholder="e.g. Motor Driver Schematic PDF"
                        value={newFileState.file_name}
                        onChange={(e) => setNewFileState({ ...newFileState, file_name: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Description / Notes for Users (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. Pinout diagrams and power supply wiring instructions."
                      value={newFileState.description}
                      onChange={(e) => setNewFileState({ ...newFileState, description: e.target.value })}
                    />
                  </div>

                  <button
                    type="submit"
                    className="apf-btn-submit"
                    disabled={uploadingFile}
                    style={{ alignSelf: "flex-start" }}
                  >
                    {uploadingFile ? "Uploading..." : "Upload File(s)"}
                  </button>
                </form>
              </div>

              {/* LIST OF EXISTING FILES */}
              <div className="apf-existing-files">
                <h4>
                  Current Attached Files ({activeProjectForFiles.files ? activeProjectForFiles.files.length : 0})
                </h4>

                {!activeProjectForFiles.files || activeProjectForFiles.files.length === 0 ? (
                  <p style={{ color: "var(--text-muted)", padding: "20px 0" }}>
                    No files attached yet. Use the form above to upload files.
                  </p>
                ) : (
                  <table className="apf-table">
                    <thead>
                      <tr>
                        <th>Type</th>
                        <th>File Name</th>
                        <th>Size</th>
                        <th>Downloads</th>
                        <th>Uploaded</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeProjectForFiles.files.map((file) => (
                        <tr key={file.id}>
                          <td style={{ fontSize: "1.4rem" }}>
                            {getFileIcon(file.file_type, file.file_name)}
                          </td>
                          <td>
                            <strong>{file.file_name}</strong>
                            {file.description && (
                              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                                {file.description}
                              </div>
                            )}
                          </td>
                          <td>{file.file_size || "—"}</td>
                          <td>
                            <span className="apf-downloads-count">{file.download_count || 0}</span>
                          </td>
                          <td style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                            {new Date(file.uploaded_at).toLocaleDateString()}
                          </td>
                          <td>
                            <div className="apf-action-btns">
                              <a
                                href={`${getApiBaseUrl()}/api/projects/files/${file.id}/download/`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="apf-act-btn edit"
                                title="Download / Test file"
                              >
                                <FaDownload />
                              </a>
                              <button
                                className="apf-act-btn delete"
                                onClick={() => handleDeleteFile(file.id)}
                                title="Delete File"
                              >
                                <FaTrash />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* COMPONENT STYLES */}
      <style>{`
        .admin-project-files {
          color: var(--text-main);
          font-family: 'Outfit', sans-serif;
        }

        .apf-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .apf-header h2 {
          font-size: 1.8rem;
          font-weight: 800;
          color: #fff;
          margin-bottom: 4px;
        }

        .apf-subtitle {
          color: var(--text-muted);
          font-size: 0.95rem;
        }

        .apf-add-btn {
          background: var(--primary);
          color: #000;
          border: none;
          padding: 10px 20px;
          border-radius: 10px;
          font-weight: 700;
          font-size: 0.95rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s;
        }

        .apf-add-btn:hover {
          box-shadow: 0 0 15px var(--primary-glow);
          transform: translateY(-2px);
        }

        /* STATS */
        .apf-stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 18px;
          margin-bottom: 28px;
        }

        .apf-stat-card {
          background: var(--bg-card);
          border: 1px solid var(--glass-border);
          border-radius: 14px;
          padding: 18px;
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .apf-stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.4rem;
        }

        .apf-stat-val {
          font-size: 1.6rem;
          font-weight: 800;
          color: #fff;
        }

        .apf-stat-lbl {
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        /* SEARCH */
        .apf-search-row {
          margin-bottom: 20px;
        }

        .apf-search-input-wrap {
          position: relative;
          max-width: 420px;
        }

        .apf-search-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
        }

        .apf-search-input-wrap input {
          width: 100%;
          background: var(--bg-card);
          border: 1px solid var(--glass-border);
          border-radius: 10px;
          padding: 10px 14px 10px 38px;
          color: #fff;
          font-size: 0.9rem;
          font-family: inherit;
        }

        /* TABLE */
        .apf-table-container {
          background: var(--bg-card);
          border: 1px solid var(--glass-border);
          border-radius: 14px;
          overflow-x: auto;
        }

        .apf-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 0.9rem;
        }

        .apf-table thead tr {
          background: rgba(255, 255, 255, 0.04);
          border-bottom: 1px solid var(--glass-border);
        }

        .apf-table th {
          padding: 14px 16px;
          font-weight: 600;
          color: var(--text-muted);
        }

        .apf-table td {
          padding: 14px 16px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          vertical-align: middle;
        }

        .apf-table-img {
          width: 52px;
          height: 38px;
          object-fit: cover;
          border-radius: 6px;
        }

        .apf-table-placeholder {
          width: 52px;
          height: 38px;
          border-radius: 6px;
          background: #1e293b;
          color: #64748b;
          font-size: 0.65rem;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .apf-date-sub {
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .apf-cat-badge {
          background: rgba(6, 182, 212, 0.12);
          color: #22d3ee;
          padding: 3px 8px;
          border-radius: 6px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .apf-files-btn {
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.12);
          color: #cbd5e1;
          padding: 5px 10px;
          border-radius: 6px;
          font-size: 0.8rem;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s;
        }

        .apf-files-btn:hover {
          background: rgba(6, 182, 212, 0.2);
          color: #22d3ee;
          border-color: #22d3ee;
        }

        .apf-downloads-count {
          background: rgba(16, 185, 129, 0.12);
          color: #10b981;
          padding: 3px 8px;
          border-radius: 6px;
          font-weight: 700;
        }

        .apf-yt-badge {
          color: #ef4444;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-weight: 600;
        }

        .apf-status-pill {
          padding: 3px 8px;
          border-radius: 6px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
        }

        .apf-status-pill.completed { background: rgba(16, 185, 129, 0.2); color: #10b981; }
        .apf-status-pill.in-progress { background: rgba(245, 158, 11, 0.2); color: #f59e0b; }
        .apf-status-pill.open-source { background: rgba(139, 92, 246, 0.2); color: #8b5cf6; }
        .apf-status-pill.featured { background: rgba(6, 182, 212, 0.2); color: #06b6d4; }

        .apf-action-btns {
          display: flex;
          gap: 8px;
        }

        .apf-act-btn {
          width: 32px;
          height: 32px;
          border-radius: 6px;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
          text-decoration: none;
        }

        .apf-act-btn.edit { background: rgba(6, 182, 212, 0.15); color: #06b6d4; }
        .apf-act-btn.files { background: rgba(16, 185, 129, 0.15); color: #10b981; }
        .apf-act-btn.delete { background: rgba(239, 68, 68, 0.15); color: #ef4444; }

        .apf-act-btn:hover { filter: brightness(1.3); }

        /* MODAL STYLES */
        .apf-modal-backdrop {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(0, 0, 0, 0.75);
          backdrop-filter: blur(6px);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .apf-modal-box {
          background: #0f172a;
          border: 1px solid var(--glass-border);
          border-radius: 16px;
          width: 100%;
          max-width: 650px;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 50px rgba(0,0,0,0.8);
        }

        .apf-modal-box.large {
          max-width: 820px;
        }

        .apf-modal-hdr {
          padding: 20px 24px;
          border-bottom: 1px solid var(--glass-border);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .apf-modal-hdr h3 {
          margin: 0;
          color: #fff;
          font-size: 1.3rem;
        }

        .apf-modal-close {
          background: transparent;
          border: none;
          color: var(--text-muted);
          font-size: 1.2rem;
          cursor: pointer;
        }

        .apf-modal-form, .apf-modal-body {
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .form-row {
          display: flex;
          gap: 16px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
          flex: 1;
        }

        .form-group label {
          font-size: 0.85rem;
          color: var(--text-muted);
          font-weight: 600;
        }

        .form-group input, .form-group select, .form-group textarea {
          background: #1e293b;
          border: 1px solid var(--glass-border);
          border-radius: 8px;
          padding: 10px 14px;
          color: #fff;
          font-size: 0.9rem;
          font-family: inherit;
        }

        .apf-modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 10px;
        }

        .apf-btn-cancel {
          background: transparent;
          border: 1px solid var(--glass-border);
          color: var(--text-muted);
          padding: 10px 18px;
          border-radius: 8px;
          cursor: pointer;
        }

        .apf-btn-submit {
          background: var(--primary);
          color: #000;
          font-weight: 700;
          border: none;
          padding: 10px 20px;
          border-radius: 8px;
          cursor: pointer;
        }

        .apf-upload-box {
          background: rgba(30, 41, 59, 0.4);
          border: 1px dashed rgba(6, 182, 212, 0.4);
          border-radius: 12px;
          padding: 18px;
        }

        .apf-upload-box h4 {
          margin-top: 0;
          margin-bottom: 12px;
          color: #22d3ee;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 1rem;
        }

        .apf-existing-files h4 {
          color: #fff;
          margin-bottom: 12px;
        }
      `}</style>
    </div>
  );
}
