
import api from "./api.js";

const generateIdempotencyKey = () => {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `appointment-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}`;
};

export const createAppointment = async (appointmentData) => {
  const idempotencyKey =
    appointmentData.idempotencyKey || generateIdempotencyKey();

  const response = await api.post(
    "/appointments",
    appointmentData,
    {
      headers: {
        "x-idempotency-key": idempotencyKey,
      },
    }
  );

  return response.data;
};

export const getAppointments = async (params = {}) => {
  const response = await api.get("/appointments", { params });
  return response.data.data;
};

export const cancelAppointment = async (id) => {
  const response = await api.patch(`/appointments/${id}/cancel`);
  return response.data;
};
