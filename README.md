## Getting Started

Copy the contents of `.env.example` to `.env` in the root

- Dev backend: https://api-dev.yolugry.com/
- Prod backend: https://api.yolugry.com/
- Test phone number: `+99361000000`

Run the development server:

```bash
npm i
```

```bash
npm run dev
```

## Deployment

- All the public environment variables are added to `pm2.config.js` inside `env_[environment_name]` key.
- All the secrets must be stored inside github secrets console and used inside `.github/workflows/deploy.yml` and passed to pm2 start command, example: `SECRET=[secret] pm2 start pm2.config.js --env [environment_name]`
