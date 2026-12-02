import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaBars,
  FaCheck,
  FaChevronDown,
  FaEnvelope,
  FaLinkedin,
  FaMapMarkerAlt,
  FaShoppingBag,
  FaTimes,
} from "react-icons/fa";
import { toast } from "react-toastify";
import API from "../api/axios";
import Footer from "../components/Footer";
import { coreTeam } from "../data/team";
import "./CorporateHome.css";

const HERO_WORKS = [
  {
    id: "labs",
    title: "Turnkey Robotics Labs",
    subtitle: "Planned spaces & 3D printing",
    image: "/assets/corporate/stem-lab-environment.jpg",
    alt: "Commissioned school robotics laboratory with benches, CAD stations, and 3D printers",
    spanClass: "is-wide",
  },
  {
    id: "classroom",
    title: "Student STEM Sessions",
    subtitle: "Structured cohort builds",
    image: "/assets/corporate/pillar-education.jpg",
    alt: "School students assembling and testing an ultrasonic robotics vehicle",
    spanClass: "is-compact",
  },
  {
    id: "hardware",
    title: "Controllers & Sensor Kits",
    subtitle: "Curated classroom hardware",
    image: "/assets/corporate/hero-hardware-kits.jpg",
    alt: "Microcontroller board, servo motor, ultrasonic sensor, OLED module, and tools",
    spanClass: "is-compact",
  },
  {
    id: "workshops",
    title: "Faculty & Campus Workshops",
    subtitle: "Guided onboarding & robotics demos",
    image: "/assets/corporate/why-educator-support.jpg",
    alt: "Mekaro robotics engineer conducting hands-on robotic arm onboarding with educators",
    spanClass: "is-wide",
  },
];

const FOUNDER_FOCUS = {
  1: "Vision, strategy & institutional partnerships",
  2: "Technical architecture, software & robotics systems",
  3: "Operations, execution & school project delivery",
  4: "Administration, coordination & documentation",
};

const ABOUT_PILLARS = [
  {
    code: "01",
    title: "Education",
    subtitle: "Structured classroom labs",
    image: "/assets/corporate/pillar-education.jpg",
    alt: "Students assembling a robotics kit in a structured classroom laboratory",
    spanClass: "is-wide",
  },
  {
    code: "02",
    title: "Technology",
    subtitle: "Controllers & sensors",
    image: "/assets/corporate/pillar-technology.jpg",
    alt: "Microcontroller board, ultrasonic sensor module, servo actuator, and OLED display",
    spanClass: "is-compact",
  },
  {
    code: "03",
    title: "Engineering",
    subtitle: "CAD & 3D prototyping",
    image: "/assets/corporate/pillar-engineering.jpg",
    alt: "Robotic CAD model displayed beside an active 3D printer prototyping parts",
    spanClass: "is-compact",
  },
  {
    code: "04",
    title: "Practice",
    subtitle: "Build · Break · Make",
    image: "/assets/corporate/pillar-practice.jpg",
    alt: "Hands testing a custom rover prototype chassis with precision tools and multimeter",
    spanClass: "is-wide",
  },
];

const SOLUTIONS = [
  {
    id: "robotics-education",
    code: "01",
    title: "Robotics Education",
    shortDesc: "Cohorts · Sensors · Microcontrollers",
    image: "/assets/corporate/pillar-education.jpg",
    imageFocus: "center 20%",
    tag: "ROBOTICS EDUCATION · APPLIED HARDWARE",
    summary:
      "Structured cohort instruction combining electronics fundamentals, programming, actuators, and mechanical builds.",
    specs: [
      { label: "Format", value: "Guided classroom lab cohorts" },
      { label: "Hardware", value: "Controllers, sensors & actuators" },
      { label: "Outcome", value: "Working student engineering builds" },
    ],
    deliverables: [
      "Calibrated robotics kits and component sets per student batch",
      "Progressive wiring, microcontroller coding, and testing guides",
      "Supervised cohort project milestones toward working prototypes",
    ],
    requirementValue: "Robotics Education Program",
  },
  {
    id: "stem-programs",
    code: "02",
    title: "STEM Education Programs",
    shortDesc: "Design Thinking · Grade Tracks",
    image: "/assets/corporate/why-ecosystem.jpg",
    imageFocus: "center center",
    tag: "STEM PROGRAMS · DESIGN THINKING",
    summary:
      "Grade-appropriate STEM learning modules planned with academic coordinators around practical physical experimentation.",
    specs: [
      { label: "Alignment", value: "Planned per participating grade" },
      { label: "Approach", value: "Design thinking & prototyping" },
      { label: "Assessment", value: "Project-led technical confidence" },
    ],
    deliverables: [
      "Age-graded hands-on modules aligned to science & computing classes",
      "Concept-to-prototype engineering worksheets for student teams",
      "Structured term plans mapped to school timetable slots",
    ],
    requirementValue: "STEM Curriculum Partnership",
  },
  {
    id: "lab-setup",
    code: "03",
    title: "Robotics Laboratory Setup",
    shortDesc: "Turnkey Spaces · Benches · 3D Printers",
    image: "/assets/corporate/why-infrastructure.jpg",
    imageFocus: "center center",
    tag: "TURNKEY INFRASTRUCTURE · LAB SETUP",
    summary:
      "Complete design, hardware sourcing, 3D printing setup, installation, and verification commissioning for school labs.",
    specs: [
      { label: "Scope", value: "Space layout to commissioning" },
      { label: "Equipment", value: "Benches, PCs, kits & 3D printers" },
      { label: "Handover", value: "Tested bays & labelled inventory" },
    ],
    deliverables: [
      "Architectural floor layout, electrical zoning, and bench planning",
      "Lab furniture, computing stations, electronics, tools & 3D printers",
      "On-site setup, functional testing, and readiness commissioning",
    ],
    requirementValue: "Robotics Laboratory Setup",
  },
  {
    id: "institutional-solutions",
    code: "04",
    title: "School Institutional Solutions",
    shortDesc: "Term Delivery · Lab Utilisation",
    image: "/assets/corporate/stem-lab-environment.jpg",
    imageFocus: "center center",
    tag: "INSTITUTIONAL PARTNERSHIPS · ENABLEMENT",
    summary:
      "Long-term academic partnership keeping school laboratories active across the year through faculty enablement.",
    specs: [
      { label: "Cadence", value: "Academic-year lab continuity" },
      { label: "Governance", value: "Principal & coordinator reviews" },
      { label: "Support", value: "Technical assistance & upkeep" },
    ],
    deliverables: [
      "Term-wise academic scheduling and batch utilisation planning",
      "Educator onboarding and practical classroom coordination",
      "Periodic program audits and ongoing technical support",
    ],
    requirementValue: "School Institutional Partnership",
  },
  {
    id: "projects-innovation",
    code: "05",
    title: "Projects & Innovation",
    shortDesc: "Working Prototypes · Blueprints",
    image: "/assets/corporate/pillar-practice.jpg",
    imageFocus: "center center",
    tag: "HARDWARE PROTOTYPING · STUDENT BUILDS",
    summary:
      "Guided hardware prototyping moving student teams from schematic planning and CAD assemblies to testable builds.",
    specs: [
      { label: "Focus", value: "Automation, IoT & mechanical builds" },
      { label: "Resources", value: "Reference blueprints & store parts" },
      { label: "Output", value: "Exhibition-ready documented projects" },
    ],
    deliverables: [
      "Verified prototype architectures for automation and sensor projects",
      "Curated hardware kits and spare parts via Mekaro Store",
      "Structured documentation for academic reviews and exhibitions",
    ],
    requirementValue: "Projects & Prototyping Support",
  },
  {
    id: "curriculum-support",
    code: "06",
    title: "Curriculum & Learning Support",
    shortDesc: "Session Guides · Documentation",
    image: "/assets/corporate/why-educator-support.jpg",
    imageFocus: "center 20%",
    tag: "EDUCATOR ENABLEMENT · LEARNING RESOURCES",
    summary:
      "Operational teaching manuals, kit checklists, and faculty orientation built so educators run lab sessions reliably.",
    specs: [
      { label: "Materials", value: "Session guides & wiring notes" },
      { label: "Safety", value: "Tool & power handling checklists" },
      { label: "Training", value: "Practical educator orientation" },
    ],
    deliverables: [
      "Lab session guides mapped directly to installed school equipment",
      "Component specification references and troubleshooting notes",
      "Hands-on faculty onboarding alongside lab commissioning",
    ],
    requirementValue: "Curriculum & Educator Support",
  },
];

