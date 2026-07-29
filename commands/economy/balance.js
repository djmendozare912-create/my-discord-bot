const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("balance")
        .setDescription("View your balance")
        .addUserOption(option =>
            option
                .setName("user")
                .setDescription("View another user's balance")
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

        const embed = new EmbedBuilder()
            .setColor("Green")
            .setTitle("💰 Balance")
            .setDescription(
`**${target.username}'s Account**

💵 Wallet: **$${user.wallet.toLocaleString()}**
🏦 Bank: **$${user.bank.toLocaleString()}**

💎 Total: **$${(user.wallet + user.bank).toLocaleString()}**`
            );

        await interaction.reply({
            embeds: [embed]
        });

    }
};
