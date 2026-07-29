const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("invitereset")
        .setDescription("Reset a user's invites")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addUserOption(option =>
            option
                .setName("user")
                .setDescription("User")
                .setRequired(true)
        ),

    async execute(interaction) {

        const user = interaction.options.getUser("user");

        db.prepare(`
            INSERT INTO invites (
                guild_id,
                user_id,
                invites
            )
            VALUES (?, ?, 0)
            ON CONFLICT(guild_id, user_id)
            DO UPDATE SET invites = 0
        `).run(
            interaction.guild.id,
            user.id
        );

        await interaction.reply(
            `✅ Reset **${user.username}**'s invites.`
        );

    }
};