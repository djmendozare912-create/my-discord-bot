const { SlashCommandBuilder } = require("discord.js");
const db = require("../../database/database");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("forage")
        .setDescription("Search the forest for berries and herbs."),

    async execute(interaction) {

        const rewards = [
            { item: "apple", amount: 1, chance: 40 },
            { item: "bread", amount: 1, chance: 20 },
            { money: 100, chance: 40 }
        ];

        const roll = Math.random() * 100;
        let total = 0;

        for (const reward of rewards) {
            total += reward.chance;

            if (roll <= total) {

                if (reward.money) {

                    db.prepare(`
                        UPDATE economy
                        SET wallet = wallet + ?
                        WHERE guild_id = ?
                        AND user_id = ?
                    `).run(
                        reward.money,
                        interaction.guild.id,
                        interaction.user.id
                    );

                    return interaction.reply(
                        `🌿 You found **$${reward.money}** lying on the ground!`
                    );
                }

                db.prepare(`
                    INSERT INTO inventory
                    (guild_id,user_id,item,amount)
                    VALUES (?,?,?,?)
                    ON CONFLICT(guild_id,user_id,item)
                    DO UPDATE SET amount = amount + excluded.amount
                `).run(
                    interaction.guild.id,
                    interaction.user.id,
                    reward.item,
                    reward.amount
                );

                return interaction.reply(
                    `🌿 You found **${reward.amount}x ${reward.item}**!`
                );
            }
        }

    }
};