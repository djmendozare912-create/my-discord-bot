const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("goodbyemessage")
        .setDescription("Set the goodbye message")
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
            INSERT INTO guild_settings (guild_id, goodbye_message)
            VALUES (?, ?)
            ON CONFLICT(guild_id)
            DO UPDATE SET goodbye_message = excluded.goodbye_message
        `).run(
            interaction.guild.id,
            message
        );

        await interaction.reply({
            content: "✅ Goodbye message updated."
        });

    }
};