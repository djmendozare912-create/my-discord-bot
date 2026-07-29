const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("help")
        .setDescription("Shows all bot commands"),

    async execute(interaction) {

        const embed = new EmbedBuilder()
            .setColor("Blue")
            .setTitle("📋 CLOVX CLEAR Commands")
            .setDescription(`
## 🛠️ Utility
• /ping
• /hello
• /help

## 🛡️ Moderation
• /ban
• /kick
• /clear
• /timeout

## 🎟️ Tickets
• /ticketsetup

More commands coming soon...
            `)
            .setFooter({
                text: "CLOVX CLEAR"
            });

        await interaction.reply({
            embeds: [embed]
        });
    }
};