
import api from "./api.js";

const generateIdempotencyKey = () => {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `contact-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}`;
};

export const sendContactMessage = async (contactData) => {
  const idempotencyKey =
    contactData.idempotencyKey || generateIdempotencyKey();

  const response = await api.post(
    "/contact",
    contactData,
    {
      headers: {
        "x-idempotency-key": idempotencyKey,
      },
    }
  );

  return response.data;
};

export const getContactPage = async () => {
  const response = await api.get("/contact/page");
  return response.data.data;
};

export const updateContactPage = async (pageData) => {
  const response = await api.put("/contact/page", pageData);
  return response.data.data;
};
