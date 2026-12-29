# Hamdaan

Mission Control for Islamic Studies, Urdu, Math Explorer, Pakistan Adventure, Science, and English (WordQuest).

[Open Mission Control](https://gemvera1.github.io/Hamdaan/)

The site is published from the docs folder through GitHub Pages. Sign-in uses the existing Firebase web project. Guest records stay in the guest namespace on the current browser. Signed-in accounts keep private browser-local lesson state and submit bounded progress summaries to Firebase; account reports combine recorded device activity, not full lesson state. Backend authorization and retention need independent verification before claiming child-privacy compliance.

Urdu and Science ship with compiled CSS. The subject sites and dashboard are served from this repository.


[English WordQuest curriculum and coverage guide](docs/english/curriculum.md)

## Adventure experiences

Classic, Star Explorer and Grow Club remain available. Eight additional experiences can be selected by the parent in Parent progress > Study plan & theme > Dashboard experience: Treasure Voyage, Racing Circuit, Blockcraft, Space Command, Cyber Mission, Enchanted Library, Time Machine Explorer and Secret Agent Mission. All use the existing six-subject curriculum, ordinary lesson navigation, mascot settings, study timer, guest learning and signed-in reporting. The new home-screen percentages use recorded curriculum milestones; the parent/learner account charts use lifetime coverage and retain the separate date-filtered activity chart. Guests see this browser's records only; sign in to the same account on each device to combine recorded activity. These are presentation themes, not alternative curricula. Shared-setting authorization in the live Firebase service still requires confirmation; a simulated backend verified propagation to a second signed-in browser.
