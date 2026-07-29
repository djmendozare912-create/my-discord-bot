const {
    SlashCommandBuilder,
    EmbedBuilder
} = require("discord.js");

const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("rewardlist")
        .setDescription("View all invite rewards"),

    async execute(interaction) {

        const rewards = db.prepare(`
            SELECT invites_required, role_id
            FROM reward_roles
            WHERE guild_id = ?
            ORDER BY invites_required ASC
        `).all(interaction.guild.id);

        if (rewards.length === 0) {
            return interaction.reply({
                content: "❌ No invite rewards have been set up.",
                ephemeral: true
            });
        }

        const description = rewards
            .map(reward =>
                `**${reward.invites_required}** invites → <@&${reward.role_id}>`
            )
            .join("\n");

        const embed = new EmbedBuilder()
            .setColor("Blue")
            .setTitle("🎁 Invite Rewards")
            .setDescription(description);

        await interaction.reply({
            embeds: [embed]
        });

    }
};