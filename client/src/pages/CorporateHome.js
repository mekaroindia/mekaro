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
import { getImageUrl } from "../utils/imageUtils";
import "./CorporateHome.css";

const FOUNDER_PHOTOS = {
  1: "/media/Coreteam/harish.jpg",
  2: "/media/Coreteam/kannan.jpg",
  3: "/media/Coreteam/hari.jpg",
  4: "/media/Coreteam/ash.jpg",
};

const SOLUTIONS = [
  {
    id: "robotics-education",
    code: "01",
    title: "Robotics Education",
    shortDesc: "Structured hands-on robotics modules, electronics fundamentals, and applied engineering projects.",
    image: "/assets/neon_robotics_banner_v2.png",
    tag: "ROBOTICS EDUCATION · APPLIED HARDWARE",
    whatItIs:
      "Cohort-based robotics instruction combining electronics fundamentals, programming, sensors, actuators, and mechanical construction.",
    whatSchoolReceives: [
      "Hands-on robotics kits and calibrated sensor-actuator builds",
      "Guided microcontroller programming and system wiring",
      "Supervised student projects focused on engineering problem-solving",
    ],
    howDelivered:
      "Delivered through structured lab sessions, educator-led workshops, and progressive build milestones.",
    requirementValue: "Robotics Education Program",
  },
  {
    id: "stem-programs",
    code: "02",
    title: "STEM Education Programs",
    shortDesc: "Practical experimentation, design thinking, and project-based learning for technical confidence.",
    image: "/assets/corporate/hardware-kit-ecosystem.jpg",
    tag: "STEM PROGRAMS · DESIGN THINKING",
    whatItIs:
      "Interdisciplinary science, technology, engineering, and mathematics learning built around guided physical experimentation.",
    whatSchoolReceives: [
      "Grade-appropriate activities aligned with classroom readiness",
      "Design thinking workflows from concept sketch to test prototype",
      "Structured project-based assessments and practical confidence",
    ],
    howDelivered:
      "Planned jointly with school academic coordinators to complement classroom science and computer studies.",
    requirementValue: "STEM Curriculum Partnership",
  },
  {
    id: "lab-setup",
    code: "03",
    title: "Robotics Laboratory Setup",
    shortDesc: "End-to-end lab planning, furniture, equipment, electronics inventory, 3D printing, and commissioning.",
    image: "/assets/corporate/stem-lab-environment.jpg",
    tag: "TURNKEY INFRASTRUCTURE · LAB SETUP",
    whatItIs:
      "A complete institutional service to design, equip, install, and commission a functional school robotics and STEM laboratory.",
    whatSchoolReceives: [
      "Requirement scoping, spatial layout planning, and lab zoning",
      "Purpose-built lab furniture, computers, tools, and 3D printers",
      "Modular robotics kits, electronics components, and verification commissioning",
    ],
    howDelivered:
      "Executed across discovery, spatial design, hardware supply, on-site installation, and readiness checks.",
    requirementValue: "Robotics Laboratory Setup",
  },
  {
    id: "institutional-solutions",
    code: "04",
    title: "School Institutional Solutions",
    shortDesc: "Long-term institutional partnerships supporting curriculum implementation and lab utilisation.",
    image: "/assets/neon_robotics_banner.png",
    tag: "INSTITUTIONAL PARTNERSHIPS · ENABLEMENT",
    whatItIs:
      "Ongoing academic and operational collaboration enabling schools to run consistent STEM and robotics programs.",
    whatSchoolReceives: [
      "Structured program planning and academic term integration",
      "Educator onboarding, teaching alignment, and laboratory utilisation support",
      "Periodic program reviews and continued technical assistance",
    ],
    howDelivered:
      "Partnering directly with school management, principals, and STEM coordinators from planning through execution.",
    requirementValue: "School Institutional Partnership",
  },
  {
    id: "projects-innovation",
    code: "05",
    title: "Projects & Innovation",
    shortDesc: "Guided student engineering prototypes, blueprints, and working hardware documentation.",
    image: "/assets/neon_robotics_banner_v2.png",
    tag: "HARDWARE PROTOTYPING · STUDENT BUILDS",
    whatItIs:
      "Practical project building where students move from circuit schematics and code to testable physical mechanisms.",
    whatSchoolReceives: [
      "Working prototype architectures across automation and IoT",
      "Access to curated electronics components and reference blueprints",
      "Documentation practices for exhibitions and technical reviews",
    ],
    howDelivered:
      "Supported through Mekaro's project repository, prototype hardware store, and technical guidance.",
    requirementValue: "Projects & Prototyping Support",
  },
  {
    id: "curriculum-support",
    code: "06",
    title: "Curriculum & Learning Support",
    shortDesc: "Practical session guides, hardware documentation, and technical mentoring resources.",
    image: "/assets/corporate/hardware-kit-ecosystem.jpg",
    tag: "EDUCATOR ENABLEMENT · LEARNING RESOURCES",
    whatItIs:
      "Operational teaching documentation and practical lab references designed so educators run sessions reliably.",
    whatSchoolReceives: [
      "Activity guides mapped to laboratory equipment and kits",
      "Hardware safety notes and troubleshooting checklists",
      "Digital project files and component specification support",
    ],
    howDelivered:
      "Provided alongside lab commissioning and institutional partnership onboarding.",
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
    title: "Unified Education + Hardware Ecosystem",
    detail:
      "Unlike vendors that only sell disconnected kits or theory slides, Mekaro connects classroom programs with real prototyping hardware and lab setups.",
  },
  {
    title: "Designed Around Institutional Practicality",
    detail:
      "Spaces, kit organization, and session activities are planned so teachers can manage full student batches smoothly.",
  },
  {
    title: "Complete Laboratory Infrastructure Support",
    detail:
      "From floor layout and ergonomic workbenches to 3D printers, computers, and electronics inventories, every element is scoped coherently.",
  },
  {
    title: "Practical Project-Led Pedagogy",
    detail:
      "Students build working circuits, sensor-driven mechanisms, and tangible engineering prototypes rather than memorizing concepts.",
  },
  {
    title: "Transparent Process & Direct Technical Support",
    detail:
      "Schools receive clear requirement documentation, verified equipment lists, and responsive assistance without exaggerated claims.",
  },
  {
    title: "Educator Enablement Included",
    detail:
      "Labs remain active throughout the academic year when faculty receive clear workflows, reference blueprints, and practical orientation.",
  },
];

