const { SlashCommandBuilder } = require("discord.js");
const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("mine")
        .setDescription("Mine for valuable ores."),

    async execute(interaction) {

        const pickaxe = db.prepare(`
            SELECT amount
            FROM inventory
            WHERE guild_id = ?
            AND user_id = ?
            AND item = ?
        `).get(
            interaction.guild.id,
            interaction.user.id,
            "pickaxe"
        );

        if (!pickaxe) {
            return interaction.reply({
                content: "❌ You need a ⛏️ Pickaxe. Buy one with `/shop`.",
                ephemeral: true
            });
        }

        const chance = Math.random();

        if (chance <= 0.10) {

            db.prepare(`
                INSERT INTO inventory
                (guild_id,user_id,item,amount)
                VALUES (?,?,?,1)
                ON CONFLICT(guild_id,user_id,item)
                DO UPDATE SET amount = amount + 1
            `).run(
                interaction.guild.id,
                interaction.user.id,
                "diamond"
            );

            return interaction.reply(
                "💎 You found a **Diamond!**"
            );
        }

        const money = Math.floor(Math.random() * 501) + 100;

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
            `⛏️ You sold your ores for **$${money.toLocaleString()}**!`
        );
    }
};