const { getCardByName } = require('./scryfallClient');

/**
 * The main function to run the application.
 */
async function main() {
    // Copy the command-line arguments to a new array and remove the first two elements (node and script path).
    const searchArgs = process.argv.slice(2);

    // Process the next argument as command-line input for if the search is exact or fuzzy. For simplicity, we will assume the last argument is the card name to search for.
    const searchType = ((flag) => {
        switch (flag) {
            case '/e':
                return 'exact';
            case '/f':
                return 'fuzzy';
            default:
                return 'fuzzy';
        }
    })(searchArgs[0]);

    // Get the card name from the last of the command-line arguments
    const cardName = process.argv[2];

    if (!cardName) {
        console.log("Please provide a card name to search for.");
        console.log("Example: node index.js \"Black Lotus\"");
        return;
    }

    try {
        const cardData = await getCardByName(cardName);

        if (cardData) {
            console.log("\n--- Card Found! ---");
            console.log(`Name: ${cardData.name}`);
            console.log(`Mana Cost: ${cardData.mana_cost}`);
            console.log(`Type: ${cardData.type_line}`);
            console.log(`Oracle Text: ${cardData.oracle_text}`);
            console.log(`Set: ${cardData.set_name} (${cardData.set.toUpperCase()})`);
            console.log(`Price (USD): $${cardData.prices.usd || 'N/A'}`);
            console.log(`Scryfall Link: ${cardData.scryfall_uri}`);
        } else {
            console.log(`\nCould not find a card matching "${cardName}".`);
        }
    } catch (error) {
        console.error("\nAn unexpected error occurred during the process.");
        console.error(error);
    }
}

// Run the main function.
main();