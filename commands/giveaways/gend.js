const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("gend")
        .setDescription("End a giveaway early")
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

            db.prepare(`
                DELETE FROM giveaway_entries
                WHERE message_id = ?
            `).run(messageId);

            db.prepare(`
                DELETE FROM giveaways
                WHERE message_id = ?
            `).run(messageId);

            return interaction.reply({
                content: "😢 Giveaway ended. Nobody entered."
            });
        }

        const shuffled = entries
            .map(e => e.user_id)
            .sort(() => Math.random() - 0.5);

        const winners = shuffled.slice(0, giveaway.winners);

        db.prepare(`
            DELETE FROM giveaway_entries
            WHERE message_id = ?
        `).run(messageId);

        db.prepare(`
            DELETE FROM giveaways
            WHERE message_id = ?
        `).run(messageId);

        await interaction.reply(
            `🎉 Giveaway ended!\nWinner(s): ${winners.map(id => `<@${id}>`).join(", ")}\n🏆 Prize: **${giveaway.prize}**`
        );

    }
};