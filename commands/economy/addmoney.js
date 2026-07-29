const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("addmoney")
        .setDescription("Add money to a user's wallet")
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

        if (amount <= 0) {
            return interaction.reply({
                content: "❌ Amount must be greater than 0.",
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
            DO UPDATE SET wallet = wallet + excluded.wallet
        `).run(
            interaction.guild.id,
            target.id,
            amount
        );

        await interaction.reply(
            `✅ Added **$${amount.toLocaleString()}** to **${target.username}**.`
        );

    }
};