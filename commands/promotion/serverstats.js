const {
    SlashCommandBuilder,
    EmbedBuilder,
    ChannelType
} = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("serverstats")
        .setDescription("View server statistics"),

    async execute(interaction) {

        const guild = interaction.guild;

        const members = guild.memberCount;

        const humans = guild.members.cache.filter(m => !m.user.bot).size;

        const bots = guild.members.cache.filter(m => m.user.bot).size;

        const channels = guild.channels.cache.filter(
            c => c.type !== ChannelType.GuildCategory
        ).size;

        const roles = guild.roles.cache.size;

        const boosts = guild.premiumSubscriptionCount;

        const embed = new EmbedBuilder()
            .setColor("Blue")
            .setTitle(`📊 ${guild.name} Statistics`)
            .addFields(
                {
                    name: "👥 Members",
                    value: `${members}`,
                    inline: true
                },
                {
                    name: "🙋 Humans",
                    value: `${humans}`,
                    inline: true
                },
                {
                    name: "🤖 Bots",
                    value: `${bots}`,
                    inline: true
                },
                {
                    name: "💬 Channels",
                    value: `${channels}`,
                    inline: true
                },
                {
                    name: "🎭 Roles",
                    value: `${roles}`,
                    inline: true
                },
                {
                    name: "🚀 Boosts",
                    value: `${boosts}`,
                    inline: true
                }
            );

        await interaction.reply({
            embeds: [embed]
        });

    }
};