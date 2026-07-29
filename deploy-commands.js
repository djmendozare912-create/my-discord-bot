require("dotenv").config();

const { REST, Routes } = require("discord.js");
const fs = require("fs");
const path = require("path");

const commands = [];

const commandsPath = path.join(__dirname, "commands");

const commandFolders = fs
    .readdirSync(commandsPath)
    .filter(folder =>
        fs.statSync(path.join(commandsPath, folder)).isDirectory()
    );

for (const folder of commandFolders) {
    const folderPath = path.join(commandsPath, folder);

    const commandFiles = fs
        .readdirSync(folderPath)
        .filter(file => file.endsWith(".js"));

    for (const file of commandFiles) {
        const command = require(path.join(folderPath, file));

        if (command.data && command.execute) {
            commands.push(command.data.toJSON());
            console.log(`✅ Loaded /${command.data.name}`);
        }
    }
}

// Uses TOKEN from your .env file
const rest = new REST({ version: "10" }).setToken(process.env.TOKEN);

(async () => {
    try {
        console.log(`🌍 Registering ${commands.length} global commands...`);

        await rest.put(
            Routes.applicationCommands(process.env.CLIENT_ID),
            { body: commands }
        );

        console.log("✅ Global commands registered successfully!");
    } catch (error) {
        console.error("❌ Error registering commands:");
        console.error(error);
    }
})();