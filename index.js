require("dotenv").config();

require("./database/schema");

const {
    Client,
    Collection,
    GatewayIntentBits,
    Partials
} = require("discord.js");

const commandHandler = require("./handlers/commandHandler");
const eventHandler = require("./handlers/eventHandler");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.GuildInvites,
        GatewayIntentBits.MessageContent
    ],

    partials: [
        Partials.Channel,
        Partials.Message,
        Partials.Reaction,
        Partials.User,
        Partials.GuildMember
    ]
});

// Collections
client.commands = new Collection();

// Load Commands
commandHandler(client);

// Load Events
eventHandler(client);

// Prevent bot from crashing
process.on("unhandledRejection", (reason) => {
    console.error("Unhandled Rejection:");
    console.error(reason);
});

process.on("uncaughtException", (error) => {
    console.error("Uncaught Exception:");
    console.error(error);
});

process.on("uncaughtExceptionMonitor", (error) => {
    console.error("Exception Monitor:");
    console.error(error);
});

// Login
client.login(process.env.TOKEN);