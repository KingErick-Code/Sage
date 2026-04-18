const getBaseUrl = () => {
    const { protocol, hostname } = window.location;

    return `${protocol}//${hostname}:2000`;
}

export const BASE_URL = getBaseUrl();

export const apiFetch = async (path, options = {}) => {
    const response = await fetch(`${BASE_URL}${path}`, {
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        },
        ...options
    });

    if (!response.ok)
        throw new Error("API request failed");

    return response.json();
}