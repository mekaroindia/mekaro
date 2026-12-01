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

  API.get.mockImplementation((url) => {
    if (url.startsWith("/api/categories/")) {
      return Promise.resolve({ data: [{ id: 1, name: "Development Boards", slug: "development-boards", image: null }] });
    }
    if (url.startsWith("/api/videos/")) {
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

test("renders Mekaro corporate homepage at / with all sections and working enquiry form", async () => {
  const view = renderAt("/");

  expect(
    screen.getByRole("heading", { level: 1, name: /Practical Robotics & STEM Ecosystems/i })
  ).toBeInTheDocument();
  expect(screen.getByText(/Bridging Technical Ideas and Hands-On Execution/i)).toBeInTheDocument();
  expect(screen.getByText(/Robotics & STEM Learning Tracks/i)).toBeInTheDocument();
  expect(screen.getByText(/School Partnerships Built for Real Classrooms/i)).toBeInTheDocument();
  expect(screen.getByText(/Robotics & STEM Laboratory Setup Services/i)).toBeInTheDocument();
  expect(screen.getByText(/Hands-On Projects & Measurable Learning Outcomes/i)).toBeInTheDocument();
  expect(screen.getByText(/Designed Around Reliability, Clarity & Real Building/i)).toBeInTheDocument();
  expect(screen.getByText(/Institutional & Program Enquiry/i)).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /Mekaro Store/i })).toHaveAttribute("href", "/store");

  fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: "Principal Rao" } });
  fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: "rao@school.edu" } });
  fireEvent.change(screen.getByLabelText(/Phone Number/i), { target: { value: "9876543210" } });
  fireEvent.change(screen.getByLabelText(/Requirements \/ Message/i), {
    target: { value: "Need a 30-seat robotics lab setup." },
  });
  fireEvent.click(screen.getByRole("button", { name: /Submit Enquiry/i }));

  await waitFor(() => {
    expect(API.post).toHaveBeenCalledWith(
      "/api/enquiries/",
      expect.objectContaining({
        name: "Principal Rao",
        email: "rao@school.edu",
      })
    );
  });
  view.unmount();
});

test("renders migrated store at /store and supports product listing and cart", async () => {
  const view = renderAt("/store");

  await waitFor(() => {
    expect(screen.getByText("Arduino Uno R3")).toBeInTheDocument();
  });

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
  prodView.unmount();

  // Unauthenticated checkout redirects to /store/login
  const unauthView = renderAt("/store/checkout");
  expect(await screen.findByRole("heading", { name: /^Login$/i })).toBeInTheDocument();
  expect(window.location.pathname).toBe("/store/login");

  // Perform login on /store/login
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

  // Authenticated COD checkout on /store/checkout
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
