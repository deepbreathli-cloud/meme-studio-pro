import { readFile, writeFile } from 'node:fs/promises';

const subreddits = ['memes', 'me_irl', 'technology', 'funny'];
const templateTypes = ['side', 'social', 'compare', 'stack'];
const headers = { 'User-Agent': 'MemeStudioPro/1.0 (weekly public trend pack)' };
const collected = [];

for (const subreddit of subreddits) {
  const url = `https://www.reddit.com/r/${subreddit}/top.json?t=week&limit=15&raw_json=1`;
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`Reddit returned ${response.status} for r/${subreddit}`);
  const payload = await response.json();
  const posts = payload?.data?.children || [];
  for (const { data } of posts) {
    if (!data?.title || data.stickied || data.over_18) continue;
    collected.push({ subreddit, data });
  }
}

collected.sort((a, b) => Number(b.data.score || 0) - Number(a.data.score || 0));
const top = [];
const usedSubs = new Set();
for (const item of collected) {
  if (usedSubs.has(item.subreddit)) continue;
  top.push(item);
  usedSubs.add(item.subreddit);
  if (top.length === 4) break;
}
if (top.length < 4) throw new Error(`Only found ${top.length} usable posts; keeping existing trend file.`);

const previous = JSON.parse(await readFile(new URL('../data/trends.json', import.meta.url), 'utf8'));
const date = new Date();
const year = date.getUTCFullYear();
const start = new Date(Date.UTC(year, 0, 1));
const week = Math.ceil((((date - start) / 86400000) + start.getUTCDay() + 1) / 7);
const trends = top.map(({ subreddit, data }, i) => {
  const title = String(data.title).slice(0, 150);
  const id = `reddit-${data.id}`;
  const template = templateTypes[i];
  const languageMessage = {
    en: `Weekly top post from r/${subreddit}. Remix the original idea into your own meme.`,
    zh: `来自 r/${subreddit} 的本周热门帖。把这个话题改成你的梗图创意。`,
    es: `Publicación semanal destacada de r/${subreddit}. Reutiliza la idea en tu propio meme.`
  };
  return {
    id,
    tag: `r/${subreddit}`,
    score: `${(Number(data.score || 0) / 1000).toFixed(1)}k`,
    emoji: ['🔥', '👀', '💬', '✨'][i],
    template,
    title: { en: title, zh: title, es: title },
    description: languageMessage,
    left: { en: title, zh: title, es: title },
    right: {
      en: ['Me trying to stay normal about it 🤡', 'The plot twist I did not expect 🫠', 'Explaining it in the group chat 📲', 'Meanwhile, reality: 😶‍🌫️'][i],
      zh: ['我：假装这很正常 🤡', '没想到还有这个反转 🫠', '正在群聊里解释 📲', '与此同时，现实是：😶‍🌫️'][i],
      es: ['Yo fingiendo normalidad 🤡', 'El giro que no esperaba 🫠', 'Explicándolo en el chat 📲', 'Mientras tanto, la realidad: 😶‍🌫️'][i]
    },
    source: `https://www.reddit.com${data.permalink}`
  };
});

const result = {
  version: `${year}-W${String(week).padStart(2, '0')}`,
  syncedAt: new Date().toISOString(),
  trends
};
await writeFile(new URL('../data/trends.json', import.meta.url), `${JSON.stringify(result, null, 2)}\n`);
console.log(`Wrote ${trends.length} trend cards (${result.version}); previous version was ${previous.version}.`);
