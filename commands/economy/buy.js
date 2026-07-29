const { SlashCommandBuilder } = require("discord.js");
const db = require("../../database/database");
const items = require("../shop/items");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("buy")
        .setDescription("Buy an item from the shop")
        .addStringOption(option =>
            option
                .setName("item")
                .setDescription("Item name")
                .setRequired(true)
        )
        .addIntegerOption(option =>
            option
                .setName("amount")
                .setDescription("How many to buy")
                .setRequired(false)
                .setMinValue(1)
        ),

    async execute(interaction) {

        const itemName = interaction.options.getString("item").toLowerCase().replace(/ /g, "");
        const amount = interaction.options.getInteger("amount") ?? 1;

        const item = items[itemName];

        if (!item) {
            return interaction.reply({
                content: "❌ That item doesn't exist.",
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
                INSERT INTO economy
                (guild_id,user_id,wallet,bank,lastDaily,lastWork)
                VALUES (?,?,?,?,?,?)
            `).run(
                interaction.guild.id,
                interaction.user.id,
                0,
                0,
                0,
                0
            );

            user = {
                wallet: 0
            };
        }

        const total = item.buy * amount;

        if (user.wallet < total) {
            return interaction.reply({
                content: `❌ You need **$${total.toLocaleString()}**.`,
                ephemeral: true
            });
        }

        db.prepare(`
            UPDATE economy
            SET wallet = wallet - ?
            WHERE guild_id = ?
            AND user_id = ?
        `).run(
            total,
            interaction.guild.id,
            interaction.user.id
        );

        db.prepare(`
            INSERT INTO inventory
            (guild_id,user_id,item,amount)
            VALUES (?,?,?,?)
            ON CONFLICT(guild_id,user_id,item)
            DO UPDATE SET amount = amount + excluded.amount
        `).run(
            interaction.guild.id,
            interaction.user.id,
            itemName,
            amount
        );

        await interaction.reply(
            `🛒 You bought **${amount}x ${item.emoji} ${item.name}** for **$${total.toLocaleString()}**.`
        );
    }
};