# Wedding Invitation Website on AWS

## Local run
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Deploy on AWS Amplify
1. Push this folder to GitHub.
2. AWS Console > Amplify > Host web app.
3. Connect GitHub repo.
4. Build settings are in `amplify.yml`.
5. Deploy. You will get a live `amplifyapp.com` link.

## Optional Amazon Bedrock AI greeting
1. Create Lambda from `lambda-bedrock/lambda_function.py`.
2. Add Lambda Function URL with CORS enabled.
3. Give Lambda IAM permission: `bedrock:InvokeModel`.
4. Enable model access in Amazon Bedrock.
5. Paste the Function URL in `src/main.jsx` as `bedrockApiUrl`.
