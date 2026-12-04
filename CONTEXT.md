# zawosite

The owner's hobby website: a hub hosting the owner's own games for the owner and friends, open to anyone on the internet, non-commercial.

## Language

### Games

**Hub**:
The site as a whole: the catalog of the owner's Games and everything around them (Users, Roles, Friends).
_Avoid_: portal, launcher, website (when the catalog is meant)

**Hub Language**:
One of the two languages the Hub is shown in, English or Polish; anything without a Polish version is shown in English.
_Avoid_: locale, translation

**Game**:
A title made by the owner, listed in the Hub and played in the browser.
_Avoid_: project, app, program

**Game Build**:
One exported, playable web version of a Game (Godot, Unity or Phaser export).
_Avoid_: export, release, version

**Online Game**:
A Game whose play needs a Game Server; every other Game is offline and runs entirely in the browser.
_Avoid_: multiplayer game

**In Development**:
A Game that still receives new Game Builds; every other Game keeps its last Game Build as it is. Says nothing about who sees the Game: that is decided by Roles alone.
_Avoid_: active, archived

**Game Server**:
The authoritative server process of one Online Game, separate from the Hub's own backend.
_Avoid_: microservice, game backend

**Publishing**:
Making a Game Build the one the Hub serves for its Game, which replaces the previous Game Build; publishing a Game Build for a Game the Hub does not know yet adds that Game. Only the current Game Build's files are kept; every earlier Game Build remains only as a record of its version and publish date.
_Avoid_: upload, deploy, release

**Tag**:
A label from a shared list that the owner attaches to a Game; it can say anything about the Game, such as card game, MMO or RPG, and a Game has any number of Tags. On a Game tile, Featured Game and In Development are drawn in the same shape, but they come from the Game itself, not from its Tags.
_Avoid_: genre, category

**Control**:
One input from a fixed list defined by the Hub, such as WASD, arrow keys, mouse or touch; a Game lists the Controls it uses, not what they do.
_Avoid_: input, keybinding, controls hint

**Game Language**:
A language a Game's own interface is shown in; a Game without text has none. Unrelated to the Hub Language the person chose.
_Avoid_: language tag, locale

**Home**:
The Hub's landing page. For now it shows the Featured Games; other content can join them later. The full list of Games is the catalog, a separate page.
_Avoid_: landing page, index, dashboard

**Featured Games**:
The owner's ordered list of recommended Games shown on Home: the first one the person can see fills the large tile, the next four fill the small tiles, and the most recently published Games fill any tile the list leaves empty.
_Avoid_: promoted games, top games

**Featured Game**:
The Game in Home's large tile: the first of the Featured Games that the person can see.
_Avoid_: promoted game, highlight

### People and access

**Visitor**:
A person using the Hub without signing in.
_Avoid_: guest, anonymous user

**User**:
A person with a Hub account, created by signing in through a Sign-in Provider; the Hub stores no passwords.
_Avoid_: account, member, player

**Game Token**:
A short-lived pass that lets a Game act for one signed-in User in that Game alone, given to the Game by the Hub; the Game never holds the User's sign-in itself. Only Games that talk to the Hub as a User ask for one.
_Avoid_: session, auth token, access token

**Sign-in Provider**:
An external identity service a User signs in with: Google or Discord.
_Avoid_: OAuth app, social login

**Admin**:
A User holding the built-in Admin role, which sees every Game and Section regardless of Roles and manages Users and Roles.
_Avoid_: owner, moderator

**Role**:
A label an Admin assigns both to Users and to Games and Sections; a person sees a Game or Section when they hold at least one of the Roles assigned to it.
_Avoid_: group, rank, permission

**Default Role**:
The built-in Role every person holds, Visitors included; assigning it to a Game makes the Game visible to everyone.
_Avoid_: public, guest role

**Section**:
A top-level area of the Hub, such as the Game catalog or an about page.
_Avoid_: tab, page

**Friend**:
Another User linked to a User by a mutual relationship managed in the Hub; Games read it, for example to invite Friends to a lobby.
_Avoid_: contact, connection
