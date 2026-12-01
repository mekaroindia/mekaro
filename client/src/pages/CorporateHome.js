import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaBars,
  FaChalkboardTeacher,
  FaCheckCircle,
  FaCogs,
  FaEnvelope,
  FaFlask,
  FaFolderOpen,
  FaGraduationCap,
  FaHandsHelping,
  FaLightbulb,
  FaMapMarkerAlt,
  FaMicrochip,
  FaNetworkWired,
  FaPhone,
  FaPlane,
  FaProjectDiagram,
  FaRobot,
  FaSchool,
  FaShieldAlt,
  FaShoppingBag,
  FaTimes,
  FaTools,
  FaUsers,
} from "react-icons/fa";
import { toast } from "react-toastify";
import API from "../api/axios";
import Footer from "../components/Footer";
import { coreTeam } from "../data/team";
import "./CorporateHome.css";

const FOUNDER_PHOTOS = {
  1: "/media/Coreteam/harish.jpg",
  2: "/media/Coreteam/kannan.jpg",
  3: "/media/Coreteam/hari.jpg",
  4: "/media/Coreteam/ash.jpg",
};

const PROGRAMS = [
  {
    icon: <FaMicrochip />,
    title: "Foundations of Electronics & Sensors",
    description:
      "Structured hands-on sessions introducing circuit principles, breadboarding, instrumentation, and sensor interfacing.",
    outcomes: [
      "Core electronics safety and component identification",
      "Analog & digital sensor reading labs",
      "Guided mini-builds for school learners",
    ],
  },
  {
    icon: <FaCogs />,
    title: "Autonomous Robotics & Mechatronics",
    description:
      "End-to-end mechanical assembly, motor control, and embedded logic for mobile robots and classroom robotics challenges.",
    outcomes: [
      "Motor drivers, actuators, and power budgeting",
      "Line-following and obstacle-avoidance logic",
      "Iterative testing and mechanical tuning",
    ],
  },
  {
    icon: <FaNetworkWired />,
    title: "Embedded Systems & IoT Automation",
    description:
      "Practical microcontroller programming and connected sensing modules bridging hardware prototypes with real telemetry.",
    outcomes: [
      "Arduino and wireless IoT node workflows",
      "Relay control and smart environment monitoring",
      "Clean firmware structure and debugging",
    ],
  },
  {
    icon: <FaPlane />,
    title: "Drone & UAV Engineering Fundamentals",
    description:
      "Modular exploration of multi-rotor propulsion, flight controller architecture, telemetry setup, and responsible flight practices.",
    outcomes: [
      "Frame, ESC, motor, and battery matching",
      "Sensor calibration and stability principles",
      "Supervised assembly and pre-flight checklists",
    ],
  },
  {
    icon: <FaTools />,
    title: "3D CAD & Rapid Prototyping",
    description:
      "From digital geometry to physical brackets, mounts, and enclosures using 3D printing and workbench tooling.",
    outcomes: [
      "Parametric CAD modeling for robotics parts",
      "3D printing setup, slicing, and tolerances",
      "Custom enclosure integration with electronics",
    ],
  },
  {
    icon: <FaProjectDiagram />,
    title: "Capstone Engineering & Innovation",
    description:
      "Mentored student problem-solving where teams scope a real problem, select hardware, build prototypes, and document results.",
    outcomes: [
      "Bill of materials planning and schematic review",
      "Hardware integration and fault isolation",
      "Technical presentation and showcase readiness",
    ],
  },
];

