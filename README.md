# AvalonCert MVP

**Blockchain-based certificate issuance and verification — proof-of-concept.**

AvalonCert is a web application prototype for issuing, verifying, and reviewing the history of digital certificates through a wallet-connected interface.

> **Project status:** MVP / prototype. This repository documents an implementation, not an independently audited or production-certified system.

## What is implemented in the interface

The current Next.js application includes:

- **Wallet connection** to access the authenticated workspace.
- **Dashboard** with token balance passed from the contract hook.
- **Certificate issuance** interface.
- **Certificate verification** interface.
- **History** view associated with the connected wallet.

These features are visible in the source code. Successful end-to-end blockchain transactions, deployment status, and security guarantees have **not** been independently verified for this documentation.

## Technology stack

| Layer | Technology |
| --- | --- |
| Web framework | Next.js 15, React 19, TypeScript |
| UI | Tailwind CSS, Radix UI, Lucide |
| Blockchain integration | ethers.js, wagmi, viem |
| Data / utilities | Supabase client, React Query, QR code libraries |
| Hosting compatibility | Vercel / Next.js |

Dependencies indicate technologies available in the project; they do not necessarily mean every dependency is used in the active application.

## Application flow

```text
Connect wallet
    |
    v
AvalonCert workspace
    |-- Dashboard
    |-- Issue certificate
    |-- Verify certificate
    `-- Certificate history
```

## Run locally

**Requirements:** Node.js and npm, plus any wallet/provider and environment configuration required by the contract integration.

```bash
git clone https://github.com/Antoniorjr4/AvalonCertMVP.git
cd AvalonCertMVP
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> The interface may require a compatible browser wallet, supported network, deployed contracts, and environment variables. Check the integration code before attempting transactions. Never commit private keys, wallet seed phrases, or API secrets.

## Repository orientation

- `src/app/page.tsx` — primary application interface and navigation.
- `src/components/dashboard/` — dashboard view.
- `src/components/issue/` — issuance view.
- `src/components/verify/` — verification view.
- `src/components/history/` — certificate history view.
- `src/hooks/useContract` — wallet and contract integration hook.

Paths above are based on imports in the main application entry point; verify exact filenames and implementation details before extending them.

## Verification and limitations

This is a demonstrable engineering project, but a code repository alone does not establish:

- that a live deployment is currently operational;
- that contracts have been externally audited;
- that a certificate is legally valid or tamper-proof outside the stated trust model;
- that all supported user flows have automated tests.

For a stronger public portfolio, future documentation should include verified contract addresses, network, live demo URL, screenshots, test instructions, and architecture decisions.

## Author

Developed by **Antonio Rufino**.

Explore the source code, implementation choices, and commit history in this repository.

## License

No license is asserted here. Consult the repository for an explicit license file before reusing code.
