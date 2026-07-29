const { SlashCommandBuilder } = require("discord.js");
const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("fish")
        .setDescription("Go fishing."),

    async execute(interaction) {

        const rod = db.prepare(`
            SELECT amount
            FROM inventory
            WHERE guild_id = ?
            AND user_id = ?
            AND item = ?
        `).get(
            interaction.guild.id,
            interaction.user.id,
            "fishingrod"
        );

        if (!rod) {
            return interaction.reply({
                content: "❌ You need a 🎣 Fishing Rod. Buy one with `/shop`.",
                ephemeral: true
            });
        }

        const money = Math.floor(Math.random() * 251) + 50;

        db.prepare(`
            UPDATE economy
            SET wallet = wallet + ?
            WHERE guild_id = ?
            AND user_id = ?
        `).run(
            money,
            interaction.guild.id,
            interaction.user.id
        );

        await interaction.reply(
            `🎣 You caught some fish and sold them for **$${money.toLocaleString()}**!`
        );
    }
};