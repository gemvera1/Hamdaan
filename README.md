# Hamdaan

Mission Control for Islamic Studies, Urdu, Math Explorer, Pakistan Adventure, Science, and English (WordQuest).

[Open Mission Control](https://gemvera1.github.io/Hamdaan/)

The site is published from the docs folder through GitHub Pages. Sign-in uses the existing Firebase web project. Guest records stay in the guest namespace on the current browser. Signed-in accounts keep private browser-local lesson state and submit bounded progress summaries to Firebase; account reports combine recorded device activity, not full lesson state. Backend authorization and retention need independent verification before claiming child-privacy compliance.

Urdu and Science ship with compiled CSS. The subject sites and dashboard are served from this repository.


[English WordQuest curriculum and coverage guide](docs/english/curriculum.md)

## Adventure experiences

Classic, Star Explorer and Grow Club remain available. Eight additional experiences can be selected by the parent in Parent progress > Study plan & theme > Dashboard experience: Treasure Voyage, Racing Circuit, Blockcraft, Space Command, Cyber Mission, Enchanted Library, Time Machine Explorer and Secret Agent Mission. All use the existing six-subject curriculum, ordinary lesson navigation, mascot settings, study timer, guest learning and signed-in reporting. The new home-screen percentages use recorded curriculum milestones; the parent/learner account charts use lifetime coverage and retain the separate date-filtered activity chart. Guests see this browser's records only; sign in to the same account on each device to combine recorded activity. These are presentation themes, not alternative curricula. Shared-setting authorization in the live Firebase service still requires confirmation; a simulated backend verified propagation to a second signed-in browser.


## Install Hamdaan as an app

Open the published Mission Control in Chrome/Edge or Safari and choose **Install Hamdaan app** at the bottom of the screen. Android and desktop supported browsers can install the progressive web app; iPad and iPhone use Safari’s Add to Home Screen. The installed shell runs the same six subjects, themes and Firebase account system in the existing GitHub Pages origin. No separate curriculum or storage namespace is introduced. The worker deliberately keeps lessons and accounts network-first and only caches the static connection-help page; it does not cache account records or promise offline lessons. Apple home-screen browser storage and Google login behavior should be checked on the actual device.


## Robux Challenge

The verified learner account enabled for parent session reporting opens with 15 days credited from the original 100-day agreement (85 one-hour study days left as of 1 January 2027). The challenge reads the same dated, combined account progress reports as Results, so separate sessions and subjects contribute together. Calendar dates qualify once; extra time on one day does not qualify other dates. The child may request 1, 2, 3 or 4 hours per day (85, 60, 40 or 30 qualifying days at the starting point). Changes approved in Parent progress take effect the next day and preserve the fraction of the remaining challenge already earned; the reward is checked and awarded by the parent, never automatically purchased.

Parent controls use the existing verified administrator interface and per-account Firestore progress document. Learner requests and parent agreement updates are separate fields. A denied write is reported rather than changing the plan locally. Live Firebase rules must be verified before treating the UI restriction as a server-enforced anti-tamper boundary. Account study records measure tracked time, not comprehension; simultaneous device sessions can overlap. The report history retains up to 365 recorded dates per browser, so very old or removed data cannot be inferred.

Run `node audit-tests/robux-challenge-regression.mjs` and `node audit-tests/robux-approval-regression.mjs` for the countdown and simulated approval regressions.
