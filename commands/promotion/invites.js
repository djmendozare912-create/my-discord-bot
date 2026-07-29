const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("invites")
        .setDescription("View everyone's invite counts"),

    async execute(interaction) {

        const users = db.prepare(`
            SELECT user_id, invites
            FROM invites
            WHERE guild_id = ?
            ORDER BY invites DESC
        `).all(interaction.guild.id);

        if (users.length === 0) {
            return interaction.reply({
                content: "No invite data found."
            });
        }

        let description = "";

        for (const entry of users) {

            const user = await interaction.client.users
                .fetch(entry.user_id)
                .catch(() => null);

            description += `**${user ? user.username : "Unknown"}** — ${entry.invites} invite(s)\n`;
        }

        const embed = new EmbedBuilder()
            .setColor("Blue")
            .setTitle("📈 Invite Statistics")
            .setDescription(description);

        await interaction.reply({
            embeds: [embed]
        });
    }
};