const { SlashCommandBuilder } = require("discord.js");
const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("rob")
        .setDescription("Attempt to rob another user")
        .addUserOption(option =>
            option
                .setName("user")
                .setDescription("User to rob")
                .setRequired(true)
        ),

    async execute(interaction) {

        const target = interaction.options.getUser("user");

        if (target.id === interaction.user.id) {
            return interaction.reply({
                content: "❌ You can't rob yourself.",
                ephemeral: true
            });
        }

        let robber = db.prepare(`
            SELECT *
            FROM economy
            WHERE guild_id = ?
            AND user_id = ?
        `).get(
            interaction.guild.id,
            interaction.user.id
        );

        if (!robber) {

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

            robber = {
                wallet: 0,
                bank: 0,
                lastDaily: 0,
                lastWork: 0
            };
        }

        let victim = db.prepare(`
            SELECT *
            FROM economy
            WHERE guild_id = ?
            AND user_id = ?
        `).get(
            interaction.guild.id,
            target.id
        );

        if (!victim) {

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

            victim = {
                wallet: 0,
                bank: 0,
                lastDaily: 0,
                lastWork: 0
            };
        }

        if (victim.wallet < 100) {
            return interaction.reply({
                content: "❌ That user doesn't have enough money to rob.",
                ephemeral: true
            });
        }

        const success = Math.random() < 0.5;

        if (success) {

            const stolen = Math.floor(
                Math.random() * Math.min(500, victim.wallet - 1)
            ) + 1;

            db.prepare(`
                UPDATE economy
                SET wallet = wallet - ?
                WHERE guild_id = ?
                AND user_id = ?
            `).run(
                stolen,
                interaction.guild.id,
                target.id
            );

            db.prepare(`
                UPDATE economy
                SET wallet = wallet + ?
                WHERE guild_id = ?
                AND user_id = ?
            `).run(
                stolen,
                interaction.guild.id,
                interaction.user.id
            );

            return interaction.reply(
                `🦹 You successfully robbed **${target.username}** and stole **$${stolen.toLocaleString()}**!`
            );

        } else {

            const fine = Math.min(250, robber.wallet);

            db.prepare(`
                UPDATE economy
                SET wallet = wallet - ?
                WHERE guild_id = ?
                AND user_id = ?
            `).run(
                fine,
                interaction.guild.id,
                interaction.user.id
            );

            return interaction.reply(
                `👮 You were caught trying to rob **${target.username}** and paid a **$${fine.toLocaleString()}** fine.`
            );

        }

    }
};