const EDUCATION_TRACKS = [
  {
    id: "electronics",
    label: "Electronics & Circuits",
    title: "Electronics Fundamentals & Breadboard Prototyping",
    summary:
      "Learners examine current flow, voltage regulation, resistors, LEDs, switches, and clean circuit prototyping using breadboards and multimeters before moving to integrated controllers.",
    topics: [
      {
        name: "Robotics & Electronics Basics",
        detail: "Component polarity, continuity checking, power distribution, and safe bench practices.",
      },
      {
        name: "Sensors & Signal Input",
        detail: "Working with ultrasonic, infrared, light, and temperature modules to read real-world inputs.",
      },
      {
        name: "Actuators & Motor Control",
        detail: "Driving DC gear motors, hobby servos, and H-bridge drivers under controlled load.",
      },
      {
        name: "Circuit Verification",
        detail: "Multimeter troubleshooting, voltage drops, and structured wiring discipline.",
      },
    ],
    code: "FIG 01 · CIRCUIT SIGNAL FLOW",
  },
  {
    id: "robotics",
    label: "Robotics & Mechanics",
    title: "Autonomous & Mechanical System Construction",
    summary:
      "Students integrate structural chassis plates, wheel assemblies, linkages, motors, and microcontroller logic to build working robotic platforms.",
    topics: [
      {
        name: "Mechanical Construction",
        detail: "Fasteners, structural frames, gear reduction principles, and load alignment.",
      },
      {
        name: "Sensing & Navigation",
        detail: "Obstacle measurement, line tracking arrays, and closed-loop threshold logic.",
      },
      {
        name: "Power Management",
        detail: "Separating logic voltage rails from high-current motor power supplies cleanly.",
      },
      {
        name: "System Testing",
        detail: "Calibrating turn timing, sensor height, and mechanical rigidity on test surfaces.",
      },
    ],
    code: "FIG 02 · CLOSED-LOOP KINEMATICS",
  },
  {
    id: "programming",
    label: "Programming & Automation",
    title: "Embedded Logic & Automation Concepts",
    summary:
      "Learners connect physical inputs to deterministic software logic, moving from sequential pin control to responsive automation workflows.",
    topics: [
      {
        name: "Microcontroller Logic",
        detail: "Digital/analog reads, conditional thresholds, timing control, and serial monitoring.",
      },
      {
        name: "Automation Workflows",
        detail: "Sensor-triggered actuation loops for automated monitoring and control tasks.",
      },
      {
        name: "Telemetry & Interfacing",
        detail: "Passing sensor readings cleanly for inspection and structured data observation.",
      },
      {
        name: "Iterative Debugging",
        detail: "Reading pin states, isolating hardware vs firmware faults, and refining behaviour.",
      },
    ],
    code: "FIG 03 · EMBEDDED CONTROL PIPELINE",
  },
  {
    id: "prototyping",
    label: "Design & Innovation",
    title: "CAD, 3D Printing & Project-Based Innovation",
    summary:
      "Teams translate practical problem statements into enclosures, brackets, working assemblies, and tested project demonstrations.",
    topics: [
      {
        name: "Design Thinking & Scoping",
        detail: "Defining clear problem statements, dimensional constraints, and functional criteria.",
      },
      {
        name: "CAD & 3D Fabrication",
        detail: "Designing custom sensor mounts and housings prepared for additive manufacturing.",
      },
      {
        name: "Electro-Mechanical Integration",
        detail: "Fitting electronics securely inside fabricated frames with accessible maintenance.",
      },
      {
        name: "Project Documentation",
        detail: "Creating bills of materials, wiring overviews, and demonstration readiness notes.",
      },
    ],
    code: "FIG 04 · ITERATIVE BUILD CYCLE",
  },
];

const LAB_LIFECYCLE = [
  {
    step: "01 — DISCOVERY",
    title: "Institutional Scoping",
    detail:
      "Assess available classroom area, student cohort size, grade levels, and institutional STEM objectives.",
  },
  {
    step: "02 — PLANNING",
    title: "Layout & Specifications",
    detail:
      "Map student workbenches, prototyping bays, electrical points, tool storage, and equipment schedules.",
  },
  {
    step: "03 — IMPLEMENTATION",
    title: "Hardware & Infrastructure",
    detail:
      "Supply lab furniture, computing workstations, robotics kits, electronics components, tools, and 3D printers.",
  },
  {
    step: "04 — COMMISSIONING",
    title: "Installation & Verification",
    detail:
      "Assemble benches, configure stations, verify hardware readiness, and organize labeled component bins.",
  },
  {
    step: "05 — EDUCATOR ENABLEMENT",
    title: "Onboarding & Resources",
    detail:
      "Equip faculty with lab operating workflows, practical learning guides, and technical orientation.",
  },
];

const LAB_CHECKLIST = [
  "Spatial requirement & zone layout planning",
  "Durable STEM workbenches & storage units",
  "Computing workstations & prototyping stations",
  "3D printers & mechanical fabrication tools",
  "Curated robotics kits & electronics inventory",
  "On-site setup, commissioning & educator enablement",
];

const PARTNERSHIP_STEPS_PROCESS = [
  {
    step: "Step 1",
    title: "Share Requirements",
    mekaro: "Reviews school context, room dimensions, student batch sizes, and goals.",
    school: "Shares infrastructure details, schedule availability, and institutional priorities.",
  },
  {
    step: "Step 2",
    title: "Consultation & Planning",
    mekaro: "Prepares structured lab architecture, kit lists, and program alignment.",
    school: "Reviews technical scope and confirms institutional preferences.",
  },
  {
    step: "Step 3",
    title: "Proposal & Implementation",
    mekaro: "Delivers equipment, sets up the laboratory, and configures kits and tools.",
    school: "Provides designated room access, power points, and basic civil readiness.",
  },
  {
    step: "Step 4",
    title: "Training & Program Delivery",
    mekaro: "Conducts educator onboarding and provides structured lab activity resources.",
    school: "Assigns faculty coordinators and schedules student lab sessions.",
  },
  {
    step: "Step 5",
    title: "Continued Engagement",
    mekaro: "Supports hardware replenishment, project references, and technical review.",
    school: "Monitors lab usage and coordinates upcoming academic term initiatives.",
  },
];

