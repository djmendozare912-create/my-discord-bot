const {
    SlashCommandBuilder,
    EmbedBuilder
} = require("discord.js");

const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("partnerships")
        .setDescription("View the partnership settings"),

    async execute(interaction) {

        const settings = db.prepare(`
            SELECT channel_id
            FROM partnership_settings
            WHERE guild_id = ?
        `).get(interaction.guild.id);

        if (!settings) {
            return interaction.reply({
                content: "❌ No partnership channel has been configured.",
                ephemeral: true
            });
        }

        const embed = new EmbedBuilder()
            .setColor("Blue")
            .setTitle("🤝 Partnership Settings")
            .addFields({
                name: "Partnership Channel",
                value: `<#${settings.channel_id}>`
            });

        await interaction.reply({
            embeds: [embed]
        });

    }
};