const PARTNERSHIPS = [
  {
    icon: <FaSchool />,
    title: "School STEM & Robotics Curriculum Tracks",
    description:
      "Structured term-wise and workshop-based modules tailored to student grade levels without overwhelming faculty schedules.",
    points: [
      "Progressive beginner-to-advanced learning path",
      "Practical session guides and structured activity plans",
      "Aligned component kits for individual or team benches",
    ],
  },
  {
    icon: <FaChalkboardTeacher />,
    title: "Campus Workshops & Bootcamps",
    description:
      "Focused single-day and multi-day hands-on technical workshops delivered directly with school and college teams.",
    points: [
      "Engineer-led practical facilitation",
      "Live troubleshooting and working prototype take-aways",
      "Custom syllabus based on institutional goals",
    ],
  },
  {
    icon: <FaUsers />,
    title: "Faculty Orientation & Mentor Enablement",
    description:
      "Dedicated training for teachers and lab coordinators so school teams can confidently run ongoing STEM sessions.",
    points: [
      "Hands-on equipment handling and safety briefing",
      "Experiment walkthroughs using reusable lab kits",
      "Direct technical guidance from Mekaro engineers",
    ],
  },
  {
    icon: <FaShoppingBag />,
    title: "Curated Hardware Kits & Replenishment",
    description:
      "Reliable sourcing of tested development boards, sensors, motors, batteries, and spare modules through the Mekaro Store.",
    points: [
      "Standardized kits eliminating mismatched components",
      "Pre-purchase component compatibility guidance",
      "Convenient replenishment orders via /store",
    ],
  },
];

const LAB_STEPS = [
  {
    step: "01",
    title: "Space & Curriculum Assessment",
    description:
      "Evaluate room layout, student batch capacity, grade levels, and power/workbench safety requirements.",
  },
  {
    step: "02",
    title: "Hardware & Tooling Curation",
    description:
      "Specify balanced stations across development boards, sensors, robotics kits, soldering/measurement tools, and 3D prototyping.",
  },
  {
    step: "03",
    title: "Blueprints & Learning Library",
    description:
      "Equip the lab with structured manuals, schematics, BOM sheets, and starter firmware via the Project Resource Vault.",
  },
  {
    step: "04",
    title: "Setup Verification & Support",
    description:
      "Organize station readiness, orient school coordinators, and provide ongoing technical and spares support.",
  },
];

const WHY_MEKARO = [
  {
    icon: <FaRobot />,
    title: "Engineer-Led Practical Focus",
    description:
      "Built by robotics and software engineers who design programs around real debugging, hardware assembly, and working outcomes.",
  },
  {
    icon: <FaFlask />,
    title: "Unified Ecosystem",
    description:
      "Programs, laboratory setup, open technical blueprints, and verified electronic components operate together under one roof.",
  },
  {
    icon: <FaShieldAlt />,
    title: "Structured & Safety-First",
    description:
      "Every lab layout, power setup, and student kit prioritizes safe classroom operation, clear documentation, and durable tools.",
  },
  {
    icon: <FaHandsHelping />,
    title: "Dedicated Institutional Support",
    description:
      "Direct coordination from our Chennai team for curriculum enquiries, component selection, and ongoing technical assistance.",
  },
];

