# Sharify

A cross-platform prototype for sharing goods, services, and resources within private groups. It uses fictional sample data and keeps interaction state in memory only.

## Run locally

Requirements: Node.js LTS and npm.

```bash
npm install
npm run web
```

For native development, use `npm run ios` or `npm run android` with the matching simulator or device tooling installed. Expo Router provides the Listings, Groups, and Messages tabs on web and mobile.

## Checks

```bash
npm run typecheck
npm run lint
```

## Prototype scope

- Listings support give-away, loan, swap, and service/resource offers, plus requests; money, prices, and sales are not part of the product.
- Offers and requests are scoped to selected groups. Groups are private and joinable only by invitation. Group creators choose who can invite members.
- Matches use exact shared tags within shared groups. Built-in tags are reusable; custom tags are offered only in groups where they appear.
- Responders see their own queue position; owners see the list of responses.
- Every communication is a message: offering to a request or responding to an offer lands in Messages, with no separate accept step (there is no manual "new message" flow in this prototype). Owners see each responder on their listing, tap a name to open that message (a "Replied" tag shows once they have answered), and "Remove" archives the listing and notifies responders. Respond on an offer opens Messages with a pre-written draft and a note of your place in line; you join the queue only when you send it, and Cancel leaves you out; members can be blocked or unblocked with the button on their profile. Tapping a member's name or avatar opens a prototype profile with fictional details. Tapping a group name anywhere opens that group's page under Groups, which shows the group details and its listings; "See all" beside the member count lists the members (`/explore/members/<group id>`).
- In-app notifications are always enabled. Email and push preferences are represented in the account sheet but are not delivered.
- Location, distance search, reporting, backend services, real authentication, and persistent storage are not implemented.

## Privacy and data

All member names, groups, listings, matches, messages, and preferences are fictional demo data held in app memory. They reset when the app restarts and are not sent to a server. Selecting a photo may leave a temporary copy in the operating system or browser cache; this prototype does not upload it. No analytics, precise location, payment data, email address, or phone number is collected.

This is not a production-ready secure service. Do not enter real personal information. Before launch, the project needs a security and privacy design, real authentication and authorization, group-scoped server enforcement, data retention and deletion policies, and working notification delivery.

## About page

The About page (menu item beneath Settings) has a draft description of Sharify and a placeholder Donate button. The button does not link anywhere or handle payments; it only shows a prototype notice.

## Group menu and new listings

On wide screens the menu lists your groups under Groups, each with a badge counting listings you have not seen since you last viewed that group; the badge clears when you open the group. The Groups filter menu has a "New" option showing those listings for the current visit. Seen/unseen state is in-memory prototype data and resets on restart.
