const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("greroll")
        .setDescription("Reroll a giveaway winner")
        .addStringOption(option =>
            option
                .setName("messageid")
                .setDescription("The giveaway message ID")
                .setRequired(true)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction) {

        const messageId = interaction.options.getString("messageid");

        const giveaway = db.prepare(`
            SELECT *
            FROM giveaways
            WHERE message_id = ?
        `).get(messageId);

        if (!giveaway) {
            return interaction.reply({
                content: "❌ Giveaway not found.",
                ephemeral: true
            });
        }

        const entries = db.prepare(`
            SELECT user_id
            FROM giveaway_entries
            WHERE message_id = ?
        `).all(messageId);

        if (entries.length === 0) {
            return interaction.reply({
                content: "❌ Nobody entered this giveaway.",
                ephemeral: true
            });
        }

        const winner =
            entries[Math.floor(Math.random() * entries.length)].user_id;

        await interaction.reply(
            `🎉 New winner: <@${winner}>!\n🏆 Prize: **${giveaway.prize}**`
        );

    }
};