const { SlashCommandBuilder } = require("discord.js");
const db = require("../../database/database");

const emojis = ["🍒", "🍋", "🍇", "💎", "7️⃣"];

module.exports = {
    data: new SlashCommandBuilder()
        .setName("slots")
        .setDescription("Play the slot machine.")
        .addIntegerOption(option =>
            option
                .setName("bet")
                .setDescription("Amount to bet")
                .setRequired(true)
                .setMinValue(1)
        ),

    async execute(interaction) {

        const bet = interaction.options.getInteger("bet");

        const user = db.prepare(`
            SELECT wallet
            FROM economy
            WHERE guild_id = ?
            AND user_id = ?
        `).get(
            interaction.guild.id,
            interaction.user.id
        );

        if (!user || user.wallet < bet) {
            return interaction.reply({
                content: "❌ You don't have enough money.",
                ephemeral: true
            });
        }

        db.prepare(`
            UPDATE economy
            SET wallet = wallet - ?
            WHERE guild_id = ?
            AND user_id = ?
        `).run(
            bet,
            interaction.guild.id,
            interaction.user.id
        );

        const a = emojis[Math.floor(Math.random() * emojis.length)];
        const b = emojis[Math.floor(Math.random() * emojis.length)];
        const c = emojis[Math.floor(Math.random() * emojis.length)];

        let winnings = 0;

        if (a === b && b === c) {
            winnings = bet * 5;
        } else if (a === b || b === c || a === c) {
            winnings = bet * 2;
        }

        if (winnings > 0) {
            db.prepare(`
                UPDATE economy
                SET wallet = wallet + ?
                WHERE guild_id = ?
                AND user_id = ?
            `).run(
                winnings,
                interaction.guild.id,
                interaction.user.id
            );
        }

        await interaction.reply(
`${a} | ${b} | ${c}

${winnings > 0
? `🎉 You won **$${winnings.toLocaleString()}**!`
: `😢 You lost **$${bet.toLocaleString()}**.`}`
        );
    }
};