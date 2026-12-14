UNO TET 2027 – V153 UNO POINT FEEDBACK

Based on V152. This patch enables the existing server-authoritative points:effect feedback in UNO as well as the three added games.

Unchanged: UNO scoring rules, settlement amounts, card/gameplay rules, table layout, assets, and all other game modes.

UNO settlement remains: winner +10,000 x number of losers; each loser -10,000. The client displays the server event at the matching player seat using the existing bundled points-plus.svg / points-minus.svg assets, amount formatter, and transaction reason.

Validation: run npm test. Automated tests validate source wiring and bundled assets; they do not replace browser, mobile, multi-device, or production deployment testing.
