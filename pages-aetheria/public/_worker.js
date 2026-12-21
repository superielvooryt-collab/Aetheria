// Fixed public host. Preview deployments never access live game data.
const canonical = 'https://aetheria-emerald-reach.pages.dev';
export default {
  async fetch(request, env) {
    if (new URL(request.url).origin !== canonical) {
      return new Response('Open de officiële Aetheria website.', {
        status: 404, headers: {'Cache-Control':'no-store'}
      });
    }
    if (!env.GAME) return new Response('Game tijdelijk niet beschikbaar.', {status:503});
    return env.GAME.fetch(request);
  }
};
