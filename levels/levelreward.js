const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("levelreward")
        .setDescription("Give a role when members reach a level")
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addIntegerOption(option =>
            option
                .setName("level")
                .setDescription("Required level")
                .setRequired(true)
        )
        .addRoleOption(option =>
            option
                .setName("role")
                .setDescription("Role to give")
                .setRequired(true)
        ),

    async execute(interaction) {

        const level = interaction.options.getInteger("level");
        const role = interaction.options.getRole("role");

        db.prepare(`
            INSERT INTO level_rewards (
                guild_id,
                level,
                role_id
            )
            VALUES (?, ?, ?)
            ON CONFLICT(guild_id, level)
            DO UPDATE SET role_id = excluded.role_id
        `).run(
            interaction.guild.id,
            level,
            role.id
        );

        await interaction.reply({
            content: `✅ Members will receive ${role} when they reach **Level ${level}**.`
        });

    }
};