const PARTNERSHIP_FRAMEWORK = [
  "Initial institutional consultation & goal alignment",
  "Classroom space and equipment requirement gathering",
  "Term-wise STEM or robotics programme planning",
  "Turnkey laboratory or classroom implementation",
  "Educator onboarding and practical orientation",
  "Structured lab sessions & hands-on program delivery",
  "Periodic review, kit maintenance, and continued support",
];

const WHY_MEKARO_ITEMS = [
  {
    code: "01",
    title: "Unified Ecosystem",
    detail: "Curriculum, prototyping kits, and turnkey lab setups aligned together.",
    image: "/assets/corporate/why-ecosystem.jpg",
    alt: "Open robotics curriculum workbook beside organized electronics kit and chassis",
  },
  {
    code: "02",
    title: "Complete Infrastructure",
    detail: "Layout, benches, computers, kits, and 3D printing scoped coherently.",
    image: "/assets/corporate/why-infrastructure.jpg",
    alt: "Commissioned school robotics laboratory with powered benches, computers, and 3D printers",
  },
  {
    code: "03",
    title: "Project-Led Learning",
    detail: "Students build working circuits and physical prototypes beyond theory.",
    image: "/assets/corporate/why-project-learning.jpg",
    alt: "Student wiring a live microcontroller breadboard circuit alongside a prototype rover",
  },
  {
    code: "04",
    title: "Educator Enablement",
    detail: "Faculty onboarding, structured lab workflows, and responsive support.",
    image: "/assets/corporate/why-educator-support.jpg",
    alt: "Robotics engineer guiding school educators with a servo mechanism and teaching manual",
  },
];

const FAQS = [
  {
    q: "What does a school robotics laboratory require?",
    a: "Dedicated workbenches, accessible power outlets, computing stations, organized robotics/electronics kits, basic testing tools, and 3D prototyping equipment.",
  },
  {
    q: "Can Mekaro plan and set up a complete robotics laboratory?",
    a: "Yes. We manage scoping, spatial layout, furniture, kits, electronics supplies, 3D printers, installation, and commissioning.",
  },
  {
    q: "How are grade levels and curriculum support structured?",
    a: "Learning tracks align with your participating grades and include educator onboarding plus practical lab session guides.",
  },
  {
    q: "Can a school request a customised quotation?",
    a: "Yes. Proposals are tailored to room dimensions, batch size, and academic goals via our consultation form below.",
  },
  {
    q: "Can schools or students source hardware separately?",
    a: "Yes. Curated boards, sensors, drone parts, and 3D printer components are available directly at /store.",
  },
];

function ProgramSchematic({ trackId }) {
  return (
    <svg
      viewBox="0 0 420 270"
      className="mk-schematic-svg"
      role="img"
      aria-label={`Engineering schematic diagram for ${trackId}`}
    >
      <defs>
        <pattern id="mkGrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#e2e8f0" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect width="420" height="270" rx="6" fill="#faf9f6" />
      <rect width="420" height="270" rx="6" fill="url(#mkGrid)" />

      {trackId === "electronics" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <rect x="28" y="88" width="84" height="94" rx="4" fill="#ffffff" stroke="#0a1628" strokeWidth="1.6" />
          <text x="70" y="130" textAnchor="middle" fill="#0a1628" fontSize="11" fontFamily="Space Grotesk, sans-serif" fontWeight="700">POWER</text>
          <text x="70" y="147" textAnchor="middle" fill="#0891b2" fontSize="10" fontFamily="IBM Plex Mono, monospace">5V / 3.3V</text>

          <rect x="160" y="54" width="110" height="162" rx="4" fill="#ffffff" stroke="#0891b2" strokeWidth="1.8" />
          <text x="215" y="102" textAnchor="middle" fill="#0a1628" fontSize="11.5" fontFamily="Space Grotesk, sans-serif" fontWeight="700">CONTROLLER</text>
          <text x="215" y="120" textAnchor="middle" fill="#4338ca" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">GPIO · ADC · PWM</text>
          <rect x="182" y="138" width="66" height="52" rx="3" fill="#f3f2ee" stroke="#cbd5e1" strokeWidth="1.2" />
          <text x="215" y="168" textAnchor="middle" fill="#334155" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">MCU CORE</text>

          <rect x="314" y="56" width="80" height="62" rx="4" fill="#ffffff" stroke="#0a1628" strokeWidth="1.5" />
          <text x="354" y="85" textAnchor="middle" fill="#0a1628" fontSize="10.5" fontFamily="Space Grotesk, sans-serif" fontWeight="600">SENSORS</text>
          <text x="354" y="101" textAnchor="middle" fill="#526071" fontSize="9" fontFamily="IBM Plex Mono, monospace">Analog / I2C</text>

          <rect x="314" y="150" width="80" height="62" rx="4" fill="#ffffff" stroke="#4338ca" strokeWidth="1.5" />
          <text x="354" y="179" textAnchor="middle" fill="#0a1628" fontSize="10.5" fontFamily="Space Grotesk, sans-serif" fontWeight="600">ACTUATORS</text>
          <text x="354" y="195" textAnchor="middle" fill="#526071" fontSize="9" fontFamily="IBM Plex Mono, monospace">Motor Driver</text>

          <path d="M 112 135 H 160 M 270 88 H 314 M 270 180 H 314" stroke="#0891b2" strokeWidth="1.8" />
          <circle cx="136" cy="135" r="3" fill="#0891b2" />
          <circle cx="292" cy="88" r="3" fill="#0891b2" />
          <circle cx="292" cy="180" r="3" fill="#4338ca" />
        </g>
      )}

      {trackId === "robotics" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <rect x="78" y="64" width="264" height="142" rx="8" fill="#ffffff" stroke="#0a1628" strokeWidth="1.8" />
          <rect x="48" y="88" width="30" height="36" rx="3" fill="#0a1628" />
          <rect x="48" y="146" width="30" height="36" rx="3" fill="#0a1628" />
          <rect x="342" y="88" width="30" height="36" rx="3" fill="#0a1628" />
          <rect x="342" y="146" width="30" height="36" rx="3" fill="#0a1628" />

          <rect x="135" y="92" width="150" height="86" rx="4" fill="#f3f2ee" stroke="#0891b2" strokeWidth="1.6" />
          <text x="210" y="128" textAnchor="middle" fill="#0a1628" fontSize="11.5" fontFamily="Space Grotesk, sans-serif" fontWeight="700">ROBOT CHASSIS BUS</text>
          <text x="210" y="146" textAnchor="middle" fill="#0891b2" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">DRIVER + SENSOR ARRAY</text>

          <path d="M 176 42 H 244 V 64 H 176 Z" fill="#ffffff" stroke="#4338ca" strokeWidth="1.6" />
          <text x="210" y="56" textAnchor="middle" fill="#4338ca" fontSize="9" fontFamily="IBM Plex Mono, monospace">RANGE SENSOR</text>
        </g>
      )}

      {trackId === "programming" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <rect x="32" y="48" width="110" height="60" rx="4" fill="#ffffff" stroke="#0a1628" strokeWidth="1.5" />
          <text x="87" y="76" textAnchor="middle" fill="#0a1628" fontSize="10.5" fontFamily="Space Grotesk, sans-serif" fontWeight="700">1. READ INPUT</text>
          <text x="87" y="92" textAnchor="middle" fill="#526071" fontSize="9" fontFamily="IBM Plex Mono, monospace">Sensor Poll</text>

          <rect x="176" y="48" width="110" height="60" rx="4" fill="#ffffff" stroke="#0891b2" strokeWidth="1.8" />
          <text x="231" y="76" textAnchor="middle" fill="#0a1628" fontSize="10.5" fontFamily="Space Grotesk, sans-serif" fontWeight="700">2. EVALUATE</text>
          <text x="231" y="92" textAnchor="middle" fill="#0891b2" fontSize="9" fontFamily="IBM Plex Mono, monospace">Control Logic</text>

          <rect x="176" y="156" width="110" height="60" rx="4" fill="#ffffff" stroke="#4338ca" strokeWidth="1.6" />
          <text x="231" y="184" textAnchor="middle" fill="#0a1628" fontSize="10.5" fontFamily="Space Grotesk, sans-serif" fontWeight="700">3. ACTUATE</text>
          <text x="231" y="200" textAnchor="middle" fill="#4338ca" fontSize="9" fontFamily="IBM Plex Mono, monospace">PWM / Relay</text>

          <rect x="318" y="102" width="76" height="64" rx="4" fill="#0a1628" />
          <text x="356" y="131" textAnchor="middle" fill="#ffffff" fontSize="10" fontFamily="Space Grotesk, sans-serif" fontWeight="600">VERIFY</text>
          <text x="356" y="147" textAnchor="middle" fill="#22d3ee" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">Telemetry</text>

          <path d="M 142 78 H 176 M 231 108 V 156 M 286 186 H 356 V 166 M 87 108 V 186 H 176" fill="none" stroke="#0891b2" strokeWidth="1.6" />
        </g>
      )}

      {trackId === "prototyping" && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <rect x="46" y="54" width="144" height="162" rx="6" fill="#ffffff" stroke="#0a1628" strokeWidth="1.6" />
          <polygon points="118,86 154,108 154,154 118,176 82,154 82,108" fill="#f3f2ee" stroke="#0891b2" strokeWidth="1.8" />
          <line x1="118" y1="86" x2="118" y2="176" stroke="#4338ca" strokeWidth="1.2" strokeDasharray="3 3" />
          <line x1="82" y1="108" x2="154" y2="154" stroke="#0891b2" strokeWidth="1.2" />
          <text x="118" y="198" textAnchor="middle" fill="#0a1628" fontSize="10" fontFamily="IBM Plex Mono, monospace">CAD ENCLOSURE</text>

          <rect x="232" y="54" width="144" height="72" rx="4" fill="#ffffff" stroke="#0891b2" strokeWidth="1.5" />
          <text x="304" y="86" textAnchor="middle" fill="#0a1628" fontSize="10.5" fontFamily="Space Grotesk, sans-serif" fontWeight="700">3D FABRICATION</text>
          <text x="304" y="103" textAnchor="middle" fill="#526071" fontSize="9" fontFamily="IBM Plex Mono, monospace">Fit &amp; Tolerance</text>

          <rect x="232" y="144" width="144" height="72" rx="4" fill="#ffffff" stroke="#4338ca" strokeWidth="1.5" />
          <text x="304" y="176" textAnchor="middle" fill="#0a1628" fontSize="10.5" fontFamily="Space Grotesk, sans-serif" fontWeight="700">FIELD BUILD</text>
          <text x="304" y="193" textAnchor="middle" fill="#526071" fontSize="9" fontFamily="IBM Plex Mono, monospace">BOM &amp; Bench Test</text>

          <path d="M 190 90 H 232 M 190 180 H 232 M 304 126 V 144" stroke="#0891b2" strokeWidth="1.6" />
        </g>
      )}
    </svg>
  );
}

