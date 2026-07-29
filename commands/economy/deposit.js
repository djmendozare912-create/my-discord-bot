const { SlashCommandBuilder } = require("discord.js");
const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("deposit")
        .setDescription("Deposit money into your bank")
        .addIntegerOption(option =>
            option
                .setName("amount")
                .setDescription("Amount to deposit")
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
                    user_id,
                    wallet,
                    bank,
                    lastDaily,
                    lastWork
                )
                VALUES (?, ?, 0, 0, 0, 0)
            `).run(
                interaction.guild.id,
                interaction.user.id
            );

            user = {
                wallet: 0,
                bank: 0,
                lastDaily: 0,
                lastWork: 0
            };
        }

        if (user.wallet < amount) {
            return interaction.reply({
                content: "❌ You don't have that much money.",
                ephemeral: true
            });
        }

        db.prepare(`
            UPDATE economy
            SET
                wallet = wallet - ?,
                bank = bank + ?
            WHERE guild_id = ?
            AND user_id = ?
        `).run(
            amount,
            amount,
            interaction.guild.id,
            interaction.user.id
        );

        await interaction.reply(
            `🏦 Deposited **$${amount.toLocaleString()}** into your bank.`
        );

    }
};