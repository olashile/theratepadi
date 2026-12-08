# TheRatePadi

A mobile-friendly currency exchange matching MVP. Browse offers in the opposite
direction to your exchange, compare rates, or post an offer for others to find.
Public listings show the poster's chosen display name. Email is stored with an
offer but is excluded from public listing and creation responses.

## Run locally

Requires Node.js 18 or newer. No packages need to be installed.

```sh
npm start
```

Open http://localhost:3000. Set `PORT` to use a different port.

Offers are stored on the server in `data/offers.json`, so visitors to the same
running instance see the same offers. Keep this file on persistent storage when
deploying. The included example offers are illustrative and cannot be contacted.

This is a prototype, not a financial service: offers and users are not verified,
rates are not live, and there is no payment handling, authentication, moderation,
member profile or completed-exchange data, match acceptance, counteroffers, or
offer removal. Profile details and member actions require a secure sign-in and
backend session, which are not implemented. Do not use it for real transactions
without appropriate safeguards.