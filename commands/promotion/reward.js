const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("reward")
        .setDescription("Create an invite reward")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addIntegerOption(option =>
            option
                .setName("invites")
                .setDescription("Required invites")
                .setRequired(true)
        )
        .addRoleOption(option =>
            option
                .setName("role")
                .setDescription("Reward role")
                .setRequired(true)
        ),

    async execute(interaction) {

        const invites = interaction.options.getInteger("invites");
        const role = interaction.options.getRole("role");

        db.prepare(`
            INSERT INTO reward_roles (
                guild_id,
                invites_required,
                role_id
            )
            VALUES (?, ?, ?)
            ON CONFLICT(guild_id, invites_required)
            DO UPDATE SET role_id = excluded.role_id
        `).run(
            interaction.guild.id,
            invites,
            role.id
        );

        await interaction.reply(
            `✅ Members with **${invites}** invites will receive ${role}.`
        );

    }
};