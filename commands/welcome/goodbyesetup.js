const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("goodbyesetup")
        .setDescription("Set the goodbye channel")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addChannelOption(option =>
            option
                .setName("channel")
                .setDescription("Goodbye channel")
                .setRequired(true)
        ),

    async execute(interaction) {

        const channel = interaction.options.getChannel("channel");

        db.prepare(`
            INSERT INTO guild_settings (guild_id, goodbye_channel)
            VALUES (?, ?)
            ON CONFLICT(guild_id)
            DO UPDATE SET goodbye_channel = excluded.goodbye_channel
        `).run(
            interaction.guild.id,
            channel.id
        );

        await interaction.reply({
            content: `✅ Goodbye channel set to ${channel}.`
        });

    }
};
