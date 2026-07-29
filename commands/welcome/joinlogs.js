const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("joinlogs")
        .setDescription("Set the join log channel")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addChannelOption(option =>
            option
                .setName("channel")
                .setDescription("Log channel")
                .setRequired(true)
        ),

    async execute(interaction) {

        const channel = interaction.options.getChannel("channel");

        db.prepare(`
            INSERT INTO guild_settings (guild_id, join_logs_channel)
            VALUES (?, ?)
            ON CONFLICT(guild_id)
            DO UPDATE SET join_logs_channel = excluded.join_logs_channel
        `).run(
            interaction.guild.id,
            channel.id
        );

        await interaction.reply({
            content: `✅ Join logs will be sent to ${channel}.`
        });

    }
};