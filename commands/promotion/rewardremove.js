const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("rewardremove")
        .setDescription("Remove an invite reward")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addIntegerOption(option =>
            option
                .setName("invites")
                .setDescription("Invite amount")
                .setRequired(true)
        ),

    async execute(interaction) {

        const invites = interaction.options.getInteger("invites");

        const result = db.prepare(`
            DELETE FROM reward_roles
            WHERE guild_id = ?
            AND invites_required = ?
        `).run(
            interaction.guild.id,
            invites
        );

        if (result.changes === 0) {
            return interaction.reply({
                content: "❌ No reward exists for that invite amount.",
                ephemeral: true
            });
        }

        await interaction.reply(
            `✅ Removed the reward for **${invites}** invites.`
        );

    }
};