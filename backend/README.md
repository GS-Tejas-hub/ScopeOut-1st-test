<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://coveralls.io/github/nestjs/nest?branch=master" target="_blank"><img src="https://coveralls.io/repos/github/nestjs/nest/badge.svg?branch=master#9" alt="Coverage" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ npm install
```

## Environment Variables

Create a `.env` file in the root directory with the following required environment variables:

### Required Variables

```env
# Server Configuration
PORT=8080
NODE_ENV=development

# MongoDB Configuration
MONGO_URI=mongodb://localhost:27017/scopeout

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES=30d

# Frontend URL (for email links)
FRONTEND_URL=http://localhost:5173

# GCS (Google Cloud Storage) Configuration - REQUIRED for file uploads
GCS_BUCKET=your-gcs-bucket-name
GCP_PROJECT_ID=your-gcp-project-id
# Optional: GCP credentials as JSON string. If not provided, will use default credentials
# or GOOGLE_APPLICATION_CREDENTIALS environment variable
GCP_CREDENTIALS={"type":"service_account","project_id":"...","private_key_id":"...","private_key":"...","client_email":"...","client_id":"...","auth_uri":"...","token_uri":"...","auth_provider_x509_cert_url":"...","client_x509_cert_url":"..."}

# Mail Configuration
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_SECURE=false
MAIL_USER=your-email@gmail.com
MAIL_PASSWORD=your-app-password
MAIL_FROM=noreply@scopeout.co

# AI Provider API Keys (optional, depending on which providers you use)
OPENAI_API_KEY=your-openai-api-key
ANTHROPIC_API_KEY=your-anthropic-api-key
GEMINI_API_KEY=your-gemini-api-key
```

### GCS Bucket Setup

The application requires a Google Cloud Storage bucket for storing:
- Profile images
- Knowledge base files
- Other uploaded files

To set up GCS:

1. **Create a GCS Bucket:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/storage)
   - Create a new bucket
   - Note the bucket name

2. **Create a Service Account:**
   - Go to [Google Cloud Console IAM & Admin > Service Accounts](https://console.cloud.google.com/iam-admin/serviceaccounts)
   - Create a new service account or use an existing one
   - Grant it the following roles:
     - **Storage Object Admin** (to upload/delete files)
     - **Service Account Token Creator** (to generate signed URLs - grant this role on the service account itself)

3. **Grant Service Account Token Creator Permission (Required for Signed URLs):**
   
   To generate signed URLs, the service account needs permission to sign blobs. Grant the "Service Account Token Creator" role:
   
   ```bash
   # Get your service account email (e.g., your-sa@project-id.iam.gserviceaccount.com)
   # Then run:
   gcloud iam service-accounts add-iam-policy-binding \
     YOUR_SERVICE_ACCOUNT_EMAIL \
     --member="serviceAccount:YOUR_SERVICE_ACCOUNT_EMAIL" \
     --role="roles/iam.serviceAccountTokenCreator" \
     --project=YOUR_PROJECT_ID
   ```
   
   Or via the Console:
   - Go to IAM & Admin > Service Accounts
   - Click on your service account
   - Go to "Permissions" tab
   - Click "Grant Access"
   - Add the service account email as a member
   - Grant the role: **Service Account Token Creator**

4. **Set Environment Variables:**
   - `GCS_BUCKET`: The name of your GCS bucket
   - `GCP_PROJECT_ID`: Your Google Cloud project ID
   - `GCP_CREDENTIALS`: (Optional) JSON service account credentials. If not provided, the app will use default credentials (GOOGLE_APPLICATION_CREDENTIALS env var or metadata server)

5. **For Production Deployment (Heroku/Similar):**
   Set these environment variables in your hosting platform:
   ```bash
   heroku config:set GCS_BUCKET=your-bucket-name
   heroku config:set GCP_PROJECT_ID=your-project-id
   # If using service account credentials:
   heroku config:set GCP_CREDENTIALS="$(cat path/to/service-account-key.json)"
   ```

### Troubleshooting: Signed URL Permission Errors

If you encounter `Permission 'iam.serviceAccounts.signBlob' denied`, it means your service account doesn't have permission to generate signed URLs. The application will automatically fall back to making files public, but to use signed URLs (more secure), you need to:

1. Grant the service account the **Service Account Token Creator** role on itself (see step 3 above)
2. Or use a different service account that has this permission

**Note:** If you can't grant these permissions, files will be made publicly accessible, which is less secure but will work.

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

### Heroku Deployment

This application uses a `Procfile` for Heroku deployment. Make sure to set all required environment variables in Heroku:

```bash
# Set environment variables in Heroku
heroku config:set MONGO_URI=your-mongodb-uri
heroku config:set JWT_SECRET=your-jwt-secret
heroku config:set FRONTEND_URL=https://scopeout.co
heroku config:set GCS_BUCKET=your-gcs-bucket-name
heroku config:set GCP_PROJECT_ID=your-gcp-project-id

# Optional: If using service account credentials
heroku config:set GCP_CREDENTIALS="$(cat path/to/service-account-key.json)"

# Mail configuration
heroku config:set MAIL_HOST=smtp.gmail.com
heroku config:set MAIL_PORT=587
heroku config:set MAIL_SECURE=false
heroku config:set MAIL_USER=your-email@gmail.com
heroku config:set MAIL_PASSWORD=your-app-password
heroku config:set MAIL_FROM=noreply@scopeout.co

# AI API keys (optional)
heroku config:set OPENAI_API_KEY=your-key
heroku config:set ANTHROPIC_API_KEY=your-key
heroku config:set GEMINI_API_KEY=your-key
```

**Important:** The `GCS_BUCKET` environment variable is **required** for file uploads to work (profile images, knowledge base files, etc.). Without it, you'll get a 500 error when trying to upload files.

### AWS Deployment (Mau)

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
