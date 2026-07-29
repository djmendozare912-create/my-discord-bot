const { SlashCommandBuilder } = require("discord.js");
const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("withdraw")
        .setDescription("Withdraw money from your bank")
        .addIntegerOption(option =>
            option
                .setName("amount")
                .setDescription("Amount to withdraw")
                .setRequired(true)
        ),

    async execute(interaction) {

        const amount = interaction.options.getInteger("amount");

        if (amount <= 0) {
            return interaction.reply({
                content: "❌ Enter a valid amount.",
                ephemeral: true
            });
        }

        let user = db.prepare(`
            SELECT *
            FROM economy
            WHERE guild_id = ?
            AND user_id = ?
        `).get(
            interaction.guild.id,
            interaction.user.id
        );

        if (!user) {

            db.prepare(`
                INSERT INTO economy (
                    guild_id,
                    user_id
                )
                VALUES (?, ?)
            `).run(
                interaction.guild.id,
                interaction.user.id
            );

            user = db.prepare(`
                SELECT *
                FROM economy
                WHERE guild_id = ?
                AND user_id = ?
            `).get(
                interaction.guild.id,
                interaction.user.id
            );
        }

        if (user.bank < amount) {
            return interaction.reply({
                content: "❌ You don't have that much money in the bank.",
                ephemeral: true
            });
        }

        db.prepare(`
            UPDATE economy
            SET
                bank = bank - ?,
                wallet = wallet + ?
            WHERE guild_id = ?
            AND user_id = ?
        `).run(
            amount,
            amount,
            interaction.guild.id,
            interaction.user.id
        );

        await interaction.reply(
            `💵 Withdrew **$${amount.toLocaleString()}** from your bank.`
        );
    }
};