export default function CorporateHome() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedOk, setSubmittedOk] = useState(false);
  const [enquiryType, setEnquiryType] = useState("School STEM Partnership");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    organization: "",
    message: "",
  });

  useEffect(() => {
    const elements = document.querySelectorAll(".corp-reveal");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleFieldChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim() || !form.message.trim()) {
      toast.error("Please fill in your name, email, phone, and enquiry details.");
      return;
    }

    setSubmitting(true);
    setSubmittedOk(false);
    try {
      await API.post("/api/enquiries/", {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        organization: form.organization.trim(),
        message: `[${enquiryType}] ${form.message.trim()}`,
      });
      toast.success("Enquiry submitted successfully! Our team will reach out shortly.");
      setSubmittedOk(true);
      setForm({ name: "", email: "", phone: "", organization: "", message: "" });
    } catch (err) {
      console.error("Enquiry submission error:", err);
      toast.error("Could not submit enquiry right now. Please try again or email mekaro.india@gmail.com.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="corp-page">
      {/* CORPORATE HEADER */}
      <header className="corp-header">
        <nav className="corp-nav" aria-label="Primary Navigation">
          <Link to="/" className="corp-brand">
            <img src="/logo192.png" alt="Mekaro India Logo" className="corp-brand-logo" />
            <div className="corp-brand-text">
              <span className="corp-brand-title">MEKARO</span>
              <span className="corp-brand-sub">ROBOTICS &amp; STEM</span>
            </div>
          </Link>

          <div className="corp-nav-links">
            <button type="button" className="corp-nav-link" onClick={() => scrollToSection("about")}>
              About
            </button>
            <button type="button" className="corp-nav-link" onClick={() => scrollToSection("programs")}>
              Programs
            </button>
            <button type="button" className="corp-nav-link" onClick={() => scrollToSection("partnerships")}>
              Schools
            </button>
            <button type="button" className="corp-nav-link" onClick={() => scrollToSection("labs")}>
              STEM Labs
            </button>
            <button type="button" className="corp-nav-link" onClick={() => scrollToSection("projects")}>
              Projects
            </button>
            <button type="button" className="corp-nav-link" onClick={() => scrollToSection("contact")}>
              Contact
            </button>
          </div>

          <div className="corp-nav-actions">
            <Link to="/store" className="corp-store-btn corp-store-btn-desktop">
              <FaShoppingBag /> Mekaro Store
            </Link>
            <button
              type="button"
              className="corp-menu-toggle"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </nav>

        {menuOpen && (
          <div className="corp-mobile-drawer">
            <button type="button" className="corp-nav-link" onClick={() => scrollToSection("about")}>
              About Mekaro
            </button>
            <button type="button" className="corp-nav-link" onClick={() => scrollToSection("programs")}>
              STEM &amp; Robotics Programs
            </button>
            <button type="button" className="corp-nav-link" onClick={() => scrollToSection("partnerships")}>
              School Partnerships
            </button>
            <button type="button" className="corp-nav-link" onClick={() => scrollToSection("labs")}>
              STEM Lab Setup
            </button>
            <button type="button" className="corp-nav-link" onClick={() => scrollToSection("projects")}>
              Projects &amp; Outcomes
            </button>
            <button type="button" className="corp-nav-link" onClick={() => scrollToSection("why-mekaro")}>
              Why Choose Mekaro
            </button>
            <button type="button" className="corp-nav-link" onClick={() => scrollToSection("contact")}>
              Contact &amp; Enquiry
            </button>
            <Link to="/store" className="corp-store-btn" onClick={() => setMenuOpen(false)}>
              <FaShoppingBag /> Visit Mekaro Store
            </Link>
          </div>
        )}
      </header>

      {/* 1. HERO SECTION */}
      <section className="corp-hero">
        <div className="corp-hero-grid-bg" />
        <div className="corp-hero-glow" />
        <div className="corp-container">
          <div className="corp-hero-layout">
            <div>
              <span className="corp-eyebrow">
                <FaRobot /> Robotics • STEM Education • Innovation
              </span>
              <h1 className="corp-hero-title">
                Practical <span className="corp-gradient-text">Robotics &amp; STEM</span> Ecosystems for Schools and Students
              </h1>
              <p className="corp-hero-desc">
                Mekaro India partners with schools, educators, and student makers to deliver structured
                robotics programs, turnkey STEM laboratories, technical workshops, and reliable engineering hardware.
              </p>

              <div className="corp-hero-ctas">
                <button
                  type="button"
                  className="corp-btn-primary"
                  onClick={() => scrollToSection("contact")}
                >
                  Partner With Mekaro <FaArrowRight />
                </button>
                <Link to="/store" className="corp-btn-secondary">
                  <FaShoppingBag /> Explore Hardware Store
                </Link>
                <button
                  type="button"
                  className="corp-btn-secondary"
                  onClick={() => scrollToSection("programs")}
                >
                  Explore Programs
                </button>
              </div>

              <div className="corp-hero-pillars">
                <div className="corp-pillar-chip">
                  <FaGraduationCap /> Curriculum &amp; Workshops
                </div>
                <div className="corp-pillar-chip">
                  <FaFlask /> Turnkey STEM Lab Setup
                </div>
                <div className="corp-pillar-chip">
                  <FaMicrochip /> Curated Kits &amp; Parts
                </div>
              </div>
            </div>

            <div className="corp-hero-visual">
              <div className="corp-visual-frame">
                <img
                  src="/assets/neon_robotics_banner_v2.png"
                  alt="Mekaro Robotics and STEM Engineering Platform"
                  className="corp-visual-img"
                />
                <div className="corp-visual-caption">
                  <div>
                    <strong>From Classroom Theory to Working Hardware</strong>
                    <span>Robotics Labs, Project Blueprints &amp; Electronics Supply</span>
                  </div>
                  <span className="corp-caption-pill">Chennai • India</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT MEKARO */}
      <section id="about" className="corp-section corp-section-alt">
        <div className="corp-container">
          <div className="corp-section-head corp-reveal">
            <span className="corp-section-kicker">About Mekaro India</span>
            <h2 className="corp-section-title">Bridging Technical Ideas and Hands-On Execution</h2>
            <p className="corp-section-sub">
              Founded by engineers and makers, Mekaro builds accessible, practical pathways for students and
              educational institutions to move beyond textbooks into real hardware design.
            </p>
          </div>

          <div className="corp-about-grid">
            <div className="corp-about-card corp-reveal">
              <p>
                Students and schools often face fragmented component sourcing, unclear hardware compatibility,
                and limited practical guidance when building robotics and electronics systems. Mekaro addresses
                these challenges by combining structured technical education with reliable hardware kits and
                open project documentation.
              </p>
              <p>
                Whether setting up an institutional STEM laboratory, conducting focused campus workshops, or
                supporting individual student prototypes, our focus stays grounded in clear fundamentals and
                working engineering execution.
              </p>
              <div className="corp-quote">
                &ldquo;We believe robotics should be accessible, practical, and supported — not complicated or intimidating.&rdquo;
              </div>

              <div className="corp-motto-row">
                <div className="corp-motto-box">
                  <strong>BUILD.</strong>
                  <span>Structured Foundations</span>
                </div>
                <div className="corp-motto-box">
                  <strong>BREAK.</strong>
                  <span>Iterative Testing</span>
                </div>
                <div className="corp-motto-box">
                  <strong>MAKE.</strong>
                  <span>Real Prototypes</span>
                </div>
              </div>
            </div>

            <div className="corp-reveal">
              <div className="corp-team-grid">
                {coreTeam.map((member) => (
                  <div key={member.id} className="corp-founder-card">
                    <div className="corp-founder-top">
                      <img
                        src={FOUNDER_PHOTOS[member.id] || "/logo192.png"}
                        alt={member.name}
                        className="corp-founder-avatar"
                      />
                      <div>
                        <h3 className="corp-founder-name">{member.name}</h3>
                        <p className="corp-founder-role">{member.role}</p>
                      </div>
                    </div>
                    <p className="corp-founder-bio">{member.bio}</p>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: "16px" }}>
                <Link to="/team" className="corp-eco-link">
                  Meet Instructors &amp; Technical Staff <FaArrowRight />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ROBOTICS & STEM EDUCATION PROGRAMS */}
      <section id="programs" className="corp-section">
        <div className="corp-container">
          <div className="corp-section-head center corp-reveal">
            <span className="corp-section-kicker">Education Programs</span>
            <h2 className="corp-section-title">Robotics &amp; STEM Learning Tracks</h2>
            <p className="corp-section-sub">
              Modular programs designed around progressive hands-on labs so learners gain practical confidence
              across electronics, embedded programming, robotics, and prototyping.
            </p>
          </div>

          <div className="corp-grid-3">
            {PROGRAMS.map((prog) => (
              <article key={prog.title} className="corp-card corp-reveal">
                <div className="corp-icon-badge">{prog.icon}</div>
                <h3>{prog.title}</h3>
                <p>{prog.description}</p>
                <ul className="corp-bullet-list">
                  {prog.outcomes.map((item) => (
                    <li key={item}>
                      <FaCheckCircle /> <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="corp-inline-bar corp-reveal">
            <p>
              Looking for upcoming workshop schedules or hands-on DIY kits for your classroom?
            </p>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <Link to="/workshops" className="corp-btn-secondary">
                View Workshops
              </Link>
              <Link to="/store" className="corp-btn-primary">
                Browse Kits in Store <FaArrowRight />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SCHOOL PARTNERSHIPS & INSTITUTIONAL SOLUTIONS */}
      <section id="partnerships" className="corp-section corp-section-alt">
        <div className="corp-container">
          <div className="corp-section-head corp-reveal">
            <span className="corp-section-kicker">Institutional Solutions</span>
            <h2 className="corp-section-title">School Partnerships Built for Real Classrooms</h2>
            <p className="corp-section-sub">
              Flexible collaboration models that integrate with academic calendars, empower existing school
              educators, and standardize student lab hardware.
            </p>
          </div>

          <div className="corp-grid-2">
            {PARTNERSHIPS.map((item, idx) => (
              <div key={item.title} className="corp-card corp-reveal">
                <div className={`corp-icon-badge ${idx % 2 === 1 ? "indigo" : ""}`}>
                  {item.icon}
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <ul className="corp-bullet-list">
                  {item.points.map((pt) => (
                    <li key={pt}>
                      <FaCheckCircle /> <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. ROBOTICS & STEM LAB SETUP SERVICES */}
      <section id="labs" className="corp-section">
        <div className="corp-container">
          <div className="corp-section-head corp-reveal">
            <span className="corp-section-kicker">Laboratory Setup</span>
            <h2 className="corp-section-title">Robotics &amp; STEM Laboratory Setup Services</h2>
            <p className="corp-section-sub">
              End-to-end planning, curated instrumentation, hardware kits, and training workflows to establish
              functional, safety-conscious school and campus innovation labs.
            </p>
          </div>

          <div className="corp-lab-banner corp-reveal">
            <img
              src="/assets/categories/dev_board.png"
              alt="Microcontroller and STEM lab development hardware"
              className="corp-lab-image"
            />
            <div>
              <span className="corp-section-kicker">Turnkey Lab Architecture</span>
              <h3 style={{ fontSize: "1.45rem", margin: "0 0 12px", color: "#fff" }}>
                Organized Hardware Benches Ready for Daily Student Experimentation
              </h3>
              <p style={{ color: "#cbd5e1", lineHeight: 1.7, margin: "0 0 18px" }}>
                Every school lab is configured around clear station kits—covering microcontroller boards, sensor
                arrays, actuators, workbench measurement tools, and rapid prototyping workflows—paired with
                structured documentation so sessions start smoothly from day one.
              </p>
              <button
                type="button"
                className="corp-btn-primary"
                onClick={() => {
                  setEnquiryType("Robotics & STEM Lab Setup");
                  scrollToSection("contact");
                }}
              >
                Request Lab Setup Consultation <FaArrowRight />
              </button>
            </div>
          </div>

          <div className="corp-grid-4">
            {LAB_STEPS.map((step) => (
              <div key={step.step} className="corp-card corp-reveal">
                <span className="corp-step-num">{step.step}</span>
                <h3>{step.title}</h3>
                <p style={{ marginBottom: 0 }}>{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PROJECTS, INNOVATION & LEARNING OUTCOMES */}
      <section id="projects" className="corp-section corp-section-alt">
        <div className="corp-container">
          <div className="corp-section-head center corp-reveal">
            <span className="corp-section-kicker">Projects &amp; Outcomes</span>
            <h2 className="corp-section-title">Hands-On Projects &amp; Measurable Learning Outcomes</h2>
            <p className="corp-section-sub">
              Students learn best by building complete systems—connecting circuit design, embedded code,
              mechanical structures, and open documentation.
            </p>
          </div>

          <div className="corp-outcome-strip corp-reveal">
            <div className="corp-outcome-item">
              <FaLightbulb style={{ color: "var(--primary)", fontSize: "1.25rem" }} />
              <h4>Problem Framing</h4>
              <p>Translate practical school and community challenges into clear engineering specifications.</p>
            </div>
            <div className="corp-outcome-item">
              <FaMicrochip style={{ color: "var(--primary)", fontSize: "1.25rem" }} />
              <h4>Circuit &amp; Firmware</h4>
              <p>Wire microcontrollers, sensors, and power modules safely while writing clean control logic.</p>
            </div>
            <div className="corp-outcome-item">
              <FaTools style={{ color: "var(--primary)", fontSize: "1.25rem" }} />
              <h4>Hardware Fabrication</h4>
              <p>Integrate chassis structures, 3D-printed brackets, and mechanical assemblies cleanly.</p>
            </div>
            <div className="corp-outcome-item">
              <FaCheckCircle style={{ color: "var(--primary)", fontSize: "1.25rem" }} />
              <h4>Testing &amp; Documentation</h4>
              <p>Validate prototype behavior through structured testing, BOM tracking, and technical reviews.</p>
            </div>
          </div>

          <div className="corp-grid-3">
            <div className="corp-card corp-reveal">
              <div className="corp-icon-badge"><FaRobot /></div>
              <h3>Innovative Project Showcase</h3>
              <p>
                Explore curated robotics, IoT, and automation project builds available for guided learning and
                custom academic requirements.
              </p>
              <Link to="/projects" className="corp-eco-link">
                Explore Projects <FaArrowRight />
              </Link>
            </div>

            <div className="corp-card corp-reveal">
              <div className="corp-icon-badge indigo"><FaFolderOpen /></div>
              <h3>Project Blueprints &amp; Resource Vault</h3>
              <p>
                Inspect PDF schematics, Excel BOMs, CAD/STL files, and starter firmware code prepared to
                accelerate student builds.
              </p>
              <Link to="/project-files" className="corp-eco-link">
                Open Resource Vault <FaArrowRight />
              </Link>
            </div>

            <div className="corp-card corp-reveal">
              <div className="corp-icon-badge"><FaShoppingBag /></div>
              <h3>Mekaro Engineering Store</h3>
              <p>
                Order development boards, sensors, drone parts, motors, workbench tools, and 3D printer supplies
                with straightforward checkout.
              </p>
              <Link to="/store" className="corp-eco-link">
                Shop Components <FaArrowRight />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. WHY CHOOSE MEKARO */}
      <section id="why-mekaro" className="corp-section">
        <div className="corp-container">
          <div className="corp-section-head corp-reveal">
            <span className="corp-section-kicker">Why Mekaro</span>
            <h2 className="corp-section-title">Designed Around Reliability, Clarity &amp; Real Building</h2>
            <p className="corp-section-sub">
              Institutions and students choose Mekaro for practical engineering depth, cohesive hardware support,
              and transparent collaboration.
            </p>
          </div>

          <div className="corp-grid-4">
            {WHY_MEKARO.map((item, idx) => (
              <div key={item.title} className="corp-card corp-reveal">
                <div className={`corp-icon-badge ${idx % 2 === 1 ? "indigo" : ""}`}>
                  {item.icon}
                </div>
                <h3>{item.title}</h3>
                <p style={{ marginBottom: 0 }}>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CONTACT & ENQUIRY SECTION */}
      <section id="contact" className="corp-section corp-section-alt">
        <div className="corp-container">
          <div className="corp-section-head corp-reveal">
            <span className="corp-section-kicker">Contact &amp; Partnerships</span>
            <h2 className="corp-section-title">Start a Conversation with Mekaro India</h2>
            <p className="corp-section-sub">
              Reach out for school STEM partnerships, robotics lab setup discussions, campus workshops, or
              student project support.
            </p>
          </div>

          <div className="corp-contact-grid">
            <div className="corp-contact-cards corp-reveal">
              <div className="corp-contact-item">
                <FaEnvelope />
                <div>
                  <h4>Email</h4>
                  <a href="mailto:mekaro.india@gmail.com">mekaro.india@gmail.com</a>
                </div>
              </div>

              <div className="corp-contact-item">
                <FaPhone />
                <div>
                  <h4>Phone</h4>
                  <p>+91 63850 49549 (Mon–Fri, 9am – 6pm IST)</p>
                </div>
              </div>

              <div className="corp-contact-item">
                <FaMapMarkerAlt />
                <div>
                  <h4>Office &amp; Operations</h4>
                  <p>
                    244, TNHB Colony, Ayapakkam, Ambattur,
                    <br />
                    Chennai, Tamil Nadu, India – 600053
                  </p>
                </div>
              </div>

              <div className="corp-contact-item">
                <FaShoppingBag />
                <div>
                  <h4>Need Components or Order Support?</h4>
                  <p style={{ marginBottom: "8px" }}>
                    Browse robotics parts or track an existing store order directly online.
                  </p>
                  <div style={{ display: "flex", gap: "14px", flexWrap: "wrap" }}>
                    <Link to="/store" className="corp-eco-link" style={{ marginTop: 0 }}>
                      Go to Store <FaArrowRight />
                    </Link>
                    <Link to="/store/track-order" className="corp-eco-link" style={{ marginTop: 0 }}>
                      Track Order <FaArrowRight />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            <div className="corp-form-card corp-reveal">
              <h3 style={{ margin: "0 0 8px", color: "#fff", fontSize: "1.3rem" }}>
                Institutional &amp; Program Enquiry
              </h3>
              <p style={{ margin: "0 0 22px", color: "var(--text-muted)", fontSize: "0.92rem" }}>
                Share your requirements and our team will get back to you.
              </p>

              <form onSubmit={handleEnquirySubmit}>
                <div className="corp-form-grid">
                  <div className="corp-field">
                    <label htmlFor="corp-name">Full Name *</label>
                    <input
                      id="corp-name"
                      name="name"
                      type="text"
                      className="corp-input"
                      placeholder="Your name"
                      value={form.name}
                      onChange={handleFieldChange}
                      required
                    />
                  </div>
                  <div className="corp-field">
                    <label htmlFor="corp-email">Email Address *</label>
                    <input
                      id="corp-email"
                      name="email"
                      type="email"
                      className="corp-input"
                      placeholder="name@institution.edu"
                      value={form.email}
                      onChange={handleFieldChange}
                      required
                    />
                  </div>
                </div>

                <div className="corp-form-grid">
                  <div className="corp-field">
                    <label htmlFor="corp-phone">Phone Number *</label>
                    <input
                      id="corp-phone"
                      name="phone"
                      type="tel"
                      className="corp-input"
                      placeholder="+91 ..."
                      value={form.phone}
                      onChange={handleFieldChange}
                      required
                    />
                  </div>
                  <div className="corp-field">
                    <label htmlFor="corp-org">School / Institution / Organization</label>
                    <input
                      id="corp-org"
                      name="organization"
                      type="text"
                      className="corp-input"
                      placeholder="School or college name"
                      value={form.organization}
                      onChange={handleFieldChange}
                    />
                  </div>
                </div>

                <div className="corp-field">
                  <label htmlFor="corp-type">Area of Interest</label>
                  <select
                    id="corp-type"
                    className="corp-select"
                    value={enquiryType}
                    onChange={(e) => setEnquiryType(e.target.value)}
                  >
                    <option value="School STEM Partnership">School STEM Partnership</option>
                    <option value="Robotics & STEM Lab Setup">Robotics &amp; STEM Lab Setup</option>
                    <option value="Campus Workshop / Bootcamp">Campus Workshop / Bootcamp</option>
                    <option value="Bulk Kits & Hardware Supply">Bulk Kits &amp; Hardware Supply</option>
                    <option value="General Enquiry">General Enquiry</option>
                  </select>
                </div>

                <div className="corp-field">
                  <label htmlFor="corp-msg">Requirements / Message *</label>
                  <textarea
                    id="corp-msg"
                    name="message"
                    className="corp-textarea"
                    placeholder="Tell us about your student grades, workshop goals, or lab setup timeline..."
                    value={form.message}
                    onChange={handleFieldChange}
                    required
                  />
                </div>

                <button type="submit" className="corp-btn-primary" disabled={submitting} style={{ width: "100%", justifyContent: "center" }}>
                  {submitting ? "Submitting Enquiry..." : "Submit Enquiry"}
                </button>

                {submittedOk && (
                  <div className="corp-submit-success">
                    Thank you! Your enquiry has been recorded and our team will contact you shortly.
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* 9. PROFESSIONAL FOOTER */}
      <Footer />
    </div>
  );
}
