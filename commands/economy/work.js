const { SlashCommandBuilder } = require("discord.js");
const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("work")
        .setDescription("Work to earn some money"),

    async execute(interaction) {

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

        const cooldown = 60 * 60 * 1000; // 1 hour
        const now = Date.now();

        if (now - user.lastWork < cooldown) {

            const minutes = Math.ceil(
                (cooldown - (now - user.lastWork)) / 60000
            );

            return interaction.reply({
                content: `⏳ You are tired! Try working again in **${minutes} minute(s)**.`,
                ephemeral: true
            });
        }

        const jobs = [
            "Programmer",
            "Cashier",
            "Farmer",
            "Mechanic",
            "Police Officer",
            "Chef",
            "Builder",
            "Delivery Driver"
        ];

        const job = jobs[Math.floor(Math.random() * jobs.length)];
        const amount = Math.floor(Math.random() * 451) + 50;

        db.prepare(`
            UPDATE economy
            SET wallet = wallet + ?,
                lastWork = ?
            WHERE guild_id = ?
            AND user_id = ?
        `).run(
            amount,
            now,
            interaction.guild.id,
            interaction.user.id
        );

        await interaction.reply(
            `💼 You worked as a **${job}** and earned **$${amount}**!`
        );
    }
};