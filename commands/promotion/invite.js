const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("invite")
        .setDescription("View a user's invite count")
        .addUserOption(option =>
            option
                .setName("user")
                .setDescription("User")
                .setRequired(false)
        ),

    async execute(interaction) {

        const user = interaction.options.getUser("user") || interaction.user;

        const data = db.prepare(`
            SELECT invites
            FROM invites
            WHERE guild_id = ?
            AND user_id = ?
        `).get(
            interaction.guild.id,
            user.id
        );

        const count = data ? data.invites : 0;

        const embed = new EmbedBuilder()
            .setColor("Green")
            .setTitle("📨 Invite Count")
            .setDescription(
                `**${user.username}** has **${count}** invite(s).`
            );

        await interaction.reply({
            embeds: [embed]
        });
    }
};