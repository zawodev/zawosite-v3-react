# zawosite

The owner's hobby website: a hub hosting the owner's own games for the owner and friends, open to anyone on the internet, non-commercial.

## Language

### Games

**Hub**:
The site as a whole: the catalog of the owner's Games and everything around them (Users, Roles, Friends).
_Avoid_: portal, launcher, website (when the catalog is meant)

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

### People and access

**Visitor**:
A person using the Hub without signing in.
_Avoid_: guest, anonymous user

**User**:
A person with a Hub account, created by signing in through a Sign-in Provider; the Hub stores no passwords.
_Avoid_: account, member, player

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
