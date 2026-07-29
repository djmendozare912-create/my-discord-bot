const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("leaderboard")
        .setDescription("View the richest users"),

    async execute(interaction) {

        const users = db.prepare(`
            SELECT
                user_id,
                wallet,
                bank,
                (wallet + bank) AS total
            FROM economy
            WHERE guild_id = ?
            ORDER BY total DESC
            LIMIT 10
        `).all(interaction.guild.id);

        if (!users.length) {
            return interaction.reply({
                content: "Nobody has any money yet!"
            });
        }

        let description = "";

        for (let i = 0; i < users.length; i++) {

            const discordUser =
                await interaction.client.users
                    .fetch(users[i].user_id)
                    .catch(() => null);

            description +=
                `**${i + 1}.** ${
                    discordUser ? discordUser.username : "Unknown User"
                } - **$${users[i].total.toLocaleString()}**\n`;
        }

        const embed = new EmbedBuilder()
            .setColor("Gold")
            .setTitle("💰 Richest Players")
            .setDescription(description)
            .setFooter({
                text: "Economy Leaderboard"
            });

        await interaction.reply({
            embeds: [embed]
        });

    }
};