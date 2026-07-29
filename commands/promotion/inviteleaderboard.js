const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("inviteleaderboard")
        .setDescription("View the top inviters"),

    async execute(interaction) {

        const users = db.prepare(`
            SELECT user_id, invites
            FROM invites
            WHERE guild_id = ?
            ORDER BY invites DESC
            LIMIT 10
        `).all(interaction.guild.id);

        if (users.length === 0) {
            return interaction.reply("No invite data found.");
        }

        let description = "";

        for (let i = 0; i < users.length; i++) {

            const user = await interaction.client.users
                .fetch(users[i].user_id)
                .catch(() => null);

            description += `**${i + 1}.** ${user ? user.username : "Unknown"} — **${users[i].invites}** invites\n`;
        }

        const embed = new EmbedBuilder()
            .setColor("Gold")
            .setTitle("🏆 Invite Leaderboard")
            .setDescription(description);

        await interaction.reply({
            embeds: [embed]
        });
    }
};