const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("autorole")
        .setDescription("Set the auto role for new members")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addRoleOption(option =>
            option
                .setName("role")
                .setDescription("Role to give")
                .setRequired(true)
        ),

    async execute(interaction) {

        const role = interaction.options.getRole("role");

        db.prepare(`
            INSERT INTO guild_settings (guild_id, autorole_id)
            VALUES (?, ?)
            ON CONFLICT(guild_id)
            DO UPDATE SET autorole_id = excluded.autorole_id
        `).run(
            interaction.guild.id,
            role.id
        );

        await interaction.reply({
            content: `✅ Auto role set to ${role}.`
        });

    }
};