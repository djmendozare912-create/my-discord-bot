const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("levelrewardremove")
        .setDescription("Remove a level reward")
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addIntegerOption(option =>
            option
                .setName("level")
                .setDescription("Level")
                .setRequired(true)
        ),

    async execute(interaction) {

        const level = interaction.options.getInteger("level");

        const result = db.prepare(`
            DELETE FROM level_rewards
            WHERE guild_id = ?
            AND level = ?
        `).run(
            interaction.guild.id,
            level
        );

        if (result.changes === 0) {
            return interaction.reply({
                content: "❌ No reward exists for that level.",
                ephemeral: true
            });
        }

        await interaction.reply({
            content: `✅ Removed the reward for **Level ${level}**.`
        });

    }
};