const FAQS = [
  {
    q: "What does a school robotics laboratory require?",
    a: "A functional school robotics laboratory requires dedicated workspace with workbenches, accessible power outlets, computing stations for programming and CAD, robotics and electronics kits organized in storage bins, basic testing tools, and prototyping equipment such as 3D printers.",
  },
  {
    q: "Can Mekaro plan and set up a complete robotics laboratory?",
    a: "Yes. Mekaro handles requirement scoping, spatial planning, furniture and workstation coordination, robotics kits, electronics supplies, 3D printing equipment, installation, and commissioning.",
  },
  {
    q: "How does a school determine which grade levels can participate?",
    a: "During discovery, Mekaro works with your school coordinators to align learning themes—from foundational electronics and mechanical assembly to programming and prototyping—around your participating grade levels.",
  },
  {
    q: "Does Mekaro provide educator orientation and curriculum support?",
    a: "Yes. Institutional setups and partnerships include educator onboarding and practical session resources so teachers can guide lab activities confidently.",
  },
  {
    q: "Can a school request a customised proposal and quotation?",
    a: "Yes. Every school has different room dimensions, batch sizes, and budget priorities. Use the institutional enquiry form below to request a tailored specification and quotation.",
  },
  {
    q: "How does the institutional partnership process begin?",
    a: "Begin by sharing your institution's requirements through our contact section or emailing mekaro.india@gmail.com. We schedule an initial consultation to review space and educational objectives before drafting a structured plan.",
  },
  {
    q: "Can schools or students also source components individually?",
    a: "Yes. Verified robotics parts, development boards, sensors, drone parts, and 3D printer components are available directly through the Mekaro Store at /store.",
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

  const [projects, setProjects] = useState([]);
  const [projectsLoaded, setProjectsLoaded] = useState(false);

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

  // Fetch showcase projects & innovative builds gracefully
  useEffect(() => {
    let active = true;
    Promise.allSettled([
      API.get("/api/projects/showcase/"),
      API.get("/api/products/?is_innovative_project=true"),
    ])
      .then((results) => {
        if (!active) return;
        const list = [];
        const showcaseRes = results[0];
        const prodRes = results[1];

        if (showcaseRes.status === "fulfilled" && Array.isArray(showcaseRes.value?.data)) {
          showcaseRes.value.data.slice(0, 3).forEach((item) => {
            list.push({
              id: `proj-${item.id}`,
              title: item.title || "Engineering Project",
              description:
                item.description ||
                "Hands-on robotics and embedded prototype documented for student learners.",
              tag: item.category || "Robotics & Embedded Systems",
              image: getImageUrl(item.image) || "/assets/neon_robotics_banner_v2.png",
              to: "/store/projects",
            });
          });
        }

        if (prodRes.status === "fulfilled") {
          const prodItems = Array.isArray(prodRes.value?.data?.results)
            ? prodRes.value.data.results
            : Array.isArray(prodRes.value?.data)
            ? prodRes.value.data
            : [];
          prodItems.slice(0, Math.max(0, 3 - list.length)).forEach((p) => {
            const firstImg =
              p.product_images?.[0]?.image ||
              (Array.isArray(p.images) && p.images[0]) ||
              null;
            list.push({
              id: `prod-${p.id}`,
              title: p.title,
              description:
                p.description ||
                "Hardware build kit curated for hands-on experimentation and classroom projects.",
              tag: p.category?.name || "Hardware Innovation Kit",
              image: getImageUrl(firstImg) || "/assets/corporate/hardware-kit-ecosystem.jpg",
              to: `/store/product/${p.id}`,
            });
          });
        }

        setProjects(list);
      })
      .finally(() => {
        if (active) setProjectsLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  // Scroll state + active nav section tracking + parallax
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const sectionIds = ["about", "solutions", "education", "laboratories", "projects", "contact"];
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
      await API.post("/api/enquiries/", {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        organization: orgMeta,
        message: `[${form.requirementType}] ${form.message.trim()}`,
      });
      lastSubmittedHashRef.current = payloadHash;
      toast.success("Enquiry submitted successfully.");
      setSubmitState({
        type: "success",
        message:
          "Thank you. Your institutional enquiry has been received by our team and will be reviewed shortly.",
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
            <span className="mk-logo-tag">ROBOTICS &amp; STEM</span>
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
              className={`mk-nav-link ${activeNav === "projects" ? "is-active" : ""}`}
              onClick={() => scrollToSection("projects")}
            >
              Projects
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
          <button type="button" className="mk-drawer-link" onClick={() => scrollToSection("projects")}>
            Projects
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
                <div className="mk-eyebrow">00 · MEKARO INDIA — INSTITUTIONAL ROBOTICS &amp; STEM</div>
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

                <div className="mk-audience-strip">
                  <div className="mk-audience-item">
                    <strong>School Management &amp; Principals</strong>
                    <span>Turnkey STEM infrastructure &amp; transparent institutional planning</span>
                  </div>
                  <div className="mk-audience-item">
                    <strong>STEM Coordinators &amp; Educators</strong>
                    <span>Practical learning tracks, hardware kits &amp; teaching enablement</span>
                  </div>
                </div>
              </div>

              <div className="mk-hero-media mk-hero-anim-2">
                <div className="mk-hero-primary-frame" ref={heroFrameRef}>
                  <img
                    src="/assets/corporate/stem-lab-environment.jpg"
                    alt="Modern school robotics and STEM laboratory equipped with workbenches, 3D printers, and CAD stations"
                    className="mk-hero-primary-img"
                    width="1200"
                    height="750"
                  />
                  <div className="mk-hero-caption">
                    <strong>Institutional Robotics Lab Environment</strong>
                    <span>PLANNING · COMMISSIONING</span>
                  </div>
                </div>

                <div className="mk-hero-inset">
                  <img
                    src="/assets/corporate/hardware-kit-ecosystem.jpg"
                    alt="Curated robotics controllers, ultrasonic sensors, servo actuators, and precision lab tools"
                    width="420"
                    height="264"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            01. COMPANY OVERVIEW & VERIFIED LEADERSHIP
        ==================================================================== */}
        <section id="about" className="mk-section mk-band-white">
          <div className="mk-container">
            <div className="mk-overview-grid">
              <div className="mk-overview-story mk-reveal">
                <div className="mk-eyebrow">01 · Company Overview</div>
                <h2 className="mk-h2">Connecting Classroom Learning With Real Engineering Practice</h2>
                <p className="mk-overview-copy">
                  Mekaro India was established to bridge the gap between conceptual science education
                  and functional engineering execution. We support schools in moving beyond rote
                  demonstrations so students learn by building, testing, and refining physical
                  systems.
                </p>
                <p className="mk-overview-copy">
                  Our work operates at the intersection of four disciplines: structured education,
                  applied robotics technology, practical engineering workflows, and physical laboratory
                  infrastructure—reinforced by an active engineering components store at{" "}
                  <Link to="/store" className="mk-inline-link">
                    /store
                  </Link>
                  .
                </p>

                <div className="mk-pillars-matrix">
                  <div className="mk-pillar-cell">
                    <strong>Education</strong>
                    <span>Structured concepts built around progressive classroom labs.</span>
                  </div>
                  <div className="mk-pillar-cell">
                    <strong>Technology</strong>
                    <span>Controllers, sensors, motors, and embedded automation tools.</span>
                  </div>
                  <div className="mk-pillar-cell">
                    <strong>Engineering</strong>
                    <span>Design thinking, wiring discipline, CAD, and 3D prototyping.</span>
                  </div>
                  <div className="mk-pillar-cell">
                    <strong>Practical Innovation</strong>
                    <span>Following Build · Break · Make from sketch to testable build.</span>
                  </div>
                </div>
              </div>

              <div className="mk-overview-team mk-reveal">
                <div className="mk-team-header">
                  <h3>Founding Leadership</h3>
                  <Link to="/store/team" className="mk-inline-link">
                    View Instructors &amp; Technical Staff <FaArrowRight />
                  </Link>
                </div>

                <div className="mk-team-grid">
                  {coreTeam.map((leader) => (
                    <article key={leader.id} className="mk-leader-card">
                      <div className="mk-leader-media">
                        <img
                          src={FOUNDER_PHOTOS[leader.id] || "/mekaro_logo.png"}
                          alt={`${leader.name} — ${leader.role}`}
                          className="mk-leader-img"
                          loading="lazy"
                          width="480"
                          height="360"
                        />
                      </div>
                      <div className="mk-leader-body">
                        <div className="mk-leader-top">
                          <div>
                            <h4 className="mk-leader-name">{leader.name}</h4>
                            <p className="mk-leader-role">{leader.role}</p>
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
                        </div>
                        <p className="mk-leader-bio">{leader.bio}</p>
                      </div>
                    </article>
                  ))}
                </div>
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
                <div className="mk-eyebrow">02 · Institutional Solutions</div>
                <h2 className="mk-h2">Core Capabilities for Schools &amp; Academic Institutions</h2>
              </div>
              <p className="mk-lead">
                Select any service area to examine what is included, how Mekaro delivers it, and how
                your school can initiate a tailored engagement.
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
                          <p style={{ fontSize: "0.88rem", marginBottom: "10px" }}>
                            <strong>What it is:</strong> {svc.whatItIs}
                          </p>
                          <p style={{ fontSize: "0.86rem", marginBottom: "8px" }}>
                            <strong>What the school receives:</strong>
                          </p>
                          <ul style={{ margin: "0 0 10px", paddingLeft: "18px", fontSize: "0.85rem" }}>
                            {svc.whatSchoolReceives.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                          <p style={{ fontSize: "0.86rem", marginBottom: "12px" }}>
                            <strong>How Mekaro delivers it:</strong> {svc.howDelivered}
                          </p>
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
                <div className="mk-spotlight-visual">
                  <img
                    src={activeService.image}
                    alt={activeService.title}
                    width="900"
                    height="450"
                  />
                  <span className="mk-spotlight-tag">{activeService.tag}</span>
                </div>

                <div className="mk-spotlight-body">
                  <h3>
                    {activeService.code}. {activeService.title}
                  </h3>

                  <div className="mk-service-quad">
                    <div className="mk-quad-cell">
                      <span>What It Is</span>
                      <p>{activeService.whatItIs}</p>
                    </div>
                    <div className="mk-quad-cell">
                      <span>How Mekaro Delivers It</span>
                      <p>{activeService.howDelivered}</p>
                    </div>
                    <div className="mk-quad-cell" style={{ gridColumn: "1 / -1" }}>
                      <span>What The School Receives</span>
                      <ul>
                        {activeService.whatSchoolReceives.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mk-spotlight-actions">
                    <span style={{ fontSize: "0.86rem", color: "var(--mk-muted)" }}>
                      <strong>Next step:</strong> Share your institution&apos;s scope for a tailored plan.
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
                <div className="mk-eyebrow">03 · Education Programs</div>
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
            04. ROBOTICS LABORATORY SOLUTIONS (DARK BLUEPRINT ANCHOR BAND)
        ==================================================================== */}
        <section id="laboratories" className="mk-section mk-band-dark">
          <div className="mk-container">
            <div className="mk-lab-intro mk-reveal">
              <div className="mk-lab-copy">
                <div className="mk-eyebrow">04 · Robotics Laboratory Solutions</div>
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

                <div style={{ marginTop: "28px", display: "flex", flexWrap: "wrap", gap: "12px" }}>
                  <button
                    type="button"
                    className="mk-btn mk-btn-cyan"
                    onClick={() => enquireForRequirement("Robotics Laboratory Setup")}
                  >
                    Schedule a Laboratory Consultation <FaArrowRight />
                  </button>
                </div>
              </div>

              <div className="mk-lab-media">
                <img
                  src="/assets/corporate/stem-lab-environment.jpg"
                  alt="Organized institutional STEM lab with CAD stations, 3D printing bay, and storage"
                  loading="lazy"
                  width="1200"
                  height="750"
                />
              </div>
            </div>

            <div className="mk-lifecycle-head mk-reveal">
              <h3>Complete 5-Stage Laboratory Setup Lifecycle</h3>
              <span>DISCOVERY → PLANNING → IMPLEMENTATION → COMMISSIONING → ENABLEMENT</span>
            </div>

            <div className="mk-lifecycle-grid mk-reveal">
              {LAB_LIFECYCLE.map((stage) => (
                <div key={stage.step} className="mk-stage-card">
                  <span className="mk-stage-code">{stage.step}</span>
                  <h4>{stage.title}</h4>
                  <p>{stage.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===================================================================
            05. SCHOOL PARTNERSHIPS & HOW A SCHOOL WORKS WITH MEKARO
        ==================================================================== */}
        <section id="partnerships" className="mk-section mk-band-warm">
          <div className="mk-container">
            <div className="mk-partnership-split">
              <div className="mk-partner-pillars mk-reveal">
                <div className="mk-eyebrow">05 · Partnerships &amp; Process</div>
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
            06. PROJECT PORTFOLIO
        ==================================================================== */}
        <section id="projects" className="mk-section mk-band-white">
          <div className="mk-container">
            <div className="mk-section-head mk-reveal">
              <div>
                <div className="mk-eyebrow">06 · Project Portfolio</div>
                <h2 className="mk-h2">Hardware Prototyping &amp; Project Ecosystem</h2>
              </div>
              <Link to="/store/projects" className="mk-btn mk-btn-outline">
                Explore All Engineering Projects <FaArrowRight />
              </Link>
            </div>

            {projects.length > 0 ? (
              <div className="mk-portfolio-grid mk-reveal">
                <article className="mk-featured-project">
                  <div className="mk-featured-img-wrap">
                    <img
                      src={projects[0].image}
                      alt={projects[0].title}
                      loading="lazy"
                      width="960"
                      height="540"
                    />
                  </div>
                  <div className="mk-featured-body">
                    <span className="mk-tech-tag">{projects[0].tag}</span>
                    <h3>{projects[0].title}</h3>
                    <p>{projects[0].description}</p>
                    <div className="mk-portfolio-actions">
                      <Link to={projects[0].to} className="mk-btn mk-btn-primary">
                        View Project <FaArrowRight />
                      </Link>
                    </div>
                  </div>
                </article>

                <div className="mk-project-side">
                  {projects.slice(1, 3).map((proj) => (
                    <article key={proj.id} className="mk-mini-project">
                      <div className="mk-mini-thumb">
                        <img src={proj.image} alt={proj.title} loading="lazy" width="480" height="270" />
                      </div>
                      <span className="mk-tech-tag">{proj.tag}</span>
                      <h4>{proj.title}</h4>
                      <p>{proj.description}</p>
                      <div style={{ marginTop: "8px" }}>
                        <Link to={proj.to} className="mk-inline-link">
                          Inspect Project Details <FaArrowRight />
                        </Link>
                      </div>
                    </article>
                  ))}
                  {projects.length === 1 && (
                    <article className="mk-mini-project">
                      <span className="mk-tech-tag">DOCUMENTATION · BLUEPRINTS</span>
                      <h4>Project Files &amp; Component Store</h4>
                      <p>
                        Explore downloadable project blueprints alongside tested microcontrollers,
                        sensors, drone components, and 3D printer hardware in the Mekaro Store.
                      </p>
                      <div style={{ marginTop: "8px", display: "flex", gap: "16px", flexWrap: "wrap" }}>
                        <Link to="/store/project-files" className="mk-inline-link">
                          Project Blueprints <FaArrowRight />
                        </Link>
                        <Link to="/store" className="mk-inline-link">
                          Mekaro Store <FaArrowRight />
                        </Link>
                      </div>
                    </article>
                  )}
                </div>
              </div>
            ) : (
              <div className="mk-portfolio-grid mk-reveal">
                <article className="mk-featured-project">
                  <div className="mk-featured-img-wrap">
                    <img
                      src="/assets/neon_robotics_banner_v2.png"
                      alt="Mekaro robotics engineering bench with robotic arm, chassis modules, and CAD schematic display"
                      loading="lazy"
                      width="960"
                      height="540"
                    />
                  </div>
                  <div className="mk-featured-body">
                    <span className="mk-tech-tag">
                      {projectsLoaded ? "EMBEDDED HARDWARE · ROBOTICS BUILDS" : "LOADING PORTFOLIO"}
                    </span>
                    <h3>Applied Student Engineering &amp; Prototype Development</h3>
                    <p>
                      Mekaro projects guide students through component selection, schematic planning,
                      microcontroller programming, and physical assembly. Rather than displaying static
                      models, we encourage schools and student makers to inspect real hardware builds and
                      project blueprints directly.
                    </p>
                    <div className="mk-portfolio-actions">
                      <Link to="/store/projects" className="mk-btn mk-btn-primary">
                        Browse Engineering Projects <FaArrowRight />
                      </Link>
                      <Link to="/store/project-files" className="mk-btn mk-btn-outline">
                        Project Blueprints &amp; Files
                      </Link>
                    </div>
                  </div>
                </article>

                <div className="mk-project-side">
                  <article className="mk-mini-project">
                    <div className="mk-mini-thumb">
                      <img
                        src="/assets/corporate/hardware-kit-ecosystem.jpg"
                        alt="Curated robotics controllers, sensors, actuators, and measuring equipment"
                        loading="lazy"
                        width="640"
                        height="360"
                      />
                    </div>
                    <span className="mk-tech-tag">HARDWARE SUPPLY · MEKARO STORE</span>
                    <h4>Curated Robotics &amp; Electronics Inventory</h4>
                    <p>
                      Development boards, sensor modules, actuators, drone frames, and 3D printer parts
                      sourced for classroom labs and independent builders.
                    </p>
                    <div style={{ marginTop: "8px" }}>
                      <Link to="/store" className="mk-inline-link">
                        Explore Hardware Store <FaArrowRight />
                      </Link>
                    </div>
                  </article>

                  <article className="mk-mini-project">
                    <span className="mk-tech-tag">WORKSHOPS &amp; PRACTICAL BUILDS</span>
                    <h4>Institutional Workshops &amp; Technical Training</h4>
                    <p>
                      Focused short-term hardware workshops introducing students to sensors,
                      microcontrollers, and practical troubleshooting.
                    </p>
                    <div style={{ marginTop: "8px" }}>
                      <Link to="/store/workshops" className="mk-inline-link">
                        View Workshops <FaArrowRight />
                      </Link>
                    </div>
                  </article>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ===================================================================
            07. WHY MEKARO & INSTITUTIONAL FAQ
        ==================================================================== */}
        <section id="why-mekaro" className="mk-section mk-band-stone">
          <div className="mk-container">
            <div className="mk-why-faq-grid">
              <div className="mk-why-col mk-reveal">
                <div className="mk-eyebrow">07 · Why Choose Mekaro</div>
                <h2 className="mk-h2">Built Around Technical Capability &amp; Institutional Trust</h2>
                <p className="mk-overview-copy">
                  Principals and STEM coordinators need a partner who handles educational clarity and
                  physical engineering hardware with equal care.
                </p>

                <div className="mk-why-items">
                  {WHY_MEKARO_ITEMS.map((item) => (
                    <div key={item.title} className="mk-why-item">
                      <strong>{item.title}</strong>
                      <p>{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div id="faq" className="mk-faq-col mk-reveal">
                <h3>Institutional Frequently Asked Questions</h3>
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
            08. INSTITUTIONAL CONTACT & ENQUIRY
        ==================================================================== */}
        <section id="contact" className="mk-section mk-band-white">
          <div className="mk-container">
            <div className="mk-contact-grid">
              <div className="mk-contact-info mk-reveal">
                <div className="mk-eyebrow">08 · Consultation &amp; Proposals</div>
                <h2 className="mk-h2">Let&apos;s Plan Your School&apos;s Next STEM Initiative.</h2>
                <p className="mk-overview-copy">
                  Whether your institution is planning a dedicated robotics laboratory, introducing
                  structured STEM programs, or scheduling student workshops, share your details below to
                  request a consultation and proposal.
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
                      className={`mk-status-banner ${
                        submitState.type === "success" ? "is-success" : "is-error"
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
      </main>

      <Footer />
    </div>
  );
}
