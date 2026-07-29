const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("profile")
        .setDescription("View your economy profile")
        .addUserOption(option =>
            option
                .setName("user")
                .setDescription("User to view")
                .setRequired(false)
        ),

    async execute(interaction) {

        const target = interaction.options.getUser("user") || interaction.user;

        let user = db.prepare(`
            SELECT wallet, bank
            FROM economy
            WHERE guild_id = ?
            AND user_id = ?
        `).get(
            interaction.guild.id,
            target.id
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
                target.id
            );

            user = {
                wallet: 0,
                bank: 0
            };
        }

        const inventory = db.prepare(`
            SELECT SUM(amount) AS total
            FROM inventory
            WHERE guild_id = ?
            AND user_id = ?
        `).get(
            interaction.guild.id,
            target.id
        );

        const itemCount = inventory?.total || 0;

        const embed = new EmbedBuilder()
            .setColor("Blue")
            .setTitle(`👤 ${target.username}'s Profile`)
            .addFields(
                {
                    name: "💵 Wallet",
                    value: `$${user.wallet.toLocaleString()}`,
                    inline: true
                },
                {
                    name: "🏦 Bank",
                    value: `$${user.bank.toLocaleString()}`,
                    inline: true
                },
                {
                    name: "🎒 Inventory",
                    value: `${itemCount} item(s)`,
                    inline: true
                },
                {
                    name: "💰 Net Worth",
                    value: `$${(user.wallet + user.bank).toLocaleString()}`
                }
            );

        await interaction.reply({
            embeds: [embed]
        });

    }
};