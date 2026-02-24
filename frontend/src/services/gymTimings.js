import config from "../config";

const BASE_URL = config.API_URL;

export const getGymTimings = async () => {
    try {
        const response = await fetch(`${BASE_URL}/gym-timings/`);
        if (!response.ok) throw new Error("Failed to fetch timings");
        return await response.json();
    } catch (error) {
        console.error("Error fetching gym timings:", error);
        return null;
    }
};

export const updateGymTiming = async (id, data, token) => {
    try {
        const response = await fetch(`${BASE_URL}/admin/gym-timings/${id}/`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error("Failed to update timing");
        return await response.json();
    } catch (error) {
        console.error("Error updating gym timing:", error);
        throw error;
    }
};
