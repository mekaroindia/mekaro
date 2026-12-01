import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

jest.mock(
  "react-router/dom",
  () => jest.requireActual("../node_modules/react-router/dist/development/dom-export.js"),
  { virtual: true }
);
jest.mock(
  "react-router",
  () => jest.requireActual("../node_modules/react-router/dist/development/index.js"),
  { virtual: true }
);
jest.mock(
  "react-router-dom",
  () => jest.requireActual("../node_modules/react-router-dom/dist/index.js"),
  { virtual: true }
);
jest.mock("react-markdown", () => ({ children }) => <>{children}</>, { virtual: true });
jest.mock("remark-gfm", () => () => null, { virtual: true });

import API from "./api/axios";
import { CartProvider } from "./context/CartContext";
import App from "./App";

jest.mock("./api/axios", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.mock("@react-oauth/google", () => ({
  GoogleOAuthProvider: ({ children }) => <>{children}</>,
  useGoogleLogin: () => jest.fn(),
}));

function renderAt(path) {
  window.history.pushState({}, "", path);
  return render(
    <CartProvider>
      <App />
    </CartProvider>
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  localStorage.clear();
  sessionStorage.clear();
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
  window.matchMedia = jest.fn().mockImplementation((query) => ({
    matches: query === "(prefers-reduced-motion: reduce)",
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  }));

  API.get.mockImplementation((url) => {
    if (url.startsWith("/api/categories/")) {
      return Promise.resolve({
        data: [{ id: 1, name: "Development Boards", slug: "development-boards", image: null }],
      });
    }
    if (url.startsWith("/api/videos/")) {
      return Promise.resolve({ data: [] });
    }
    if (url.startsWith("/api/projects/showcase/")) {
      return Promise.resolve({ data: [] });
    }
    if (url.startsWith("/api/products/1/")) {
      return Promise.resolve({
        data: {
          id: 1,
          title: "Arduino Uno R3",
          description: "Microcontroller board",
          price: 499,
          stock: 10,
          category: { id: 1, name: "Development Boards" },
          product_images: [],
          images: [],
        },
      });
    }
    if (url.startsWith("/api/products/")) {
      return Promise.resolve({
        data: {
          count: 1,
          results: [
            {
              id: 1,
              title: "Arduino Uno R3",
              description: "Microcontroller board",
              price: 499,
              stock: 10,
              category: { id: 1, name: "Development Boards" },
              product_images: [],
              images: [],
            },
          ],
        },
      });
    }
    if (url.startsWith("/api/user/")) {
      return Promise.resolve({
        data: {
          username: "student1",
          is_staff: false,
          profile: {
            full_name: "Asha",
            address_line1: "10 Anna Nagar",
            city: "Chennai",
            state: "Tamil Nadu",
            pincode: "600053",
            phone: "9876543210",
          },
        },
      });
    }
    return Promise.resolve({ data: [] });
  });

  API.post.mockImplementation((url) => {
    if (url === "/api/login/") {
      return Promise.resolve({ data: { access: "demo-jwt" } });
    }
    return Promise.resolve({ data: { success: true, order_id: 101 } });
  });
});

test("renders editorial corporate homepage at /, handles interactions, and submits enquiry & newsletter", async () => {
  const view = renderAt("/");

  expect(
    screen.getByRole("heading", {
      level: 1,
      name: /Bringing Robotics and STEM Learning Into Every Classroom\./i,
    })
  ).toBeInTheDocument();

  expect(
    screen.getByText(/Connecting Classroom Learning With Real Engineering Practice/i)
  ).toBeInTheDocument();
  expect(document.querySelectorAll("#about img")).toHaveLength(0);
  expect(
    screen.getByText(/Turnkey Robotics & STEM Laboratories Built for Active Classrooms/i)
  ).toBeInTheDocument();
  expect(screen.getByText(/How a School Works With Mekaro/i)).toBeInTheDocument();
  expect(screen.getByText(/Institutional Frequently Asked Questions/i)).toBeInTheDocument();

  const logos = screen.getAllByAltText(/Mekaro India/i);
  expect(logos.length).toBeGreaterThanOrEqual(2);
  logos.forEach((img) => expect(img).toHaveAttribute("src", "/mekaro_logo.png"));
  screen
    .getAllByRole("link", { name: /Mekaro India Home/i })
    .forEach((link) => expect(link).toHaveAttribute("href", "/"));

  expect(screen.getAllByRole("link", { name: /Explore Store/i })[0]).toHaveAttribute(
    "href",
    "/store"
  );

  // Switch solution in ledger
  fireEvent.click(screen.getByRole("tab", { name: /03\s*Robotics Laboratory Setup/i }));
  expect(
    screen.getByRole("heading", { name: /03\. Robotics Laboratory Setup/i })
  ).toBeInTheDocument();

  // Switch education track tab
  fireEvent.click(screen.getByRole("tab", { name: /Programming & Automation/i }));
  expect(
    screen.getByText(/Embedded Logic & Automation Concepts/i)
  ).toBeInTheDocument();

  // Open & close mobile drawer with Escape
  fireEvent.click(screen.getByRole("button", { name: /Open menu/i }));
  expect(screen.getByLabelText(/Mobile Navigation/i)).toHaveAttribute("aria-hidden", "false");
  fireEvent.keyDown(window, { key: "Escape" });
  expect(screen.getByLabelText(/Mobile Navigation/i)).toHaveAttribute("aria-hidden", "true");

  // Toggle FAQ item
  const faqBtn = screen.getByRole("button", {
    name: /Can Mekaro plan and set up a complete robotics laboratory\?/i,
  });
  fireEvent.click(faqBtn);
  expect(faqBtn).toHaveAttribute("aria-expanded", "true");

  // Submit institutional enquiry
  fireEvent.change(screen.getByLabelText(/Full Name \*/i), {
    target: { value: "Principal Rao" },
  });
  fireEvent.change(screen.getByLabelText(/Designation/i), {
    target: { value: "Principal" },
  });
  fireEvent.change(screen.getByLabelText(/School \/ Institution \*/i), {
    target: { value: "Greenfield Public School" },
  });
  fireEvent.change(screen.getByLabelText(/Email Address \*/i), {
    target: { value: "rao@school.edu" },
  });
  fireEvent.change(screen.getByLabelText(/Phone Number \*/i), {
    target: { value: "9876543210" },
  });
  fireEvent.change(screen.getByLabelText(/Requirements \/ Message \*/i), {
    target: { value: "Need a turnkey 30-seat robotics and STEM laboratory setup." },
  });
  fireEvent.click(screen.getByRole("button", { name: /Submit Institutional Enquiry/i }));

  await waitFor(() => {
    expect(API.post).toHaveBeenCalledWith(
      "/api/enquiries/",
      expect.objectContaining({
        name: "Principal Rao",
        email: "rao@school.edu",
        organization: expect.stringContaining("Greenfield Public School"),
      })
    );
  });

  // Submit footer newsletter
  fireEvent.change(screen.getByLabelText(/Email for updates/i), {
    target: { value: "coordinator@school.edu" },
  });
  fireEvent.click(screen.getByRole("button", { name: /^Subscribe$/i }));

  await waitFor(() => {
    expect(API.post).toHaveBeenCalledWith("/api/subscribe/", {
      email: "coordinator@school.edu",
    });
  });

  view.unmount();
});

test("renders live showcase projects when available", async () => {
  API.get.mockImplementation((url) => {
    if (url.startsWith("/api/projects/showcase/")) {
      return Promise.resolve({
        data: [
          {
            id: 7,
            title: "Autonomous Line Follower Platform",
            description: "IR sensor array rover for closed-loop classroom control.",
            category: "Robotics & Control",
            image: "/assets/neon_robotics_banner_v2.png",
          },
        ],
      });
    }
    return Promise.resolve({ data: [] });
  });

  const view = renderAt("/");
  expect(
    await screen.findByText(/Autonomous Line Follower Platform/i)
  ).toBeInTheDocument();
  view.unmount();
});

test("renders migrated store at /store and supports product listing and cart", async () => {
  const view = renderAt("/store");

  await waitFor(() => {
    expect(screen.getByText("Arduino Uno R3")).toBeInTheDocument();
  });

  const storeLogos = screen.getAllByAltText(/Mekaro India/i);
  expect(storeLogos.length).toBeGreaterThanOrEqual(2);
  storeLogos.forEach((img) => expect(img).toHaveAttribute("src", "/mekaro_logo.png"));
  screen
    .getAllByRole("link", { name: /Mekaro Store Home/i })
    .forEach((link) => expect(link).toHaveAttribute("href", "/store"));

  expect(screen.getAllByText("Development Boards").length).toBeGreaterThanOrEqual(1);
  fireEvent.click(screen.getByRole("button", { name: /Add/i }));
  expect(JSON.parse(localStorage.getItem("cart"))).toHaveLength(1);
  view.unmount();

  const cartView = renderAt("/store/cart");
  expect(screen.getByText("Your Cart")).toBeInTheDocument();
  expect(screen.getByText("Arduino Uno R3")).toBeInTheDocument();
  cartView.unmount();
});

test("supports nested /store/product/1, /store/login, and protected /store/checkout COD flow", async () => {
  const prodView = renderAt("/store/product/1");
  await waitFor(() => {
    expect(screen.getByText("Arduino Uno R3")).toBeInTheDocument();
  });
  const prodLogos = screen.getAllByAltText(/Mekaro India/i);
  expect(prodLogos.length).toBeGreaterThanOrEqual(1);
  prodView.unmount();

  const unauthView = renderAt("/store/checkout");
  expect(await screen.findByRole("heading", { name: /^Login$/i })).toBeInTheDocument();
  expect(window.location.pathname).toBe("/store/login");

  fireEvent.change(screen.getByPlaceholderText("Username"), { target: { value: "student1" } });
  fireEvent.change(screen.getByPlaceholderText("Password"), { target: { value: "Pass@1234" } });
  fireEvent.click(screen.getByRole("button", { name: /^Login$/i }));
  await waitFor(() => {
    expect(API.post).toHaveBeenCalledWith("/api/login/", {
      username: "student1",
      password: "Pass@1234",
    });
  });
  unauthView.unmount();

  localStorage.setItem("token", "demo-jwt");
  localStorage.setItem(
    "cart",
    JSON.stringify([{ id: 1, title: "Arduino Uno R3", price: 499, qty: 1, stock: 10 }])
  );
  const checkoutView = renderAt("/store/checkout");

  expect(await screen.findByText(/Pay on Delivery/i)).toBeInTheDocument();
  const shippingInputs = checkoutView.container.querySelectorAll(".shipping-box input.form-input");
  const values = ["Asha", "10 Anna Nagar", "Chennai", "Tamil Nadu", "600053", "9876543210"];
  shippingInputs.forEach((input, idx) => {
    fireEvent.change(input, { target: { value: values[idx] } });
  });

  fireEvent.click(screen.getByRole("button", { name: /Place Order/i }));

  await waitFor(() => {
    expect(API.post).toHaveBeenCalledWith(
      "/api/orders/create/",
      expect.objectContaining({
        payment_method: "COD",
      })
    );
  });
  checkoutView.unmount();
});
