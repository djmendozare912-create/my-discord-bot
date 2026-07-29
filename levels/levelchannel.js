const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("levelchannel")
        .setDescription("Set the level-up announcement channel")
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addChannelOption(option =>
            option
                .setName("channel")
                .setDescription("Channel")
                .setRequired(true)
        ),

    async execute(interaction) {

        const channel = interaction.options.getChannel("channel");

        db.prepare(`
            INSERT INTO guild_settings (
                guild_id,
                level_channel
            )
            VALUES (?, ?)
            ON CONFLICT(guild_id)
            DO UPDATE SET
                level_channel = excluded.level_channel
        `).run(
            interaction.guild.id,
            channel.id
        );

        await interaction.reply({
            content: `✅ Level-up messages will now be sent in ${channel}.`
        });

    }
};