const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("leavelogs")
        .setDescription("Set the leave log channel")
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
            INSERT INTO guild_settings (guild_id, leave_logs_channel)
            VALUES (?, ?)
            ON CONFLICT(guild_id)
            DO UPDATE SET leave_logs_channel = excluded.leave_logs_channel
        `).run(
            interaction.guild.id,
            channel.id
        );

        await interaction.reply({
            content: `✅ Leave logs will be sent to ${channel}.`
        });

    }
};