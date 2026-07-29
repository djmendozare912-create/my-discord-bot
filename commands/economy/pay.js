const { SlashCommandBuilder } = require("discord.js");
const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("pay")
        .setDescription("Pay another user")
        .addUserOption(option =>
            option
                .setName("user")
                .setDescription("User to pay")
                .setRequired(true)
        )
        .addIntegerOption(option =>
            option
                .setName("amount")
                .setDescription("Amount to pay")
                .setRequired(true)
        ),

    async execute(interaction) {

        const target = interaction.options.getUser("user");
        const amount = interaction.options.getInteger("amount");

        if (target.id === interaction.user.id) {
            return interaction.reply({
                content: "❌ You can't pay yourself.",
                ephemeral: true
            });
        }

        if (amount <= 0) {
            return interaction.reply({
                content: "❌ Enter a valid amount.",
                ephemeral: true
            });
        }

        let sender = db.prepare(`
            SELECT *
            FROM economy
            WHERE guild_id = ?
            AND user_id = ?
        `).get(
            interaction.guild.id,
            interaction.user.id
        );

        if (!sender) {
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

            sender = {
                wallet: 0,
                bank: 0,
                lastDaily: 0,
                lastWork: 0
            };
        }

        let receiver = db.prepare(`
            SELECT *
            FROM economy
            WHERE guild_id = ?
            AND user_id = ?
        `).get(
            interaction.guild.id,
            target.id
        );

        if (!receiver) {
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
                target.id
            );

            receiver = {
                wallet: 0,
                bank: 0,
                lastDaily: 0,
                lastWork: 0
            };
        }

        if (sender.wallet < amount) {
            return interaction.reply({
                content: "❌ You don't have enough money in your wallet.",
                ephemeral: true
            });
        }

        db.prepare(`
            UPDATE economy
            SET wallet = wallet - ?
            WHERE guild_id = ?
            AND user_id = ?
        `).run(
            amount,
            interaction.guild.id,
            interaction.user.id
        );

        db.prepare(`
            UPDATE economy
            SET wallet = wallet + ?
            WHERE guild_id = ?
            AND user_id = ?
        `).run(
            amount,
            interaction.guild.id,
            target.id
        );

        await interaction.reply(
            `💸 You paid **$${amount.toLocaleString()}** to **${target.username}**!`
        );

    }
};