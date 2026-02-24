import axios from "axios";
import config from "../config";

export const startStripePayment = async (programName, amount, bookingId = null, enrollmentId = null) => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("User not logged in");
  }

  // ⚠️ Stripe expects amount in smallest unit (paise)
  const amountInPaise = amount * 100;

  const response = await fetch(`${config.API_URL}/stripe/checkout/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      "Accept": "application/json",
    },
    body: JSON.stringify({
      program: programName,
      amount: amountInPaise,
      booking_id: bookingId,
      enrollment_id: enrollmentId,
    }),
  });

  const responseText = await response.text();
  console.log(`Stripe Response: Status=${response.status}`, response.headers);
  let data;
  try {
    data = JSON.parse(responseText);
  } catch (e) {
    console.error("Raw response (HTML?):", responseText);
    throw new Error(`Server returned HTML instead of JSON. This usually means a 404 or 500 error. Check the console for the full response.`);
  }

  if (!response.ok) {
    throw new Error(data.error || "Failed to initiate Stripe session");
  }

  if (data.url) {
    // ✅ Redirect to Stripe Checkout
    window.location.href = data.url;
  } else {
    throw new Error("No Stripe URL returned");
  }
};

export const startStripeTopup = async (amount) => {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("User not logged in");

  const response = await fetch(`${config.API_URL}/wallet/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      "Accept": "application/json",
    },
    body: JSON.stringify({ amount }),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Failed to initiate top-up");
  if (data.url) window.location.href = data.url;
  else throw new Error("No Stripe URL returned");
};
