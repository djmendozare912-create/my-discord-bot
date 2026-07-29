const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("welcomemessage")
        .setDescription("Set the welcome message")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addStringOption(option =>
            option
                .setName("message")
                .setDescription("Use {user} and {server}")
                .setRequired(true)
        ),

    async execute(interaction) {

        const message = interaction.options.getString("message");

        db.prepare(`
            INSERT INTO guild_settings (guild_id, welcome_message)
            VALUES (?, ?)
            ON CONFLICT(guild_id)
            DO UPDATE SET welcome_message = excluded.welcome_message
        `).run(
            interaction.guild.id,
            message
        );

        await interaction.reply({
            content: "✅ Welcome message updated."
        });

    }
};