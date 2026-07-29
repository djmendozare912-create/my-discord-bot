const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("setmoney")
        .setDescription("Set a user's wallet balance")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addUserOption(option =>
            option
                .setName("user")
                .setDescription("User")
                .setRequired(true)
        )
        .addIntegerOption(option =>
            option
                .setName("amount")
                .setDescription("Amount")
                .setRequired(true)
        ),

    async execute(interaction) {

        const target = interaction.options.getUser("user");
        const amount = interaction.options.getInteger("amount");

        if (amount < 0) {
            return interaction.reply({
                content: "❌ Amount cannot be negative.",
                ephemeral: true
            });
        }

        db.prepare(`
            INSERT INTO economy (
                guild_id,
                user_id,
                wallet,
                bank,
                lastDaily,
                lastWork
            )
            VALUES (?, ?, ?, 0, 0, 0)
            ON CONFLICT(guild_id, user_id)
            DO UPDATE SET wallet = excluded.wallet
        `).run(
            interaction.guild.id,
            target.id,
            amount
        );

        await interaction.reply(
            `✅ Set **${target.username}**'s wallet to **$${amount.toLocaleString()}**.`
        );

    }
};