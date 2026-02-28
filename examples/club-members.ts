import { BrawlStarsClient } from "../src/index.js";

const client = new BrawlStarsClient({
  token: process.env.BRAWL_STARS_TOKEN ?? "",
  cache: {
    ttlMs: 15_000,
    endpointTtlMs: {
      "clubs.getMembers": 5_000,
    },
  },
});

const members = await client.clubs.getMembers("#CLUB_TAG", { limit: 25 });

for (const member of members.items) {
  console.log(`${member.name} (${member.role}) - ${member.trophies}`);
}

if (members.paging?.cursors?.after) {
  const nextPage = await client.clubs.getMembers("#CLUB_TAG", {
    after: members.paging.cursors.after,
    limit: 25,
    cache: false,
  });

  console.log(`Next page count: ${nextPage.items.length}`);
}
