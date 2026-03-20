const axios = require('axios');

// Per Scryfall API documentation, a 50-100ms delay between requests is recommended.
const RATE_LIMIT_DELAY_MS = 100;

// Create a pre-configured instance of axios for the Scryfall API.
// This helps encapsulate the base URL and required headers.
const scryfallApi = axios.create({
    baseURL: 'https://api.scryfall.com',
    headers: {
        // User-Agent must be set to a custom value for your application.
        'User-Agent': 'MyMTGDataFetcher/1.0.0',
        // Accept header is also required.
        'Accept': 'application/json'
    }
});

/**
 * Awaits a specified amount of time to respect API rate limits.
 * @param {number} ms - The number of milliseconds to wait.
 */
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Fetches a single card from the Scryfall API by its name.
 * Using the "fuzzy" search parameter to allow for partial or misspelled names.
 * Using "exact" search parameter for exact matches.
 * @param {string} cardName - The name of the card to search for.
 * @param {string} searchType - The type of search to perform ('exact' or 'fuzzy').
 * @param {Array} [additionalParams] - Optional array of additional query parameters to include in the API request.
 * @returns {Promise<object|null>} A promise that resolves to the card object data, or null if not found.
 */
async function getCardByName(cardName, searchType = 'fuzzy', additionalParams = []) {
    try {
        // Adhere to the "Good Citizenship" rate limit policy.
        // Debugging log timestamps before and after the delay can help verify that the delay is working as intended.
        console.debug(`Waiting for ${RATE_LIMIT_DELAY_MS}ms to respect rate limits...`);
        console.debug(`Timestamp before delay: ${new Date().toISOString()}`);
        await delay(RATE_LIMIT_DELAY_MS);
        console.debug(`Timestamp after delay: ${new Date().toISOString()}`);

        console.log(`Fetching data for: ${cardName}`);
        const apiParams = {
            params: {
                [searchType]: cardName,
                ...Object.fromEntries(additionalParams.map(param => [param.key, param.value]))
            }
        };
        const response = await scryfallApi.get('/cards/named', apiParams);
        return response.data;
    } catch (error) {
        if (error.response) {
            // The request was made and the server responded with a status code
            // that falls out of the range of 2xx (e.g., 404 Card Not Found)
            console.error(`Error fetching card data: ${error.response.status} - ${error.response.data.details}`);
            return null; // Return null for caller to handle "not found" cases
        } else if (error.request) {
            console.error('Error: No response received from Scryfall API.', error.request);
        } else {
            console.error('Error setting up request:', error.message);
        }
        throw error; // Re-throw for critical errors
    }
}

module.exports = { getCardByName };