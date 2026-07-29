const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    PermissionFlagsBits
} = require("discord.js");

const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("gstart")
        .setDescription("Start a giveaway")
        .addStringOption(option =>
            option
                .setName("prize")
                .setDescription("Prize")
                .setRequired(true)
        )
        .addIntegerOption(option =>
            option
                .setName("minutes")
                .setDescription("Length of giveaway (minutes)")
                .setRequired(true)
        )
        .addIntegerOption(option =>
            option
                .setName("winners")
                .setDescription("Number of winners")
                .setRequired(true)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction) {

        const prize = interaction.options.getString("prize");
        const minutes = interaction.options.getInteger("minutes");
        const winnerCount = interaction.options.getInteger("winners");

        const endsAt = Date.now() + (minutes * 60000);
        const unix = Math.floor(endsAt / 1000);

        const embed = new EmbedBuilder()
            .setColor("Gold")
            .setTitle("🎉 GIVEAWAY")
            .setDescription(
`## ${prize}

🏆 Winners: **${winnerCount}**
⏰ Ends: <t:${unix}:R>

Click **Enter Giveaway** below!`
            );

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId("giveaway_enter")
                .setLabel("Enter Giveaway")
                .setEmoji("🎉")
                .setStyle(ButtonStyle.Success)
        );

        await interaction.reply({
            embeds: [embed],
            components: [row],
            fetchReply: true
        });

        const message = await interaction.fetchReply();

        db.prepare(`
            INSERT INTO giveaways (
                message_id,
                channel_id,
                guild_id,
                prize,
                winners,
                ends_at
            )
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(
            message.id,
            interaction.channel.id,
            interaction.guild.id,
            prize,
            winnerCount,
            endsAt
        );

        setTimeout(async () => {

            const giveaway = db.prepare(`
                SELECT *
                FROM giveaways
                WHERE message_id = ?
            `).get(message.id);

            if (!giveaway || giveaway.ended) return;

            const entries = db.prepare(`
                SELECT user_id
                FROM giveaway_entries
                WHERE message_id = ?
            `).all(message.id);

            if (entries.length === 0) {

                await interaction.channel.send(
                    `😢 Giveaway ended! Nobody entered **${prize}**.`
                );

                db.prepare(`
                    DELETE FROM giveaway_entries
                    WHERE message_id = ?
                `).run(message.id);

                db.prepare(`
                    DELETE FROM giveaways
                    WHERE message_id = ?
                `).run(message.id);

                return;
            }

            const shuffled = entries
                .map(e => e.user_id)
                .sort(() => Math.random() - 0.5);

            const winners = shuffled.slice(0, winnerCount);

            await interaction.channel.send(
                `🎉 Congratulations ${winners.map(id => `<@${id}>`).join(", ")}!\nYou won **${prize}**!`
            );

            // DM each winner
            for (const id of winners) {

                const user = await interaction.client.users.fetch(id).catch(() => null);

                if (!user) continue;

                const dmEmbed = new EmbedBuilder()
                    .setColor("Gold")
                    .setTitle("🎉 Congratulations!")
                    .setDescription(
`You won a giveaway!

🏆 **Prize:** ${prize}
🌐 **Server:** ${interaction.guild.name}

Congratulations and enjoy your prize!`
                    )
                    .setTimestamp();

                await user.send({
                    embeds: [dmEmbed]
                }).catch(() => {});
            }

            db.prepare(`
                DELETE FROM giveaway_entries
                WHERE message_id = ?
            `).run(message.id);

            db.prepare(`
                DELETE FROM giveaways
                WHERE message_id = ?
            `).run(message.id);

        }, minutes * 60000);

    }
};