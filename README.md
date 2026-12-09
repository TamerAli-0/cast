# AirCast · Watch on this screen

The page a TV or computer opens to become an AirCast screen. Live at https://tamerali-0.github.io/cast.

## How it works

AirCast's phone app runs a small player on the home Wi-Fi (Devices, then "Cast to a web browser") and shows a short code with a check digit, so a mistyped code is caught before anything opens. This page turns that code back into the phone's Wi-Fi address and opens the player there. The video goes straight from the phone to the screen over the home network; nothing passes through this site, and there is no server behind it.

The code carries the address itself:

- 6 digits for 192.168.x.y networks, 8 digits for 172.16–31.x.y, 9 digits for 10.x.y.z;
- the last digit is the player's port, 8090 to 8099.

The app's encoder (`LaunchCode.kt` in AirCast) and `code.js` here must stay in step.

You can also open `https://tamerali-0.github.io/cast/?c=003560` to skip typing.

## Fonts

Bricolage Grotesque and DM Mono, from Google Fonts, under the SIL Open Font License 1.1.
