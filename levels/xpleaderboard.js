const {
    SlashCommandBuilder,
    EmbedBuilder
} = require("discord.js");

const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("xpleaderboard")
        .setDescription("View the server XP leaderboard"),

    async execute(interaction) {

        const users = db.prepare(`
            SELECT *
            FROM levels
            WHERE guild_id = ?
            ORDER BY level DESC, xp DESC
            LIMIT 10
        `).all(interaction.guild.id);

        if (users.length === 0) {
            return interaction.reply({
                content: "❌ Nobody has earned any XP yet."
            });
        }

        let description = "";

        for (let i = 0; i < users.length; i++) {

            const user = await interaction.client.users
                .fetch(users[i].user_id)
                .catch(() => null);

            description += `**${i + 1}.** ${user ? user.username : "Unknown User"} — Level **${users[i].level}** (${users[i].xp} XP)\n`;
        }

        const embed = new EmbedBuilder()
            .setColor("Gold")
            .setTitle("🏆 XP Leaderboard")
            .setDescription(description);

        await interaction.reply({
            embeds: [embed]
        });

    }
};