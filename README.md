# SERIAL ENTERTAINMENT

hi! this is a very whimsical landing page for SERIAL ENTERTAINMENT, a WIP game studio thingamajingy where you get little handmade games in your inbox.

![image](https://cdn.hackclub.com/019fd83a-81a8-785f-b93d-90a6e8dd7263/image.png)

[check out the website ->](https://serial.quest)

*psst... try hovering over the SERIAL logo........ and clicking on it........*

the site was built with Astro! we use Resend to send emails, as well as the Audiences feature there to manage subscribers. i also used the web audio api + web animations api (both WAAPI) for fun juice on the logo!

## how to deploy
pre-reqs:
- bun installed
- a cloudflare account
- resend account + api key (free tier works fine)

for local dev:
```
git clone https://github.com/Hex-4/serial-entertainment/
echo "RESEND_API_KEY=?????" > .env
bun dev
```
server will go live on localhost:4321.

to deploy:
```
bunx wrangler login
bun run build && bunx wrangler deploy
bunx wrangler secret put RESEND_API_KEY # paste your key
```

## ai usage
this was made pretty quickly, so quite a bit of ai was used. i spent a lot of time with Amp getting the logo to work just right (stretching + animation) and it helped with rolling the unsubscribe endpoint. i coded everything else, including the audio code, myself, using AI as a sort of search engine that's faster.