export default function CorporateHome() {
  const [scrolled, setScrolled] = useState(false);
  const [activeNav, setActiveNav] = useState("about");
  const [solutionsDropdownOpen, setSolutionsDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSolutionsOpen, setMobileSolutionsOpen] = useState(true);

  const [selectedServiceId, setSelectedServiceId] = useState(SOLUTIONS[0].id);
  const [activeTrackId, setActiveTrackId] = useState(EDUCATION_TRACKS[0].id);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const [form, setForm] = useState({
    name: "",
    designation: "",
    institution: "",
    email: "",
    phone: "",
    city: "",
    requirementType: "Robotics Laboratory Setup",
    message: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState({ type: "", message: "" });

  const heroFrameRef = useRef(null);
  const dropdownRef = useRef(null);
  const dropdownTimerRef = useRef(null);
  const openedViaHoverAtRef = useRef(0);
  const lastSubmittedHashRef = useRef("");

  const activeService = SOLUTIONS.find((s) => s.id === selectedServiceId) || SOLUTIONS[0];
  const activeTrack = EDUCATION_TRACKS.find((t) => t.id === activeTrackId) || EDUCATION_TRACKS[0];

  // Scroll state + active nav section tracking + parallax
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const sectionIds = ["about", "solutions", "education", "laboratories", "contact"];
    const onScroll = () => {
      const y = window.scrollY || window.pageYOffset || 0;
      setScrolled(y > 24);

      if (!prefersReducedMotion && heroFrameRef.current && window.innerWidth > 1024 && y < 650) {
        heroFrameRef.current.style.transform = `translate3d(0, ${Math.min(18, y * 0.04)}px, 0)`;
      } else if (heroFrameRef.current) {
        heroFrameRef.current.style.transform = "none";
      }

      const marker = y + 140;
      for (let i = sectionIds.length - 1; i >= 0; i -= 1) {
        const el = document.getElementById(sectionIds[i]);
        if (el && el.offsetTop <= marker) {
          setActiveNav(sectionIds[i]);
          break;
        }
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll-reveal observer with reduced-motion and immediate viewport visibility guarantees
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll(".mk-reveal"));
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      elements.forEach((el) => el.classList.add("is-visible"));
      return undefined;
    }

    const revealVisibleInViewport = () => {
      const vh = window.innerHeight || 900;
      elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= vh + 120) {
          el.classList.add("is-visible");
        }
      });
    };

    revealVisibleInViewport();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: "120px 0px" }
    );

    elements.forEach((el) => {
      if (!el.classList.contains("is-visible")) {
        observer.observe(el);
      }
    });

    window.addEventListener("scroll", revealVisibleInViewport, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", revealVisibleInViewport);
    };
  }, []);

  // Body scroll locking + Escape handler for mobile drawer and dropdown
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setSolutionsDropdownOpen(false);
      }
    };

    const onDocMouseDown = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setSolutionsDropdownOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onDocMouseDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onDocMouseDown);
    };
  }, [mobileMenuOpen]);

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    setSolutionsDropdownOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveNav(id);
    }
  };

  const selectSolutionAndScroll = (service) => {
    setSelectedServiceId(service.id);
    scrollToSection("solutions");
  };

  const enquireForRequirement = (requirementValue) => {
    setForm((prev) => ({ ...prev, requirementType: requirementValue }));
    scrollToSection("contact");
  };

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (submitState.type) {
      setSubmitState({ type: "", message: "" });
    }
  };

  const validateEnquiry = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Please enter your name.";
    if (!form.institution.trim()) errs.institution = "Please enter your school or institution name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = "Please enter a valid email address.";
    }
    const phoneDigits = form.phone.replace(/\D/g, "");
    if (phoneDigits.length < 10) {
      errs.phone = "Please enter a valid 10-digit contact number.";
    }
    if (form.message.trim().length < 10) {
      errs.message = "Please briefly describe your requirements (minimum 10 characters).";
    }
    return errs;
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const errs = validateEnquiry();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setSubmitState({
        type: "error",
        message: "Please review the highlighted fields before submitting.",
      });
      return;
    }

    const payloadHash = JSON.stringify({
      email: form.email.trim().toLowerCase(),
      req: form.requirementType,
      msg: form.message.trim(),
    });

    if (lastSubmittedHashRef.current === payloadHash) {
      setSubmitState({
        type: "error",
        message: "This enquiry has already been submitted. Modify details to send another request.",
      });
      return;
    }

    setSubmitting(true);
    setSubmitState({ type: "", message: "" });

    const orgMeta = [
      form.institution.trim(),
      form.designation.trim() ? `Designation: ${form.designation.trim()}` : "",
      form.city.trim() ? `City: ${form.city.trim()}` : "",
    ]
      .filter(Boolean)
      .join(" | ");

    try {
      const submittedType = form.requirementType;
      const submittedEmail = form.email.trim();
      await API.post("/api/enquiries/", {
        name: form.name.trim(),
        email: submittedEmail,
        phone: form.phone.trim(),
        organization: orgMeta,
        requirement_type: submittedType,
        message: `[${submittedType}] ${form.message.trim()}`,
      });
      lastSubmittedHashRef.current = payloadHash;
      toast.success("Enquiry submitted successfully.");
      setSubmitState({
        type: "success",
        message: `Request submitted. A confirmation for ${submittedType} has been sent to ${submittedEmail}.`,
      });
      setForm({
        name: "",
        designation: "",
        institution: "",
        email: "",
        phone: "",
        city: "",
        requirementType: "Robotics Laboratory Setup",
        message: "",
      });
      setFieldErrors({});
    } catch (err) {
      console.error("Enquiry submission error:", err);
      toast.error("Unable to submit enquiry right now.");
      setSubmitState({
        type: "error",
        message:
          "We could not submit your enquiry right now. Please try again or email mekaro.india@gmail.com directly.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mk-corp">
      {/* =====================================================================
          NAVIGATION
      ====================================================================== */}
      <header className={`mk-header ${scrolled ? "is-scrolled" : ""}`}>
        <nav className="mk-nav" aria-label="Primary Navigation">
          <a
            href="/"
            className="mk-logo-link"
            aria-label="Mekaro India Home"
            onClick={(e) => {
              e.preventDefault();
              window.location.assign("/");
            }}
          >
            <span className="mk-logo-frame">
              <img
                src="/mekaro_logo.png"
                alt="Mekaro India"
                className="mk-logo-img"
                width="88"
                height="30"
              />
            </span>
          </a>

          <div className="mk-nav-center">
            <button
              type="button"
              className={`mk-nav-link ${activeNav === "about" ? "is-active" : ""}`}
              onClick={() => scrollToSection("about")}
            >
              About
            </button>

            <div
              ref={dropdownRef}
              className="mk-nav-item"
              onMouseEnter={() => {
                if (dropdownTimerRef.current) clearTimeout(dropdownTimerRef.current);
                openedViaHoverAtRef.current = Date.now();
                setSolutionsDropdownOpen(true);
              }}
              onMouseLeave={() => {
                dropdownTimerRef.current = setTimeout(() => setSolutionsDropdownOpen(false), 150);
              }}
            >
              <button
                type="button"
                className={`mk-nav-link ${activeNav === "solutions" ? "is-active" : ""}`}
                aria-expanded={solutionsDropdownOpen}
                aria-haspopup="true"
                onClick={() => {
                  if (Date.now() - openedViaHoverAtRef.current < 500) {
                    openedViaHoverAtRef.current = 0;
                    setSolutionsDropdownOpen(true);
                    return;
                  }
                  setSolutionsDropdownOpen((prev) => !prev);
                }}
              >
                Solutions <FaChevronDown style={{ fontSize: "0.7rem" }} />
              </button>

              <div
                className={`mk-dropdown-panel ${solutionsDropdownOpen ? "is-open" : ""}`}
                role="menu"
              >
                {SOLUTIONS.map((svc) => (
                  <button
                    key={svc.id}
                    type="button"
                    role="menuitem"
                    className="mk-dropdown-btn"
                    onClick={() => selectSolutionAndScroll(svc)}
                  >
                    <strong>
                      {svc.code}. {svc.title}
                    </strong>
                    <span>{svc.shortDesc}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              className={`mk-nav-link ${activeNav === "education" ? "is-active" : ""}`}
              onClick={() => scrollToSection("education")}
            >
              Education
            </button>
            <button
              type="button"
              className={`mk-nav-link ${activeNav === "laboratories" ? "is-active" : ""}`}
              onClick={() => scrollToSection("laboratories")}
            >
              Laboratories
            </button>
            <button
              type="button"
              className={`mk-nav-link ${activeNav === "contact" ? "is-active" : ""}`}
              onClick={() => scrollToSection("contact")}
            >
              Contact
            </button>
          </div>

          <div className="mk-nav-actions">
            <Link to="/store" className="mk-btn mk-btn-outline mk-nav-store-btn">
              <FaShoppingBag /> Explore Store
            </Link>
            <button
              type="button"
              className="mk-btn mk-btn-primary mk-nav-cta-btn"
              onClick={() => scrollToSection("contact")}
            >
              Partner With Us
            </button>
            <button
              type="button"
              className="mk-menu-toggle"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(true)}
            >
              <FaBars />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Drawer Backdrop & Slide-in Menu */}
      <div
        className={`mk-drawer-backdrop ${mobileMenuOpen ? "is-open" : ""}`}
        aria-hidden={!mobileMenuOpen}
        onClick={() => setMobileMenuOpen(false)}
      />
      <aside
        className={`mk-mobile-drawer ${mobileMenuOpen ? "is-open" : ""}`}
        aria-label="Mobile Navigation"
        aria-hidden={!mobileMenuOpen}
      >
        <div className="mk-drawer-head">
          <span className="mk-logo-frame">
            <img src="/mekaro_logo.png" alt="Mekaro India" className="mk-logo-img" width="88" height="30" />
          </span>
          <button
            type="button"
            className="mk-drawer-close"
            aria-label="Close mobile menu"
            onClick={() => setMobileMenuOpen(false)}
          >
            <FaTimes />
          </button>
        </div>

        <div className="mk-drawer-links">
          <button type="button" className="mk-drawer-link" onClick={() => scrollToSection("about")}>
            About
          </button>

          <button
            type="button"
            className="mk-drawer-link"
            aria-expanded={mobileSolutionsOpen}
            onClick={() => setMobileSolutionsOpen((prev) => !prev)}
          >
            <span>Solutions</span>
            <FaChevronDown
              style={{
                fontSize: "0.8rem",
                transform: mobileSolutionsOpen ? "rotate(180deg)" : "none",
                transition: "transform 0.2s",
              }}
            />
          </button>

          {mobileSolutionsOpen && (
            <div className="mk-drawer-sublist">
              {SOLUTIONS.map((svc) => (
                <button
                  key={svc.id}
                  type="button"
                  className="mk-drawer-sublink"
                  onClick={() => selectSolutionAndScroll(svc)}
                >
                  {svc.code}. {svc.title}
                </button>
              ))}
            </div>
          )}

          <button type="button" className="mk-drawer-link" onClick={() => scrollToSection("education")}>
            Education
          </button>
          <button type="button" className="mk-drawer-link" onClick={() => scrollToSection("laboratories")}>
            Laboratories
          </button>
          <button type="button" className="mk-drawer-link" onClick={() => scrollToSection("contact")}>
            Contact
          </button>
        </div>

        <div className="mk-drawer-actions">
          <button
            type="button"
            className="mk-btn mk-btn-primary"
            onClick={() => scrollToSection("contact")}
          >
            Partner With Us
          </button>
          <Link to="/store" className="mk-btn mk-btn-outline" onClick={() => setMobileMenuOpen(false)}>
            <FaShoppingBag /> Explore Store
          </Link>
        </div>
      </aside>

      <main>
        {/* ===================================================================
            00. HERO SECTION
        ==================================================================== */}
        <section className="mk-hero">
          <div className="mk-container">
            <div className="mk-hero-grid">
              <div className="mk-hero-content mk-hero-anim">
                <div className="mk-eyebrow">MEKARO INDIA — INSTITUTIONAL ROBOTICS &amp; STEM</div>
                <h1 className="mk-hero-h1">
                  Bringing Robotics and STEM Learning Into Every Classroom.
                </h1>
                <p className="mk-hero-sub">
                  Mekaro India partners with schools, educators, and academic institutions to deliver
                  structured robotics education, practical STEM programs, complete robotics laboratory
                  setups, and dependable engineering hardware.
                </p>

                <div className="mk-hero-ctas">
                  <button
                    type="button"
                    className="mk-btn mk-btn-primary"
                    onClick={() => scrollToSection("contact")}
                  >
                    Discuss Your School&apos;s Requirements <FaArrowRight />
                  </button>
                  <button
                    type="button"
                    className="mk-btn mk-btn-outline"
                    onClick={() => scrollToSection("solutions")}
                  >
                    Explore Our Solutions
                  </button>
                </div>
              </div>

              <div className="mk-hero-media mk-hero-anim-2">
                <div className="mk-hero-collage" ref={heroFrameRef}>
                  {HERO_WORKS.map((work) => (
                    <figure
                      key={work.id}
                      className={`mk-hero-work ${work.spanClass} mk-hero-work-${work.id}`}
                    >
                      <img src={work.image} alt={work.alt} />
                      <figcaption className="mk-hero-work-cap">
                        <strong>{work.title}</strong>
                        <span>{work.subtitle}</span>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            01. COMPANY OVERVIEW
        ==================================================================== */}
        <section id="about" className="mk-section mk-band-white">
          <div className="mk-container">
            <div className="mk-overview-grid">
              <div className="mk-overview-story mk-reveal">
                <div className="mk-eyebrow">Company Overview</div>
                <h2 className="mk-h2">Connecting Classroom Learning With Real Engineering Practice</h2>
                <p className="mk-overview-copy">
                  Mekaro India helps schools bring hands-on robotics education, structured STEM
                  programs, and turnkey laboratories into active classrooms—supported by our
                  engineering hardware store at{" "}
                  <Link to="/store" className="mk-inline-link">
                    /store
                  </Link>
                  .
                </p>
              </div>

              <div className="mk-pillars-collage mk-reveal">
                {ABOUT_PILLARS.map((pillar) => (
                  <figure key={pillar.code} className={`mk-pillar-tile ${pillar.spanClass}`}>
                    <img src={pillar.image} alt={pillar.alt} />
                    <figcaption className="mk-pillar-caption">
                      <em>{pillar.code}</em>
                      <div>
                        <strong>{pillar.title}</strong>
                        <span>{pillar.subtitle}</span>
                      </div>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            02. SERVICES — VARIED EDITORIAL LEDGER + SPOTLIGHT
        ==================================================================== */}
        <section id="solutions" className="mk-section mk-band-warm">
          <div className="mk-container">
            <div className="mk-section-head mk-reveal">
              <div>
                <div className="mk-eyebrow">Institutional Solutions</div>
                <h2 className="mk-h2">Core Capabilities for Schools &amp; Academic Institutions</h2>
              </div>
              <p className="mk-lead">
                Select a service to view its delivery model, hardware scope, and school deliverables.
              </p>
            </div>

            <div className="mk-solutions-layout mk-reveal">
              {/* Left Service Index (Interactive on Desktop, Expandable Accordion on Mobile) */}
              <div className="mk-service-ledger" role="tablist" aria-label="Mekaro Institutional Services">
                {SOLUTIONS.map((svc) => {
                  const isActive = svc.id === activeService.id;
                  return (
                    <div key={svc.id} className={`mk-service-row ${isActive ? "is-active" : ""}`}>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        className="mk-service-trigger"
                        onClick={() => setSelectedServiceId(svc.id)}
                      >
                        <span className="mk-service-num">{svc.code}</span>
                        <span className="mk-service-meta">
                          <span className="mk-service-title">{svc.title}</span>
                          <span className="mk-service-short">{svc.shortDesc}</span>
                        </span>
                        <FaArrowRight className="mk-service-arrow" />
                      </button>

                      {/* Mobile Inline Details */}
                      {isActive && (
                        <div className="mk-mobile-service-panel">
                          <p className="mk-mobile-service-summary">{svc.summary}</p>
                          <div className="mk-mobile-service-specs">
                            {svc.specs.map((sp) => (
                              <div key={sp.label} className="mk-mobile-spec-pill">
                                <span>{sp.label}</span>
                                <strong>{sp.value}</strong>
                              </div>
                            ))}
                          </div>
                          <ul className="mk-mobile-service-list">
                            {svc.deliverables.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                          <button
                            type="button"
                            className="mk-btn mk-btn-cyan"
                            onClick={() => enquireForRequirement(svc.requirementValue)}
                          >
                            Request Proposal <FaArrowRight />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Right Desktop Editorial Spotlight Panel */}
              <div className="mk-service-spotlight" role="tabpanel">
                <div className="mk-spotlight-top">
                  <div className="mk-spotlight-visual">
                    <img
                      src={activeService.image}
                      alt={activeService.title}
                      style={{ objectPosition: activeService.imageFocus || "center center" }}
                      width="720"
                      height="440"
                    />
                  </div>
                  <div className="mk-spotlight-intro">
                    <span className="mk-spotlight-kicker">{activeService.tag}</span>
                    <h3>
                      {activeService.code}. {activeService.title}
                    </h3>
                    <p>{activeService.summary}</p>
                  </div>
                </div>

                <div className="mk-service-specs">
                  {activeService.specs.map((spec) => (
                    <div key={spec.label} className="mk-spec-cell">
                      <span>{spec.label}</span>
                      <strong>{spec.value}</strong>
                    </div>
                  ))}
                </div>

                <div className="mk-spotlight-body">
                  <div className="mk-service-deliverables">
                    <span className="mk-deliverables-label">Included Deliverables</span>
                    <ul>
                      {activeService.deliverables.map((item) => (
                        <li key={item}>
                          <FaCheck />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mk-spotlight-actions">
                    <span className="mk-spotlight-note">
                      Scoped to your grade levels, room dimensions, and academic schedule.
                    </span>
                    <button
                      type="button"
                      className="mk-btn mk-btn-primary"
                      onClick={() => enquireForRequirement(activeService.requirementValue)}
                    >
                      Request Proposal <FaArrowRight />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            03. EDUCATION PROGRAMS — REAL LEARNING MODULES & SCHEMATICS
        ==================================================================== */}
        <section id="education" className="mk-section mk-band-white">
          <div className="mk-container">
            <div className="mk-section-head mk-reveal">
              <div>
                <div className="mk-eyebrow">Education Programs</div>
                <h2 className="mk-h2">What Students Actually Build and Master</h2>
              </div>
              <p className="mk-lead">
                Explore the practical engineering themes covered across Mekaro&apos;s hands-on sessions,
                workshops, and hardware learning modules.
              </p>
            </div>

            <div className="mk-reveal">
              <div className="mk-tabs-bar" role="tablist" aria-label="Learning Themes">
                {EDUCATION_TRACKS.map((track) => (
                  <button
                    key={track.id}
                    type="button"
                    role="tab"
                    aria-selected={track.id === activeTrack.id}
                    className={`mk-tab-btn ${track.id === activeTrack.id ? "is-active" : ""}`}
                    onClick={() => setActiveTrackId(track.id)}
                  >
                    {track.label}
                  </button>
                ))}
              </div>

              <div className="mk-edu-stage" role="tabpanel">
                <div className="mk-edu-details">
                  <h3>{activeTrack.title}</h3>
                  <p className="mk-edu-summary">{activeTrack.summary}</p>

                  <div className="mk-edu-topics">
                    {activeTrack.topics.map((topic) => (
                      <div key={topic.name} className="mk-topic-item">
                        <strong>{topic.name}</strong>
                        <span>{topic.detail}</span>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
                    <button
                      type="button"
                      className="mk-btn mk-btn-primary"
                      onClick={() => enquireForRequirement("STEM Curriculum Partnership")}
                    >
                      Discuss Curriculum Alignment <FaArrowRight />
                    </button>
                    <Link to="/store/workshops" className="mk-btn mk-btn-outline">
                      View Technical Workshops
                    </Link>
                  </div>
                </div>

                <div className="mk-edu-schematic">
                  <ProgramSchematic trackId={activeTrack.id} />
                  <div className="mk-schematic-note">
                    <span>{activeTrack.code}</span>
                    <span>HANDS-ON LEARNING ARCHITECTURE</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            04. ROBOTICS LABORATORY SOLUTIONS (CONNECTED ARCHITECTURAL TIMELINE)
        ==================================================================== */}
        <section id="laboratories" className="mk-section mk-band-white">
          <div className="mk-container">
            <div className="mk-lab-intro mk-reveal">
              <div className="mk-lab-copy">
                <div className="mk-eyebrow">Robotics Laboratory Solutions</div>
                <h2 className="mk-h2">Turnkey Robotics &amp; STEM Laboratories Built for Active Classrooms</h2>
                <p className="mk-lead">
                  A school laboratory succeeds when layout, power access, workbenches, computing tools,
                  and robotics kits are engineered together. Mekaro manages the full setup lifecycle so
                  your facility opens ready for real instruction.
                </p>

                <ul className="mk-lab-checklist">
                  {LAB_CHECKLIST.map((item) => (
                    <li key={item}>
                      <FaCheck />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mk-lab-media-col">
                <div className="mk-lab-media">
                  <img
                    src="/assets/corporate/stem-lab-environment.jpg"
                    alt="Organized institutional STEM lab with CAD stations, 3D printing bay, and storage"
                    loading="lazy"
                    width="1200"
                    height="750"
                  />
                </div>
                <div className="mk-lab-cta-bar">
                  <span>Ready to scope a campus laboratory?</span>
                  <button
                    type="button"
                    className="mk-btn mk-btn-cyan"
                    onClick={() => enquireForRequirement("Robotics Laboratory Setup")}
                  >
                    Schedule a Laboratory Consultation <FaArrowRight />
                  </button>
                </div>
              </div>
            </div>

            <div className="mk-lifecycle-head mk-reveal">
              <h3>Complete 5-Stage Laboratory Setup Lifecycle</h3>
            </div>

            <ol className="mk-lifecycle-timeline mk-reveal">
              {LAB_LIFECYCLE.map((stage, idx) => (
                <li key={stage.step} className="mk-timeline-step">
                  <div className="mk-timeline-node-row" aria-hidden="true">
                    <span className="mk-timeline-node">0{idx + 1}</span>
                    <span className="mk-timeline-line" />
                  </div>
                  <h4>{stage.title}</h4>
                  <p>{stage.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ===================================================================
            05. SCHOOL PARTNERSHIPS & HOW A SCHOOL WORKS WITH MEKARO
        ==================================================================== */}
        <section id="partnerships" className="mk-section mk-band-warm">
          <div className="mk-container">
            <div className="mk-partnership-split">
              <div className="mk-partner-pillars mk-reveal">
                <div className="mk-eyebrow">Partnerships &amp; Process</div>
                <h2 className="mk-h2">School Partnerships Built Around Clarity and Reliability</h2>
                <p className="mk-overview-copy">
                  We work directly with school management, principals, and academic coordinators through
                  a transparent, milestone-based engagement model.
                </p>

                <ul className="mk-partner-list">
                  {PARTNERSHIP_FRAMEWORK.map((item, idx) => (
                    <li key={item}>
                      <span>0{idx + 1}</span>
                      <div>
                        <strong>{item}</strong>
                      </div>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  className="mk-btn mk-btn-primary"
                  onClick={() => enquireForRequirement("School Institutional Partnership")}
                >
                  Plan Your School&apos;s STEM Initiative <FaArrowRight />
                </button>
              </div>

              <div className="mk-process-matrix mk-reveal">
                <div className="mk-matrix-head">
                  <h3>How a School Works With Mekaro</h3>
                  <p>Clear role division from first enquiry through academic term delivery.</p>
                </div>

                <div className="mk-matrix-row is-header">
                  <div>Stage</div>
                  <div>Mekaro Handles</div>
                  <div>Institution Provides</div>
                </div>

                {PARTNERSHIP_STEPS_PROCESS.map((row) => (
                  <div key={row.step} className="mk-matrix-row">
                    <div className="mk-matrix-step">
                      <span>{row.step}</span>
                      <strong>{row.title}</strong>
                    </div>
                    <div>{row.mekaro}</div>
                    <div style={{ color: "var(--mk-muted)" }}>{row.school}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            06. WHY MEKARO & INSTITUTIONAL FAQ
        ==================================================================== */}
        <section id="why-mekaro" className="mk-section mk-band-stone">
          <div className="mk-container">
            <div className="mk-section-head mk-reveal">
              <div>
                <div className="mk-eyebrow">Why Choose Mekaro</div>
                <h2 className="mk-h2">Built Around Technical Capability &amp; Institutional Trust</h2>
              </div>
              <p className="mk-lead">
                Educational clarity paired with reliable laboratory hardware and engineering support.
              </p>
            </div>

            <div className="mk-why-faq-grid">
              <div className="mk-why-col mk-reveal">
                <div className="mk-why-cards">
                  {WHY_MEKARO_ITEMS.map((item) => (
                    <article key={item.title} className="mk-why-card">
                      <div className="mk-why-card-media">
                        <img src={item.image} alt={item.alt} />
                      </div>
                      <div className="mk-why-card-body">
                        <span>{item.code}</span>
                        <strong>{item.title}</strong>
                        <p>{item.detail}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              <div id="faq" className="mk-faq-col mk-reveal">
                <h3>Frequently Asked Questions</h3>
                <div>
                  {FAQS.map((faq, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div key={faq.q} className={`mk-faq-item ${isOpen ? "is-open" : ""}`}>
                        <button
                          type="button"
                          className="mk-faq-trigger"
                          aria-expanded={isOpen}
                          onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                        >
                          <span>{faq.q}</span>
                          <FaChevronDown className="mk-faq-icon" />
                        </button>
                        {isOpen && <div className="mk-faq-panel">{faq.a}</div>}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            07. INSTITUTIONAL CONTACT & ENQUIRY
        ==================================================================== */}
        <section id="contact" className="mk-section mk-band-white">
          <div className="mk-container">
            <div className="mk-contact-grid">
              <div className="mk-contact-info mk-reveal">
                <div className="mk-eyebrow">Consultation &amp; Proposals</div>
                <h2 className="mk-h2">Let&apos;s Plan Your School&apos;s Next STEM Initiative.</h2>
                <p className="mk-overview-copy">
                  Share your requirements below to request a consultation or tailored proposal.
                </p>

                <div className="mk-contact-cards">
                  <div className="mk-contact-row">
                    <FaEnvelope />
                    <div>
                      <strong>Institutional Enquiries</strong>
                      <a href="mailto:mekaro.india@gmail.com">mekaro.india@gmail.com</a>
                    </div>
                  </div>
                  <div className="mk-contact-row">
                    <FaMapMarkerAlt />
                    <div>
                      <strong>Operations Location</strong>
                      <span>Ambattur, Chennai, Tamil Nadu, India</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mk-form-wrap mk-reveal">
                <form onSubmit={handleEnquirySubmit} noValidate>
                  <div className="mk-form-row">
                    <div className="mk-field">
                      <label htmlFor="mk-name">Full Name *</label>
                      <input
                        id="mk-name"
                        name="name"
                        type="text"
                        className="mk-input"
                        placeholder="Principal / Coordinator Name"
                        value={form.name}
                        onChange={handleFieldChange}
                        required
                      />
                      {fieldErrors.name && <span className="mk-field-error">{fieldErrors.name}</span>}
                    </div>

                    <div className="mk-field">
                      <label htmlFor="mk-designation">Designation</label>
                      <input
                        id="mk-designation"
                        name="designation"
                        type="text"
                        className="mk-input"
                        placeholder="Principal, Management, STEM Lead"
                        value={form.designation}
                        onChange={handleFieldChange}
                      />
                    </div>
                  </div>

                  <div className="mk-form-row">
                    <div className="mk-field">
                      <label htmlFor="mk-institution">School / Institution *</label>
                      <input
                        id="mk-institution"
                        name="institution"
                        type="text"
                        className="mk-input"
                        placeholder="Institution Name"
                        value={form.institution}
                        onChange={handleFieldChange}
                        required
                      />
                      {fieldErrors.institution && (
                        <span className="mk-field-error">{fieldErrors.institution}</span>
                      )}
                    </div>

                    <div className="mk-field">
                      <label htmlFor="mk-city">City</label>
                      <input
                        id="mk-city"
                        name="city"
                        type="text"
                        className="mk-input"
                        placeholder="e.g., Chennai"
                        value={form.city}
                        onChange={handleFieldChange}
                      />
                    </div>
                  </div>

                  <div className="mk-form-row">
                    <div className="mk-field">
                      <label htmlFor="mk-email">Email Address *</label>
                      <input
                        id="mk-email"
                        name="email"
                        type="email"
                        className="mk-input"
                        placeholder="principal@school.edu"
                        value={form.email}
                        onChange={handleFieldChange}
                        required
                      />
                      {fieldErrors.email && <span className="mk-field-error">{fieldErrors.email}</span>}
                    </div>

                    <div className="mk-field">
                      <label htmlFor="mk-phone">Phone Number *</label>
                      <input
                        id="mk-phone"
                        name="phone"
                        type="tel"
                        className="mk-input"
                        placeholder="+91 98765 43210"
                        value={form.phone}
                        onChange={handleFieldChange}
                        required
                      />
                      {fieldErrors.phone && <span className="mk-field-error">{fieldErrors.phone}</span>}
                    </div>
                  </div>

                  <div className="mk-field">
                    <label htmlFor="mk-requirement">Requirement Type</label>
                    <select
                      id="mk-requirement"
                      name="requirementType"
                      className="mk-select"
                      value={form.requirementType}
                      onChange={handleFieldChange}
                    >
                      <option value="Robotics Laboratory Setup">Robotics Laboratory Setup</option>
                      <option value="Robotics Education Program">Robotics Education Program</option>
                      <option value="STEM Curriculum Partnership">STEM Curriculum Partnership</option>
                      <option value="School Institutional Partnership">School Institutional Partnership</option>
                      <option value="Projects & Prototyping Support">Projects &amp; Prototyping Support</option>
                      <option value="Curriculum & Educator Support">Curriculum &amp; Educator Support</option>
                      <option value="Custom Institutional Quotation">Custom Institutional Quotation</option>
                    </select>
                  </div>

                  <div className="mk-field">
                    <label htmlFor="mk-message">Requirements / Message *</label>
                    <textarea
                      id="mk-message"
                      name="message"
                      className="mk-textarea"
                      placeholder="Share your grade levels, room dimensions or batch size, and program interests..."
                      value={form.message}
                      onChange={handleFieldChange}
                      required
                    />
                    {fieldErrors.message && <span className="mk-field-error">{fieldErrors.message}</span>}
                  </div>

                  <button
                    type="submit"
                    className="mk-btn mk-btn-primary"
                    disabled={submitting}
                    style={{ width: "100%", padding: "13px 20px" }}
                  >
                    {submitting ? "Submitting Enquiry..." : "Submit Institutional Enquiry"}
                    {!submitting && <FaArrowRight />}
                  </button>

                  {submitState.message && (
                    <div
                      role={submitState.type === "error" ? "alert" : "status"}
                      className={`mk-status-banner ${submitState.type === "success" ? "is-success" : "is-error"
                        }`}
                    >
                      {submitState.message}
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            FOUNDING LEADERSHIP
        ==================================================================== */}
        <section id="leadership" className="mk-section mk-band-warm">
          <div className="mk-container">
            <div className="mk-section-head mk-reveal">
              <div>
                <div className="mk-eyebrow">Founding Leadership</div>
                <h2 className="mk-h2">The Founding Team Behind Mekaro India</h2>
              </div>
              <Link to="/store/team" className="mk-btn mk-btn-outline">
                Instructors &amp; Technical Staff <FaArrowRight />
              </Link>
            </div>

            <div className="mk-leadership-grid mk-reveal">
              {coreTeam.map((leader, idx) => (
                <article key={leader.id} className="mk-leader-card">
                  <span className="mk-leader-idx">0{idx + 1}</span>
                  <div className="mk-leader-info">
                    <div className="mk-leader-heading">
                      <h3 className="mk-leader-name">{leader.name}</h3>
                      <span className="mk-leader-role">{leader.role}</span>
                    </div>
                    <p className="mk-leader-focus">
                      {FOUNDER_FOCUS[leader.id] || leader.role}
                    </p>
                  </div>
                  {leader.linkedin && (
                    <a
                      href={leader.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mk-leader-linkedin"
                      aria-label={`${leader.name} on LinkedIn`}
                    >
                      <FaLinkedin />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
