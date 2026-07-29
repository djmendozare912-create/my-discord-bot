const { SlashCommandBuilder } = require("discord.js");
const db = require("../../database/database");
const items = require("../shop/items");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("sell")
        .setDescription("Sell an item from your inventory")
        .addStringOption(option =>
            option
                .setName("item")
                .setDescription("Item to sell")
                .setRequired(true)
        )
        .addIntegerOption(option =>
            option
                .setName("amount")
                .setDescription("How many to sell")
                .setMinValue(1)
        ),

    async execute(interaction) {

        const itemName = interaction.options
            .getString("item")
            .toLowerCase()
            .replace(/ /g, "");

        const amount = interaction.options.getInteger("amount") ?? 1;

        const item = items[itemName];

        if (!item) {
            return interaction.reply({
                content: "❌ That item doesn't exist.",
                ephemeral: true
            });
        }

        const inventory = db.prepare(`
            SELECT amount
            FROM inventory
            WHERE guild_id = ?
            AND user_id = ?
            AND item = ?
        `).get(
            interaction.guild.id,
            interaction.user.id,
            itemName
        );

        if (!inventory || inventory.amount < amount) {
            return interaction.reply({
                content: "❌ You don't have that many.",
                ephemeral: true
            });
        }

        const total = item.sell * amount;

        db.prepare(`
            UPDATE economy
            SET wallet = wallet + ?
            WHERE guild_id = ?
            AND user_id = ?
        `).run(
            total,
            interaction.guild.id,
            interaction.user.id
        );

        if (inventory.amount === amount) {
            db.prepare(`
                DELETE FROM inventory
                WHERE guild_id = ?
                AND user_id = ?
                AND item = ?
            `).run(
                interaction.guild.id,
                interaction.user.id,
                itemName
            );
        } else {
            db.prepare(`
                UPDATE inventory
                SET amount = amount - ?
                WHERE guild_id = ?
                AND user_id = ?
                AND item = ?
            `).run(
                amount,
                interaction.guild.id,
                interaction.user.id,
                itemName
            );
        }

        await interaction.reply(
            `💰 You sold **${amount}x ${item.emoji} ${item.name}** for **$${total.toLocaleString()}**.`
        );
    }
};