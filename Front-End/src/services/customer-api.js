const BASE_URL = import.meta.env.VITE_API_URL || "https://food-waste-wx4u.onrender.com";

const getToken = () => localStorage.getItem("token");

async function readResponse(response) {
  const raw = await response.text();
  let payload = {};
  try {
    payload = raw ? JSON.parse(raw) : {};
  } catch {
    throw new Error("Server mengirim respons yang tidak valid.");
  }
  if (!response.ok) {
    throw new Error(payload.message || payload.error || `Request gagal (${response.status})`);
  }
  return Object.prototype.hasOwnProperty.call(payload, "data") ? payload.data : payload;
}

async function publicRequest(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  return readResponse(response);
}

async function customerRequest(path, options = {}) {
  const token = getToken();
  if (!token) throw new Error("Sesi login tidak ditemukan. Silakan login kembali.");
  const isFormData = options.body instanceof FormData;
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });
  if (response.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    throw new Error("Sesi login berakhir. Silakan login kembali.");
  }
  return readResponse(response);
}

export const customerAPI = {
  getPackages: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") query.set(key, String(value));
    });
    const suffix = query.toString();
    return publicRequest(`/surplus-food${suffix ? `?${suffix}` : ""}`);
  },

  getPackageDetail: (id, coordinates = {}) => {
    const query = new URLSearchParams();
    if (coordinates.lat !== undefined && coordinates.lon !== undefined) {
      query.set("lat", String(coordinates.lat));
      query.set("lon", String(coordinates.lon));
    }
    const suffix = query.toString();
    return publicRequest(`/surplus-food/${encodeURIComponent(id)}${suffix ? `?${suffix}` : ""}`);
  },

  getProfile: () => customerRequest("/customer/me"),
  updateProfile: (fields) => {
    const body = new FormData();
    Object.entries(fields).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") body.append(key, value);
    });
    return customerRequest("/customer/me", { method: "PUT", body });
  },

  getImpact: () => customerRequest("/customer/impact"),
  getOrderHistory: (status = "all") => {
    const query = new URLSearchParams({ status });
    return customerRequest(`/customer/order/history?${query.toString()}`);
  },
  createOrder: (businessLocationId, items) =>
    customerRequest("/customer/order/", {
      method: "POST",
      body: JSON.stringify({ business_location_id: businessLocationId, items }),
    }),
  getOrderDetail: (orderId) =>
    customerRequest(`/customer/order/${encodeURIComponent(orderId)}`),
  createPayment: (orderId) =>
    customerRequest(`/customer/order/${encodeURIComponent(orderId)}/payment`, { method: "POST" }),
  cancelOrder: (orderId) =>
    customerRequest(`/customer/order/${encodeURIComponent(orderId)}/cancel`, { method: "POST" }),
  getPayment: (orderId) =>
    customerRequest(`/customer/order/${encodeURIComponent(orderId)}/payment`),
  createReview: (orderId, itemId, payload) =>
    customerRequest(`/customer/order/${encodeURIComponent(orderId)}/items/${encodeURIComponent(itemId)}/review`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
