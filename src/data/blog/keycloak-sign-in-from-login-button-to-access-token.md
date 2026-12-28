---
author: Argha Ray
pubDatetime: 2026-12-28T20:54:05Z
title: "Keycloak sign-in: from the login button to a checked access token"
slug: keycloak-sign-in-from-login-button-to-access-token
featured: false
draft: false
tags:
  - keycloak
  - oauth
  - oidc
  - identity
  - security
description: "A reference note: the requests behind a Keycloak sign-in with the authorization code flow and PKCE: the endpoints, the three tokens, the default lifetimes, and the checks an API runs on each access token."
---

At work I build sign-in on Keycloak for a push-to-talk service. This is a reference note on the public part of that subject: the requests in one sign-in with the authorization code flow and PKCE, and the checks an API runs on the access token. I wrote it from the Keycloak documentation and source code. Nothing in it comes from the system at work, and the tokens and responses shown are samples in the documented format, not output I captured.

A Keycloak sign-in is two HTTP requests from the application and one login page from Keycloak. The example is a made-up online shop. The realm is `shop`, the browser application is the client `shop-web`, and the API it calls is `orders-api`.

![Sequence of a Keycloak sign-in. The application sends the browser to the auth endpoint with a code challenge. Keycloak shows its login page and redirects back with a code. The application posts the code and the code verifier to the token endpoint and gets an access token, a refresh token and an ID token. It sends the access token to orders-api with GET /orders. The API reads Keycloak's public keys from the certs endpoint and answers with the orders.](/assets/blog/keycloak-sign-in-flow.svg)

## The four URLs

Keycloak publishes its endpoints for each realm in one JSON document:

```
GET https://sso.example.com/realms/shop/.well-known/openid-configuration
```

Four entries from that document cover the whole sign-in:

| Entry | Path under `/realms/shop` | Use |
|---|---|---|
| `authorization_endpoint` | `/protocol/openid-connect/auth` | The browser goes here to log in |
| `token_endpoint` | `/protocol/openid-connect/token` | The application swaps a code for tokens |
| `jwks_uri` | `/protocol/openid-connect/certs` | The API reads the public keys |
| `end_session_endpoint` | `/protocol/openid-connect/logout` | The browser goes here to log out |

Read the paths from the document in code. Keycloak served them under an extra `/auth` prefix by default before version 17, and a newer server can still be set up that way. A hard-coded path breaks on that difference.

## The client

In the admin console, `shop-web` needs three settings:

1. **Standard flow** on. This is Keycloak's name for the authorization code flow.
2. **Client authentication** off for a browser or mobile application. The application cannot keep a secret, so Keycloak treats it as a public client. A server-side application turns this on and gets a client secret.
3. **Valid redirect URIs** set to the exact callback URL, for example `https://shop.example.com/callback`. Keycloak refuses a sign-in that asks for any other redirect.

For a public client, also set **PKCE method** to `S256` in the client's capability config. Older versions have the setting in the Advanced tab. Keycloak then rejects a sign-in request that arrives without a challenge.

## Request one: the browser goes to Keycloak

The application creates a random string, the code verifier, and keeps it. It sends the SHA-256 hash of that string, base64url-encoded, as the code challenge:

```
GET /realms/shop/protocol/openid-connect/auth
    ?client_id=shop-web
    &response_type=code
    &redirect_uri=https://shop.example.com/callback
    &scope=openid
    &state=k3Jx...
    &code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM
    &code_challenge_method=S256
```

Keycloak shows its login page. The password goes to Keycloak and the application does not see it. After a correct login Keycloak sets its session cookies on its own domain and sends the browser back:

```
https://shop.example.com/callback?code=5f0c...&state=k3Jx...
```

Compare `state` with the value the application sent. The code is short-lived (one minute by default) and works once.

## Request two: the code becomes tokens

```
POST /realms/shop/protocol/openid-connect/token
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code
&client_id=shop-web
&code=5f0c...
&redirect_uri=https://shop.example.com/callback
&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
```

Keycloak hashes the verifier and compares it with the challenge from request one. A code that someone copied from the redirect is of no use without the verifier. The response holds three tokens:

```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIs...",
  "expires_in": 300,
  "refresh_token": "eyJhbGciOiJIUzUxMiIs...",
  "refresh_expires_in": 1800,
  "id_token": "eyJhbGciOiJSUzI1NiIs...",
  "token_type": "Bearer"
}
```

- The **ID token** tells the application who logged in. It stays in the application.
- The **access token** goes to APIs in the `Authorization: Bearer` header.
- The **refresh token** goes back to the token endpoint, with `grant_type=refresh_token`, to get a new access token.

## Lifetimes

A new realm starts with these values, under Realm settings, in the Sessions and Tokens tabs. The admin guide does not list the defaults, so I took them from the Keycloak source (`Constants.java`):

| Setting | Default | Effect |
|---|---|---|
| Access Token Lifespan | 5 minutes | `expires_in` above |
| SSO Session Idle | 30 minutes | The session ends after this long without a token refresh or a login. The refresh token expires with it. Keycloak adds two minutes of slack, so the real limit is 32 minutes. |
| SSO Session Max | 10 hours | The session ends after this long, with or without activity. |

An application that refreshes its access token every few minutes keeps the session alive until SSO Session Max. A user who closes the laptop for 40 minutes logs in again.

## The checks an API runs

A Keycloak access token is a signed JWT. The decoded payload looks like this:

```json
{
  "iss": "https://sso.example.com/realms/shop",
  "aud": "account",
  "azp": "shop-web",
  "sub": "8c1f0a52-...",
  "exp": 1798545900,
  "scope": "openid profile email",
  "realm_access": { "roles": ["customer"] },
  "resource_access": {
    "shop-web": { "roles": ["order-viewer"] },
    "account": { "roles": ["manage-account", "view-profile"] }
  }
}
```

An API can check the token without a call to Keycloak:

1. Fetch the public keys from `jwks_uri` and cache them. Pick the key whose `kid` matches the token header, and verify the signature. Fetch the keys again when a token arrives with an unknown `kid`, since Keycloak can rotate its keys.

2. Check that `iss` equals the realm URL, character for character.

3. Check that `exp` is in the future.

4. Check that `aud` contains the API's own name, here `orders-api`.

Step 4 fails on a fresh setup, going by how the admin guide describes the default audience mapping. The `aud` value above is `account`, because the user holds roles of Keycloak's own account client. `orders-api` is missing. Add an audience mapper to the client, or to a client scope, with `orders-api` as the included audience. The API then finds its name in `aud`.

![Two access tokens sent to orders-api. The first has aud set to account and the API rejects it. The second has aud set to account and orders-api, after an audience mapper, and the API accepts it. Signature, iss and exp pass for both.](/assets/blog/keycloak-aud-check.svg)

Roles sit in two places. `realm_access.roles` holds realm roles. `resource_access.<client>.roles` holds the roles of one client.

## The cost of the local check

The local check reads no session state. After a logout, an access token that is already out passes the four checks until `exp`, which is up to five minutes with the default lifespan.

An API that needs the answer at once can ask Keycloak about each token:

```
POST /realms/shop/protocol/openid-connect/token/introspect
```

The call needs the credentials of a confidential client. The upgrading guide says that since Keycloak 26.6.2 that client must also be in the token's `aud`, or the answer is `"active": false` for every token. Keycloak answers with the active state of the token. I have not tested how soon after a logout that answer changes. The price is one request to Keycloak for each API request, or a cache with its own delay. A shorter Access Token Lifespan is the other option, and it costs more refresh calls.

## Single sign-on and logout

A second application in the same realm, say `shop-admin`, sends the browser to the same `auth` URL with its own `client_id`. The browser still holds Keycloak's session cookie, so Keycloak skips the login page and redirects back with a code. Add `prompt=login` to the request to force the login page.

For logout, send the browser to the end session endpoint:

```
GET /realms/shop/protocol/openid-connect/logout
    ?id_token_hint=eyJhbGciOiJSUzI1NiIs...
    &post_logout_redirect_uri=https://shop.example.com/
```

Keycloak ends the session, and the refresh token stops working. Register the return URL under **Valid post logout redirect URIs** on the client. Without `id_token_hint`, Keycloak shows a confirmation page before it logs the user out.

## Sources

- [Keycloak Server Administration Guide](https://www.keycloak.org/docs/latest/server_admin/)
- [Keycloak: Securing applications with OpenID Connect](https://www.keycloak.org/securing-apps/oidc-layers)
- [Keycloak Upgrading Guide](https://www.keycloak.org/docs/latest/upgrading/)
- [Keycloak source, `Constants.java`](https://github.com/keycloak/keycloak/blob/main/server-spi-private/src/main/java/org/keycloak/models/Constants.java), for the default lifetimes
- [RFC 7636: Proof Key for Code Exchange](https://datatracker.ietf.org/doc/html/rfc7636)
