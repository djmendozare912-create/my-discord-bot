const { SlashCommandBuilder } = require("discord.js");
const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("chop")
        .setDescription("Chop down trees for money."),

    async execute(interaction) {

        const axe = db.prepare(`
            SELECT amount
            FROM inventory
            WHERE guild_id = ?
            AND user_id = ?
            AND item = ?
        `).get(
            interaction.guild.id,
            interaction.user.id,
            "axe"
        );

        if (!axe) {
            return interaction.reply({
                content: "❌ You need an 🪓 Axe. Buy one from /shop.",
                ephemeral: true
            });
        }

        const money = Math.floor(Math.random() * 401) + 100;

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
            `🪓 You chopped trees and earned **$${money.toLocaleString()}**!`
        );
    }
};