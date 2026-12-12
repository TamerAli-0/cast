# AirCast · Watch on this screen

The page a TV or computer opens to become an AirCast screen. Live at https://tamerali-0.github.io/cast.

## How it works

AirCast's phone app runs a small player on the home Wi-Fi (Devices, then "Cast to a web browser") and shows a short code with a check digit, so a mistyped code is caught before anything opens. This page turns that code back into the phone's Wi-Fi address and opens the player there. The video goes straight from the phone to the screen over the home network; nothing passes through this site, and there is no server behind it.

The code carries the address itself, and which copy of AirCast on the phone it belongs to:

- 7 digits for 192.168.x.y networks, 10 digits for 172.16–31.x.y, 11 digits for 10.x.y.z;
- the digit before the last is the player's port, 8090 to 8099, so two copies of AirCast on one phone each get their own code;
- the last digit is the check digit (Damm).

Phones the site remembered under the older codes (without the port) are moved to the new codes for port 8090.

The app's encoder (`LaunchCode.kt` in AirCast) and `code.js` here must stay in step.

You can also open `https://tamerali-0.github.io/cast/?c=0035600` to skip typing.

## Fonts

Bricolage Grotesque and DM Mono, from Google Fonts, under the SIL Open Font License 1.1.
