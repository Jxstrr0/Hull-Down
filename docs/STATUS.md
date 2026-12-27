# Hull Down: status

Newest first. One line per PR, plus anything waiting on Kelbo.

## Waiting on Kelbo

- **Nobody wins the 2016 tender unless you do (1.16.4.0).** Your rule of 26 December 2026: a tank that fails the armour trial can't win. It holds for the rival bureaus too, and in 2016 none of theirs held the roof bomblets on any seed tried, so when yours fails as well the army adopts none. I checked that a legal tank can hold every round of that trial (47 t, inside the 48 t limit). In `npm run sim` the first bureaus tie in 1981 and the armour-first one wins more of the scout car and anti-aircraft tenders; it still says Balanced. Yours to decide: leave it, or have the rivals armour their roofs in 2016, which means changing their numbers.
- **Continue leaves the sandbox (1.16.4.0).** The big button on the start screen now switches the sandbox off, as it does the challenge of the day. Say if you would rather it stayed in the sandbox and said so.

- **Page policy trial (1.8.6.3).** Your pick: try the policy on Hull Down first. It is in and nothing was refused in testing. Yours to decide: whether the other eight games without one get the same. I chose: the policy is written at build time, so `npm run dev` has none; one new rule comes with it (below, and in `CLAUDE.md`): a new outside address, or a new kind of file the page loads, must be added to `scripts/page-policy.mjs`.

- **Export desk selling the new vehicles (1.8.0.0 onward).** Your picks: new customers abroad, one for each new kind of vehicle, with needs that suit it, beside the three tank buyers; all four new kinds can be sold (the infantry fighting vehicle, the self-propelled gun, the scout car and the anti-aircraft gun vehicle); and every customer tries what it buys on the same endurance run on its own ground. Step 1, each customer buys one kind (1.8.0.0), is in. I chose: a tank destroyer counts as a tank. Dahrat, Ilandu and Tolmar buy tanks only, so the desk no longer offers them a carrier, gun or car, even one that meets their needs; under each customer it now says what it buys, lists only those, and says so when the bureau has none in service. Orders already signed stay as they are. Step 2, four new customers (1.8.1.0), is in, so both steps are done. I chose, as working names for you to confirm: the Republic of Ekunde (jungle) buys infantry fighting vehicles, 90 of them, and wants eight soldiers in the back, ground pressure of 0.75 or less and Kr 2.0M or less; the Principality of Orvenn (mountain) buys 36 self-propelled guns of 32 t or less with 24 hp/t or more, at Kr 2.4M or less; the Federation of Zamuri (desert) buys 70 scout cars with heavy-duty cooling and 1,200 km of range, at Kr 2.2M or less; the Sultanate of Qasirah (desert) buys 30 anti-aircraft gun vehicles with heavy-duty cooling that do 70 km/h, at Kr 2.6M or less. No winning bid suits any of them as built, so each needs a version reworked for it: for Ekunde two more soldiers with the smaller diesel and less fuel; for Orvenn the big engine; for Zamuri and Qasirah the heavy-duty cooling. A tracked anti-aircraft vehicle is too slow for Qasirah. I left out a thermal sight for Zamuri: the ministry never licenses a part the bureau researched, so nobody could have sold one. Fees are smaller than the tank buyers' (about Kr 2M to 5M against Kr 9M for Dahrat), as the orders are smaller. You kept the names (1.8.2.0). Please try selling one, and tell me if the needs feel right.

- **Anti-aircraft gun vehicle (1.7.0.0 onward).** Your picks: an anti-aircraft gun vehicle next; its tender in 2012, between the self-propelled gun of 2008 and the tank of 2016, with generation two parts; a twin 35 mm cannon with its own search radar; a new air defence trial (fast jets, pop-up helicopters and slow small drones crossing the range, marked on how many come down before a line and on reaction time); tracks or wheels, both allowed. Step 1, the twin 35 mm cannon and the search radar (1.7.0.0), is in. I chose: the gun is 1.8 t and 260,000 kr (the 30 mm is 0.9 t and 110,000 kr) on a 1,700 mm ring, so it still fits the light hull; fed from belts, so no loader is needed; each round carried is a burst of eight, four from each barrel, fired every second and a half; two bursts, a hard-cored one that goes through 85 mm and a high-explosive one, no use against a tank. The radar is its own part, a switch on the fire control tab, so you can leave it off to save weight and money and see what that costs in the trial: 0.9 t, 420,000 kr, a little less reliable, and it draws 6 kW, which the engine's generator covers alone but not with an unmanned turret too (that needs the auxiliary power unit). The switch shows only once the twin cannon is fitted; on any other gun it earns a warning. On the blueprint the twin shows two barrels from above and from the front, and the radar a dish on a mast at the back of the turret; both are on the range in 3D too, and each has its own sketch. "Radar" is in the glossary. No tender takes 35 mm yet, so the design office hides it except in the sandbox with no limits. Step 2, the air defence trial (1.7.1.0), is in. I chose: six raiders one after another, two each of fast jets (seen by the radar 15 km out, by eye only at 4 km once they clear the trees, and gone in seconds), helicopters (pop up 3.2 km off and hover 22 s to aim their missile) and small drones (slow, but the eye finds them only at 1.2 km and they are hard to hit). The gun opens fire at 4 km (2 km for a drone), a burst every second and a half, each round carried being one burst. The marks: at least four of six brought down before their line, and on average no more than 6 s from a raider coming within range to the first burst. With the radar and the digital computer it passes almost every time (about 5 of 6 down, 2 s to react); without the radar it never passes, as the crew see a jet only when it is nearly on them (15 s); a mechanical computer cannot lead a jet and brings down about 3; and 20 rounds runs dry halfway. The trial runs on the proving ground only for an anti-aircraft gun, with its own card in the report: each raider told in turn, with fix buttons for the radar, the rounds and the computer. Step 3, the 2012 tender in the career (1.7.2.0), is in. I chose: it comes after the self-propelled gun of 2008 and before the tank of 2016; only 35 mm is accepted, on tracks or wheels; 38 t and Kr 3.6M at most; generation two parts. It is judged on the air defence trial in place of the tank shoots, the loading drill and the berm, and there are no duels. It keeps to the roads behind the tanks, so like the scout car it is asked only through the mud, not the trench, step or slope; that is what lets wheels compete. Its armour need only keep out a carrier's cannon at long range (as for the scout car); against a cannon close in, a wheeled vehicle came out too heavy for the mud. Tracks are the forgiving choice; a careful wheeled design with a thin hull and a thicker turret front scores a little higher (about 77 against 72). Firepower counts 45, cost 20, mobility and reliability 15 each, protection 5; firepower comes 70 % from raiders brought down and 30 % from how quickly it opens fire. On wheels on this tender there is no spot and report. The chief engineer warns of too few brought down or a slow reaction, pointing at the radar, then the computer, then the rounds. Rivals for now build their carrier with the radar (about 60 marks); proper rival designs are step 4. Not used for the challenge of the day. Saves from before move on: a career at the tank of 2016 stays there. Step 4, rival anti-aircraft vehicles (1.7.3.0), is in. I chose: the heavy bureau builds on tracks with the medium hull, the radar and the electronic computer; the light bureau goes cheap on eight wheels and leaves the radar off to save money, until its first trial teaches it otherwise; the firepower bureau goes on eight wheels with the radar, the laser and the digital computer, and the most rounds. Each learns from the air defence trial: the radar if the raiders were found too late by eye, then a better computer, and 20 more rounds (up to the office's 60) if the belts ran dry; a vehicle on wheels bogged in the mud fits more wheels first. To let tracked rivals pass, the tender now asks 50 km/h top speed, as for the self-propelled gun, rather than a tank's 55: the gearbox a 34 t vehicle takes is geared to 50. In the balance check the light bureau wins this tender 22 times in 24 and the firepower bureau twice; the heavy bureau on tracks scores about 66 and never wins. Light also wins the scout car tender most times; the overall check still passes. A good player design scores 72 to 77 and the winning rival about 80, so it is a hard tender. You chose to leave it as it is, with wheels winning. Step 5, the replay (1.7.4.0), is in, so all five steps are done: Watch the raid under the Air defence card. I chose: two maps from above with the vehicle at the foot, one out to 15 km and one out to 4.5 km; each raider in turn, a jet a dart, a helicopter a disc under its rotor, a drone a diamond, dashed until found and solid after; on the far map the radar's sweep and a dashed ring for how far out the radar, or without it the crew's eyes, can find that raider; on the near map a dashed ring where the gun opens fire and a dotted one for the raider's line, a dashed line out to the raider for each burst, a cross when it comes down and a ! when it gets through. It plays six times faster, about a minute with the radar; each raider is held a few seconds at its end. Next: the export desk selling the new vehicles. Please try the 2012 tender and the twin and the radar, and tell me if they feel right.

- **Wheeled scout car (1.6.0.0 onward).** Your picks: a wheeled scout car next, then an anti-aircraft gun vehicle, then the export desk selling the new vehicles. For the scout car: its tender in 2004, between 2001 and 2008, with generation two parts; a new spot-and-report trial in place of the tank duels; four, six or eight wheels as a design choice; and only the 30 mm cannon. Step 1, wheels (1.6.0.0), is in: a Tracks or wheels row on the Running gear tab, offered only in the sandbox until the 2004 tender comes. I chose: every wheel is driven and has its own spring, of the suspension you pick; each tyre carries 3.8 t, so four wheels take about 15 t, six about 23 and eight about 30; wheels are geared half again as fast as tracks (75 km/h on the 38 t gearbox against 50) and use 0.7 of the fuel; on a road they roll with half the drag, off it a little more than tracks, and in mud they sink, as they press two or three times as hard on the ground; four wheels cross only a ditch (0.5 m on the light hull), eight about 1.7 m, and wheels mount a step of about half a metre; tyres seldom fail. With wheels fitted the road wheels, track width and skirts rows go away, and the blueprint draws a wheel under each axle. Step 2, wheels at the trials (1.6.1.0), is in: the 3D range draws each wheel as a tyre with a rim and hub cap, turning as the car drives, and the reports talk of tyres sinking, slipping and bursting, and of a wheel hit by a round. When a car sticks in the mud or overloads its tyres, the Fix button and the chief engineer send you to Tracks or wheels (more wheels) rather than track width. I also stopped an overloaded suspension sagging the belly below the ground, which a 40 t hull on four wheels showed as "-39 cm off the ground". Step 3, spot and report (1.6.2.0), is in: every design on wheels now gets a Spot and report card in the range report. The car drives 33 km of road and open country to three lookout points and home. At each lookout two vehicles are hidden 1.4 to 3.2 km off; the commander searches for up to 3 minutes, and the car drives on as soon as it has found both. I chose: the marks are 50 minutes, five of the six found, and none of them seeing the car first; the commander's own sight finds them in 0.6 of the time, and a thermal sight in 0.4, as an engine's heat shows through scrub and nets; a hidden vehicle notices the car sooner the more of it shows over a crest (the height the berm test measures, times about half its width), and the further off it is the longer both take. With these numbers a light car on six wheels gets round in about 43 minutes, and passes about six times in ten with plain sights, eight with the commander's sight and nine with a thermal sight too; a tracked car takes about an hour and fails on time. Step 4, the tender (1.6.3.0), is in: it comes in 2004, between the tank of 2001 and the self-propelled gun of 2008, and refuses tracks. I chose: 20 t and 2.4 million kr at most; armour that keeps out a carrier's cannon at 2 to 2.5 km; weights of mobility 30, firepower 30, cost 20, reliability 15 and protection 5; firepower scored 0.7 on what it found and 0.3 on not being seen first; and of the obstacles only the mud pit asked for, because no car on wheels can bridge the trench, mount the 0.8 m step or grip the 30° slope. Those three are still run, and the report says they count neither way. Step 5, rivals (1.6.4.0), is in: each bureau now designs its own scout car in place of an eight-wheeled carrier. I chose: heavy builds a medium eight-wheeler with the big engine up to 20 t and plain sights; light a small six-wheeler with the low turret and the commander's sight at about 15 t; firepower a light eight-wheeler with the commander's and a thermal sight. The light bureau's car wins about 23 tenders in 24 in the balance check, as the cheapest and quickest round, with heavy close behind; overall the bureaus stay balanced. Step 6, the replay (1.6.5.0), is in: Watch the patrol under the Spot and report card. I chose: two maps side by side, the route from above with the car going round the lookouts, and the view from the lookout with range rings, the commander's search sweeping, and each hidden vehicle a dashed box until found and solid after, with a ! and a line back to the car when one sees it. The drives are a time-lapse (five seconds each) and the watches play eight times faster, so the whole patrol takes about a minute and a half to watch. That finishes the scout car; next is the anti-aircraft gun vehicle.

- **Infantry fighting vehicle (1.5.0.0 onward).** Your picks: an infantry fighting vehicle next; its tender in 1996, between 1991 and 2001, with generation one parts; the troops in a compartment at the back; and a new trial, carrying a squad and covering it with the cannon, in place of the tank duels. Step 1, the 30 mm cannon (1.5.0.0), is in. I chose: 0.9 t and 110,000 kr (the lightest tank gun is 1.9 t and 150,000 kr); a 1,400 mm ring, so it fits the light hull; fed from a belt that holds every round, so no loader is needed, and an autoloader only earns a warning; in an unmanned turret it needs no autoloader either. Each round carried is a burst of five shells, fired every two seconds, so the 20 to 60 rounds a design carries are 100 to 300 shells. Two bursts: a hard-cored one that goes through 70 mm, and a high-explosive one. On the blueprint a short barrel's tap area reaches out ahead of the nose so it can still be tapped. The gun sounds like an 85 mm gun rather than squeaking. No tender takes 30 mm yet, so the design office hides it except in the sandbox with no limits. Step 2, the troop compartment (1.5.1.0), is in: Troops carried, on the Crew tab, from nought to eight, at least four if any. I chose: each soldier sits on a bench and takes 0.35 m³ (a crewman at his station takes 0.9), 0.12 t and 1,500 kr, and the rear door adds 0.1 m³, 0.5 t and 12,000 kr. So a medium hull takes six with room to spare, or eight with the smaller diesel and 600 L of fuel, and a light hull has no room for a squad at all. With soldiers aboard the engine has to go in front, and the racks and fuel become strips along the walls. The cutaway shows them seated in the back. A round through the compartment puts soldiers out of action, a new result ranked between "cannot move" and "crew out of action". Step 3, the squad trial (1.5.2.0), is in: any design with soldiers aboard gets a Squad drop card in the range report. It drives 4 km to a drop point, lets the squad out of the rear door, then has 60 s to put four targets out of action, 400 to 1,300 m off: a dug-in machine gun, a gun pit, a lorry and a scout car. The marks: six soldiers, the last one out within 600 s, and all four targets down. I chose: the crew is fresh (it is the morning's first test), switching to the next target takes half as long as finding the first, and two of the targets take two hits. With these numbers the 30 mm cannon with a laser rangefinder and electronic computer passes every time; with basic fire control it passes most times; a 125 mm tank gun loads too slowly and fails the cover every time. Step 4, the 1996 tender (1.5.3.0), is in: a career now goes from the tank destroyer of 1991 to an infantry fighting vehicle in 1996, then on to the tank of 2001. It is judged on the drive, the endurance run, the armour and the squad drop; the tank shoots, the drill and the berm do not count, and there are no duels. I chose: only the 30 mm cannon is accepted; 34 t at most (a tank may weigh 44) and Kr 2.6M a vehicle; the armour must keep out another carrier's cannon on the front and both sides, and the tank rounds and the infantry's rocket are fired for the record; it must get to 50 km/h, as a tank must; firepower and mobility count 25 each, cost 20, protection and reliability 15 each; firepower comes all from the squad drop (targets put down, and how soon the last went down). A medium hull with six soldiers, the cannon, a laser and an electronic computer, and thin armour with 55 to 65 mm on the sides passes every test at about 32 t. The chief engineer now warns about too few soldiers, a slow drop and targets left standing. Careers saved at 2001 or later move on one place, so nobody's career jumps back. Step 5, rivals bid infantry fighting vehicles (1.5.4.0), is in: each bureau now builds a carrier its own way, always with six soldiers, the engine in front and no tiles. The heavy bureau builds to the last tonne with plain sights; the light one is cheap and quick, with the small engine, the low turret and thin plate; the firepower one fits the laser and the electronic computer and carries the most rounds, and costs the most. Their armour leans to the sides of the troop compartment. They mostly pass four or five of the five tests; in the balance check the heavy bureau leads 1996, with the light one close behind. I lowered the speed mark to 50 km/h: the rivals fit the lightest gearbox for the weight, which tops out at 50. Step 6, a replay of the squad drop (1.5.5.0), is in, so all six steps are done. Under the Squad drop card, Watch the drop plays it back four times faster than it ran: a map from above with the soldiers running out of the back, tracer going out to each target and each one crossed out as it goes down, and the gunner's sight beside it showing where each round on the target fell. I chose: it starts at the halt, as the drive is only a straight run; it stops a few seconds after the last round when the gun finishes early, or at the end of the minute otherwise. Please try the 1996 tender, and tell me if 34 t and Kr 2.6M feel right and whether the rivals are about as hard to beat as on other tenders.

- **Self-propelled gun (1.4.0.0 onward).** Your picks: a self-propelled gun next; its tender in 2008, between 2001 and 2016, with generation two parts; and a new fire mission trial in place of the tank duels and armour-piercing shoots. Step 1, the howitzer (1.4.0.0), is in. I chose: a 155 mm howitzer that reaches 22 km (tank guns reach 5 to 7); 3.8 t and 340,000 kr (the 125 mm is 2.5 t and 240,000 kr); 4 rounds a minute with a loader; a 2,350 mm ring, so a turret fits only on the heavy hull and a casemate on any hull; two shells for shooting straight at a tank, both slow and loose. No tender takes 155 mm yet, so the design office hides it except in the sandbox with no limits. Step 2, the fire mission (1.4.1.0), is in. I chose: grids at 11, 15 and 19 km; getting into action takes 60 s; the fire data takes 90 s by hand, 50 with the mechanical computer, 25 with the electronic and 10 with the digital; the first round on each grid is off by up to about 30 m a kilometre with no computer, less with one, and the rest land closer once the observer has corrected it; a longer barrel reaches further; a casemate turns the whole vehicle to each grid. Marks until the tender sets its own: first round in 120 s, 3 rounds a minute, 80 m off on average. On my checks the electronic or digital computer passes, the mechanical does not, and an autoloader fires about 7 rounds a minute against a loader's 3. Step 3, the 2008 tender (1.4.2.0), is in. I chose: the army weighs firepower 40, reliability 20, cost 20, mobility 15, protection 5; 4.5 million kr a gun at most; a 35 million kr grant; marks of first round in 110 s, 4 rounds a minute and 70 m off; a slower drive than a tank (12 s sprint, 50 km/h); armour only against a raiding carrier's cannon; no Accord tanks to duel, and no exercise against tanks once in service. The rival bureaus already put in legal howitzer bids that pass the fire mission; on the balance check the gunnery bureau leads this tender. Step 4, rivals bid self-propelled guns (1.4.3.0), is in. I chose: each bureau has its own way of building one. The heavy bureau keeps a turret and the electronic computer and builds to 85% of the weight limit. The light bureau goes cheapest, with a casemate, a loader and the mechanical computer at 60%. The gunnery bureau fits a casemate, the carousel and the digital computer at 80%. All three move armour from the front to the sides, where a raiding carrier's cannon would come from. They learn from the fire mission: a late or wide first round brings a better computer, a slow rate a quicker way to load. The chief engineer now talks about the fire mission and says nothing about the tank shoots, the drill or the berm. On the balance check the gunnery bureau still leads 2008, with the other two closer behind. Step 5, a replay of the fire mission (1.4.4.0), is in, so all five steps are done. Next: your playtest of the 2008 tender, and what you want after the self-propelled gun.

- **Tank destroyer (1.3.0.0 onward).** Your picks: a tank destroyer first, as a career tender, in small PRs, with me making the smaller calls. Step 1, the casemate (1.3.0.0), is in. I chose: it is a turret shape, not a new hull, so every other part works as before; 0.45 t and 120,000 kr against the cast dome's 0.7 t and 180,000 kr; its front plate leans back 60°; the gun needs 70% of the ring it would in a turret; the gunner takes 1.6 times as long to lay on each new target; the gun swings 12° each way, and in battle the gun stops at that, as the hull does not turn to aim yet. The carousel autoloader still needs its 2,000 mm ring, so the small mount pays off with a hand loader or a bustle loader. The casemate is hidden in the career until a tank destroyer tender comes (next PR), and open in the sandbox. Your pick for the tender: 1991, between the first tender and 2001. It is in (1.3.1.0). I chose: generation one parts and the Pact's 44 t bridges as before; a cost ceiling of 2.8 million kr (the first tender's is 3.2); the army weighs firepower 40, cost 25, mobility 15, protection 10, reliability 10; the Warden and the Palisade to duel; a grant of 18 million kr and two revisions for each rival; and the first shot at a halted target may take 26 s rather than 22, as a tank destroyer waits with its hull already pointed. A casemate is allowed, not required. On my checks a casemate with the carousel scores about 64 against the same tank with a turret at about 62, and the best rival about 57; Careers saved before this go on from where they were (a career on the 2001 tender stays on it), with the same trial luck. The challenge of the day never uses this tender, so the days are as they were. Step 3, rivals that bid casemates, is in (1.3.2.0). I chose: the light and the gunnery bureau bid casemates on the 1991 tender; the heavy bureau keeps an armoured turret, true to its way; a rival in a casemate keeps it whatever its trials teach it. In 1991 the light bureau goes from about 50 to 53 marks and the gunnery bureau from about 54 to 56, with the heavy bureau still just ahead at about 57. Step 4, your pick, is in (1.3.3.0): in battle a casemate tank swings its whole hull round on the spot, at 30° a second, to bring its gun onto a target outside its 12° swing. In the open it turns to face the target; behind a ridge only as far as it must. On the move it cannot turn off its way, so a careful platoon stops to turn and a fast one holds its fire until the target comes into its arc. Battles between turret tanks come out exactly as before. On my checks the casemate does about as well as the same tank with a turret under careful orders, and worse under fast ones.

- **Tank kit (1.2.8.0 onward).** Your picks: block out the trial tank kit in Blender in this session (no Higgsfield), grey renders first; keep the full detail, about 5,000 triangles a tank; round 2 with a less boxy hull and turrets with more character, then put it in the game. All four steps are in: the kit file (1.2.8.0), the running gear (1.2.9.0), the turrets (1.2.10.0) and the hull (1.2.11.0). I split the last step in two to keep each PR small. I chose: one file for the whole kit (about 120 KB, cached with the game); the hull is not a piece, the game will keep building it from your design's measurements, with the new bevelled sponsons; the track links are left out for now (a painted texture later, to save triangles). For the running gear I chose: the sprocket goes at whichever end the engine is, three return rollers a side for every design, and if the kit cannot load the old simple wheels stand in. For the turrets I chose: the gun sits where each kit turret carries it (the unmanned one high in its cradle), not quite where the blueprint draws it; the sight head stands on the other side of the roof from the cupola. For the hull I chose: the sponsons cover the tracks on every design (the old flat track guards are gone). Your later picks: kit tiles in place of the plain tile blocks (in, 1.2.12.0: I kept two panels across the glacis and one on each other face, to stay near the budget); skirts as a new running-gear design option, with a little weight, cost and lower-side protection, drawn only when fitted (in, 1.2.13.0). I chose: 0.6 t and 25,000 kr; they count at trials only, not on the protection map; the rivals do not fit them yet; the sketch is drawn by a small script, not Blender, as Blender could not be installed in this session. The tank kit work is done. Your next pick: skirts follow-ups. On the blueprint (1.2.14.0): I chose to show the wheels behind the skirts as dashed hidden lines, as a drawing office would, and left the width figure as the hull's own width, without the skirts. Rivals (1.2.15.0): the rockets at the hull side are fired for the record and never fail a tender, so the bureaus could not learn skirts from a trial; I made skirts a part each bureau takes up by generation instead, like its other new parts (heavy from 2001, gunnery from 2016, light never). The skirts follow-ups are done. Your next pick: track links (1.2.16.0), painted on, no extra triangles. I chose: bare steel on every paint scheme and every tank, rivals included; each link as long as the blueprint draws it (16 cm), with a dark gap, a pin and a guide horn down the middle; the picture is made by the game from a few numbers, so there is no file to fetch, and both tracks are one extra piece to draw. Your next pick: moving tracks (1.2.17.0). I chose: the links run at the tank's own pace, backwards when it backs up, still when it stands; past a steady crawl (0.4 of a link a frame) they go no faster, so a fast run or the endurance time-lapse never makes them flicker or seem to run backwards, as wheels do on film. Your next pick: turning wheels (1.2.18.0). I chose: every wheel turns, road wheels, sprocket, idler and return rollers, each at its own size's pace, so they keep step with the links and share their steady crawl; the wheels are now painted the plain base colour rather than the camouflage, as they are turned apart from the hull. Your next pick: track wear and mud (1.2.19.0). I chose: mud only, a brown laid over the tracks, wheels and lower hull, strongest at the bottom and fading out a little above the track tops; the turret stays clean, and the links and camouflage still show faintly through. How much: none on the acceleration strip or the firing range; a little on the obstacle course, much more once through its mud pit; on the endurance run it builds up with the distance, slowly on the road and faster on the earth tracks, hills and rough ground; in battle a set amount for each ground, as the tanks have come across the fields. No wear on the metal for now. Your next pick: camouflage back on the wheels (1.2.20.0): the pattern is laid on the wheels as on the hull and turns with them; the rubber stays dark. Your next pick: dust and spray (1.2.21.0): small puffs behind a moving tank, thicker and darker in the mud pit, and earth thrown up by tanks in battle. Your next picks, one at a time: exhaust smoke (1.2.22.0): a grey wisp from the engine deck, a dark plume when the tank pulls away or climbs; then wear on the metal (1.2.23.0): the paint on the hull and turret rubs through to bare steel in patches, a little on a trial tank, more over an endurance run; then gun recoil (1.2.24.0): the barrel snaps back when it fires and runs out again, and the hull rocks with the kick. Your next picks, one at a time: track marks (1.2.25.0): dark ruts under the tracks that narrow away; then muzzle blast dust (1.2.26.0): a ring of dust thrown up off the ground under the muzzle when a tank fires, drifting out and settling, on the firing range and in battle; then hit sparks (1.2.27.0): a spray of hot sparks thrown back off the plate where a round strikes, most when it bounces off, fewer when it goes through, falling and cooling from white to orange in half a second; the strike flash now sits where the round struck rather than in the middle of the tank, and turns with the turret. I split your pick: dents and scorch marks (1.2.28.0): where a round strikes, the paint is blackened in a soft patch that stays for the rest of the battle, with a bright gouge of bare steel at its heart where the round bounced off, or a dark hole where it went in; they move with the tank and turn with the turret; the last eight on the hull and eight on the turret show; no extra triangles, they are painted on in the tank's own shader. I chose to draw the dent as that bright gouge rather than bending the armour, which would cost triangles the battle does not have. Your last pick: engine sound (1.2.29.0): a real recording now, "Engine-loop heavy vehicle/tank" by Nayckron (from a car engine loop by qubodup), CC BY 3.0, from OpenGameArt, credited in the game's credits and in CREDITS.md. It loops under the old synth engine, which is turned well down; it plays faster as the engine works harder and drops back at each gear change, a multi-fuel engine a little slower and rougher, a bigger engine lower; a gas turbine keeps its synth whine and rush of air over it, as I found no free turbine recording that fits. The picks from this round are all in. Your next picks, one at a time, then back to the plan: track sound (1.2.30.0): the tracks are a real recording too, a winch's ratchet, "Chain winch sounds" by bart (CC0, OpenGameArt), credited; it loops under the synth clatter, turned down, and plays faster with speed so its clicks keep step with the links, within limits so it never drones or chatters; turbine recording (1.2.31.0): a gas turbine now has its own recording, a low steady roar, "Rocket Engine" by theMinesAreShakin (CC0, OpenGameArt), credited; it plays faster as the turbine spools up, with the synth whine kept over it; the diesel and multi-fuel engines keep their recording; then smoke on burning wrecks (1.2.32.0): a column of smoke now rises off every tank put out of the fight, puff after puff, swelling as it climbs about 15 m and leaning over in the wind; black where the tank blew up or burned, grey where it only stopped. It is worked out from when the tank went out, so it is the same column when you wind the replay back or on. I chose to drop the three still smoke balls that stood over a wreck before, to pay for it in the phone budget, and to draw each puff with a few triangles, smooth-shaded and rolling as it rises. The picks from this round are all in; next, back to the plan.

- **Blueprint quality (1.2.1.0 to 1.2.7.0).** Your picks from the pitch: all four tiers (detail pass, drawing-office furniture, paper finish, Blender part sketches) and a CC0 paper scan for the grain. Tier 1 came in two PRs: side view (1.2.1.0), then front, top and the cutaway (1.2.2.0). I chose: details follow the parts (the sprocket moves with the engine; no basket on bustle or unmanned turrets); no radio aerial, as it would make the whole drawing smaller on a phone. Tier 2 (1.2.3.0): I left out a drawing scale ("1:50"), as the drawing is sized to the screen and any scale would be wrong; the title strip says Metres instead. Figures are in metres to two places, like the old caption. Tier 3 (1.2.4.0): the grain covers the drawing board only (the strip with the drawing, weight bar and numbers), not the parts list, so text there stays clean; I kept it faint, especially in the Blueprint look, where a strong mottle made the labels look like stickers. Tier 4 (1.2.5.0): Claude installed Blender 4.2 LTS in its own container (not in the game), modelled simple game-level parts in a script (`art/part-sketches.py`) and drew them as ink lines. First batch is the 4 guns and 4 engines; a sketch shows only on the fitted option, under its note, so lists stay short. Kelbo said do them all: the second batch (1.2.6.0) is hull, turret, gun and ammunition parts; the last batch is fire control, powerpack, running gear, crew and protection. "None" options have no sketch.

- **Build screen, Scrapline style (1.1.1.0 to 1.2.0.0).** Your picks from the pitch: Idea A, one row open at a time, descriptions only on the fitted option. Step 1 of 3 is in. I chose: the drawing folds after about a thumb's flick (48 px) and comes back only when you tap Drawing, so it never jumps under your finger; the name, weight bar and numbers stay on screen; held sideways nothing folds. Switches (smoke, sandbox) keep their description, as they have only one option. Step 2: every row starts shut when you open a tab; a jump from Faults or the guide opens the right row; the tapped row stays under your finger when the one above closes. The Armour tab is unchanged for now. Switches (smoke, fire, lining) are rows too, so they take two taps; say if you would rather they switch straight from the row. Step 3: the game opens on the design list with every system shut; the bottom bar's Design button goes back to the system you left open, and a second tap shuts it; Designs moved onto the Saves page, above the save slots; opening Armour unfolds the drawing, because it is the protection map; the bottom bar shows "Design !" while the design has a fault that blocks trials.

- **The ☰ menu (1.1.0.0).** I read "housing setting" as "the menu holds the settings", so Sound and the Paper/Blueprint switch moved off the top bar into the menu; say if you meant something else. Graphics stays on the Trials tab and the menu links to it. Restart is still on the Bureau tab too.

- **Hull Down 1.0 (1.0.0.0).** Bumped to 1.0 as you asked, at the end of stage 18. The cover (an in-game capture since 1.11.0.1) and the card clip are ready in `docs/media/` (1.8.5.0) for when you un-hide the studio listing: `hull-down.jpg` (640×480) and `hull-down@2x.jpg` (1280×960), and `hull-down-card.mp4` (17 s, 640×480, no sound). Putting them on the listing is yours.
- **Launch (0.18.0.0).** Kelbo's answers: 1.0.0.0 at the end of stage 18 without asking again; the cover is made by Kelbo from a prompt Claude wrote; the studio site listing already exists, so no PR there.
- **Challenge screen (0.17.5.0).** I chose: it sits at the top of the Bureau tab, above the sandbox; trials on the Trials tab use the day's pass marks while it is on; the shared text carries no name. Say if you want it somewhere else, or a streak count added.
- **Challenge of the day (0.17.4.0).** I chose: the day changes at midnight on the player's own clock, so two players in different time zones share a challenge by date, not by the hour; every part of that tender's generation is open, as in the sandbox; a rival is now and then thrown out when the day's cost ceiling is tight (about one day in twenty), which I left in as it reads as part of the story. Say if you want any of these changed.
- **Offline (0.17.3.0).** I chose: the home screen line lives at the bottom of the Saves tab, since the game has no menu of its own; the whole game is kept for offline play, the 3D range included (about 1.4 MB on the phone); after a deploy the new version shows on the second open, not the first. Say if you want any of these changed.
- **Tender weights (0.17.2.0).** I chose which tender wants what: 1981 firepower and mobility (it is the night-shooting tender), 2001 armour and firepower as before, 2016 a cheap, reliable tank in numbers. The 2016 roof tests are still there, so a cheap tank must still hold a bomblet. The Type 1 with the night sight fixed still wins the first tender on every seed tried. Say if you would rather the order was different. The light rival still never wins before 2016.
- **Sandbox (0.17.0.0).** I chose: the switch lives at the top of the Bureau page; trials in the sandbox still use the current tender's marks and opponents; the 1980s and 1990s share one choice because their weight limit is the same (44 t). Say if you want the switch somewhere more obvious. Still to come in PR 17: bot designers for balance, offline play and install, challenge of the day.
- **Wind outdoors (0.16.4.0).** Very quiet on purpose, under the engine. Say if you cannot hear it at all on the phone speaker, or if it reads as hiss rather than wind. With this, the sound pass (plan PR 16) is done apart from the range officer voice, which needs your yes on the quote below. Next is plan PR 17 (sandbox, balance, offline).
- **Sound in the office (0.16.3.0).** You asked for every tap to click. The click is deliberately very quiet; the pencil, warning and stamp are louder. Say if the click gets tiresome (it can drop to key moments only) or if any of the four is the wrong sound. Still to come in PR 16: wind outdoors (your pick), then the cue map is complete.
- **Sound in the battles (0.16.2.0).** I chose: you hear the fight from the tank the camera follows (switch camera, switch ears); sounds halve in loudness every 350 m but never vanish; at most four new bangs per picture so a salvo is not a wall of noise. The three new strike sounds (ricochet, held, penetration) are synth only and are first guesses: say if you cannot tell them apart by ear. Still to come in PR 16: the office and ambience.
- **Free recordings** (0.16.1.0): three public-domain (CC0) recordings
  from OpenGameArt are now laid over the synth: a cannon shot for the
  gun, a steel ring for a hit, a thud for a round that falls short. A
  miss stays synth only (I found no free recording of a round going
  by). They add 43 KB, fetched only when sound first starts, and each
  has its line in `CREDITS.md`. I picked them by description and by
  measuring them, not by ear: if one sounds wrong, say which and I
  will swap it or drop back to the synth for that sound.
- **Sound, first slice** (0.16.0.0): the range playbacks now have sound,
  all of it made in the browser with no files. The engine note comes
  from the engine you fitted (a diesel chugs, the multi-fuel is rougher,
  the turbine whines) and rises and falls through the gears; the tracks
  clatter with speed; the gun is lower and longer the bigger the
  calibre; and a hit (the board rings), a miss (the round tears past)
  and a round that falls short (a thud in the ground) each sound
  different. A "Sound on / Sound off" button sits beside Blueprint and
  is remembered. **I cannot hear it from here**, so every level is a
  first guess: tell me what is too loud, too quiet or just wrong and I
  will retune `src/data/audio.ts`. Still to come in PR 16: battles,
  then the office.
- **Range officer voice** (1.8.3.0): in. Twelve lines in the stock
  voice Rolando, one take each, 239 credits. He speaks only during the 3D
  playbacks, and only with the sound on: "Target up" as each target comes
  up (or the jam instead, when the loader jams on that round), "Hit" or
  "Miss" with the way it went as each round lands, "Target not seen" and
  "Target down, no shot fired" for a target that drew no shot, "Cease
  fire" at the end of a shoot, "Range is clear" at the start of a drive,
  and "Breakdown on the lane" at each stop on the endurance run. As you
  asked, I checked the sync: I cut the pauses inside each line (about
  0.4 s down to 0.18 s) so every call fits in the 1.4 s the picture holds
  on a strike and "Target up" ends before the gun fires; a test plays
  every shoot of 42 runs at 60 frames a second and checks each call
  starts within a quarter of a second of its round landing, the right
  call, one line at a time. A line that would start more than 0.6 s late
  is dropped (under 5 % of them). The files are 164 KB; the page asks for
  them only when you first open a 3D view, and the offline cache keeps
  them, like the other sounds. **I cannot hear them from here**: tell me if
  he is too loud, too quiet, or if a line lands wrong. One thing for you
  to check: they are used under ElevenLabs' own terms, which depend on
  your plan; a paid plan allows use in a game.
- **Picture quality** (0.15.3.0): a setting on the Trials tab, Auto,
  High, Medium or Low, as you chose. On Auto the game times each 3D
  playback and steps down a tier if it runs under 40 frames a second
  (straight to Low under 22). It never steps back up by itself; picking
  Auto again starts from High. The last frame rate measured is shown
  under the buttons, so you can read it off your phone and tell me.
  This finishes plan PR 15 as you sliced it. Blender, built in Actions,
  is still open if the code-made shapes look too plain to you.

- **Scenery on the range** (0.15.2.0): the strip, the obstacle course
  and the three shoots now have conifer woods on both sides, low hills
  on the skyline, a range tower by the start and red flags at each end.
  All made in code, about 5,000 triangles at most. The camera side is
  kept clear further out so no tree blocks the view. The endurance run
  and the battles are as they were (the battles already have woods and
  ridges); say if you want those dressed too, or other props (sheds,
  fences, wrecks as hard targets).

- **The paint shop** (0.15.1.0): four schemes to start, picked on the
  Trials tab: Plain green, Sand, Three colour, Winter whitewash. Looks
  only, as you chose: no mark, weight or cost changes, and a repaint is
  not a new revision. The names, the colours and the list itself are my
  working picks; say if you want others (a desert two-tone, a digital
  pattern, a parade finish). The enemy keeps its own tan in battles so
  the two sides never look alike. The office drawings stay ink on paper.

- **The tank on the range** (0.15.0.0): first slice of the art pass. You
  chose: parts made in code first (Blender later if it still looks
  plain), paint as a cosmetic pick, graphics tiers automatic with a
  switch, and the tank first. The tank at the trials and in battles now
  has a track loop with cut corners, a sprocket and idler, track guards,
  an engine grille, a mantlet, a fume extractor, the commander's hatch
  and sight head, smoke launchers, and a different shape for each of the
  five turrets. Reactive tiles show where the design carries them: a
  panel on the glacis, panels hung over the tracks, blocks beside the
  gun and strips along the turret. The turret shapes and all the sizes
  are my picks, in `RENDER.tank`. A tank is at most 1,100 triangles and
  six meshes, so eight still fit on a phone. Say if any turret looks
  wrong against its blueprint. Still to come in PR 15: paint and
  camouflage, the ranges and props, graphics tiers and the frame-rate
  check.
- **The guided first contract** (0.14.2.0): Kelbo chose "guide plus
  gentler rivals". The guide is a card at the top of every tab during
  the first tender: fix the night sight, build the prototype, read the
  report, enter. It follows the career, so it is right after a reload,
  and "Hide the guide" puts it away (it can be brought back). The
  gentler rivals are my pick of how: on the first tender only, the other
  bureaus enter the tank they first drew and make no revisions. A player
  who fits the better night sight and nothing else wins 38 careers in 40
  (it was 8 in 40). The side effect to know about: a player who changes
  nothing now wins about 25 in 40, where it was 2 in 40. From the second
  tender the rivals revise as before. Say if the first tender is now too
  easy, or if any of the guide's wording reads wrong.
- **Active protection and electrical power** (0.13.2.0): a new choice on
  the Crew and protection tab. Soft kill (generation two, research
  Kr 4.0M; 0.25 t, Kr 320,000, draws 4 kW) throws off about half the
  guided missiles and does nothing about rockets. Hard kill (generation
  three, research Kr 9.0M after soft kill; 0.9 t, Kr 1.1M, draws 12 kW)
  shoots down about four in five rockets and missiles, top-attack
  included. Neither touches a round from a gun or a bomblet from a drone,
  so the roof still needs its plate. The tank makes 8 kW from its
  generator and 8 kW more with the auxiliary power unit, so hard kill
  cannot be fitted without the unit: a new fault says so. Readouts shows
  power drawn and made. For now it counts at the armour trial only; duel
  and battle opponents fire gun rounds, which it leaves alone. All
  numbers, and soft kill arriving with the tender of 2001, are my picks
  (the plan says "generations two and three").
- **Roof threats** (0.13.1.0): the range of 2016 fires three new serials.
  A drone bomblet (goes through 70 mm) is dropped on the turret roof and
  the hull roof, and both must hold or the armour test is failed. A
  top-attack missile (280 mm) is fired at the turret roof for the record
  only. The Type 1's roof (20 mm hull, 35 mm turret) lets every bomblet
  through. A composite sandwich on both roofs (10 mm steel, 40 mm layered
  composite, 10 mm steel) holds for about 2.3 t. Tiles alone do not pass,
  because hatches and grilles stay bare, but tiles over a good plate stop
  the missile wherever a tile sits. Nothing passive stops the missile
  everywhere: that is the job of active protection, next. Rival bureaus
  get no new roof parts yet; they thicken a roof that failed, as they do
  any plate. Threat names ("Drone bomblet", "Top-attack missile") and all
  numbers are my picks.
- **The tender of 2016** (0.13.0.0): a third tender, "A tank for a watched
  battlefield", opens after the tender of 2001. Weight limit 48 t (the
  Pact rebuilt its bridges: a new rule I made up, so the roof armour and
  protection systems to come have room), unit cost up to Kr 8.00M, grant
  Kr 60M, protection weighed at 35 in 100. Only the Palisade B is named
  as a threat so far and the trial marks are those of 2001: the
  generation-three parts and threats (active protection, top attack,
  drones, the unmanned turret) arrive in the next slices. Name, brief and
  every number are my picks.
- **Export trials** (0.12.3.0): before it orders, a customer runs twelve
  of the tank over the endurance run on its own ground. Desert: cooling
  manages 85% of its rating. Jungle: the ground pounds the suspension and
  tracks 10% harder. Mountain: the climbs work the engine and transmission
  10% harder. A good trial (about a stop for every three tanks or fewer,
  none towed in) keeps the whole order; a poor one halves it; a bad one
  leaves a quarter. The desk says, before you sell, which parts would be
  worked past their rating there, so a cut order is never a surprise. All
  the numbers are my picks. The trial is a report in words, not a 3D
  scene: say if you want the customer's ground as a watchable trial with
  its own light, which the plan mentions and which would be a bigger job.
  This finishes plan PR 12; next is PR 13, generation three.
- **Export variants** (0.12.2.0): the design on the drawing board can be
  sold to a customer as a version of a tank in service. It keeps the
  tank's hull, turret, gun, loading and running gear (the same line builds
  it) but may change the cooling, fuel, sights, armour and the rest. The
  bureau pays one tank's cost to work it up, then takes the 3% fee. It is
  called by the tank's designation plus a mark: "-D" for Dahrat, "-J" for
  Ilandu, "-M" for Tolmar (so "Model 81-D"). The same ministry rules apply
  as for a plain sale. The marks, the work-up cost and what a version may
  change are my picks. The Export desk card has a button to put a tank in
  service on the drawing board as a starting point.
- **Export sales** (0.12.1.0): a tank in service that suits a customer can
  now be sold from the Export desk card. Each customer orders once. The
  bureau's fee is 3% of the order at the tank's own unit cost (a Kr 2.27M
  tank sold to Dahrat's 120 pays Kr 8.16M) and goes straight into the
  budget; the
  ministry thinks 3 better of the bureau for each sale. The ministry
  refuses the licence in two cases: the tank carries anything the bureau
  researched (digital fire control, thermal sight, layered armour, the
  bureau's own rounds), or the ministry's opinion of the bureau is under
  40. All of these rules and numbers are my picks. The "no research
  abroad" rule is there to give the "simpler sights" variants of the next
  slice a reason; say if you would rather the ministry decided another way.
- **Export customers** (0.12.0.0): the export desk opens on the Bureau tab
  once the army has adopted a tank. Three customers, all working names:
  "Emirate of Dahrat" (desert: heavy-duty cooling, 450 km range, at most
  Kr 2.60M; 120 tanks), "Republic of Ilandu" (jungle: at most 38 t and
  0.82 kg/cm², at most Kr 2.00M; 60 tanks), "Kingdom of Tolmar" (mountain:
  20 hp/t, 7° of gun depression, at most Kr 2.80M; 80 tanks). Names, what
  each asks and the order sizes are my picks. The Type 1 as issued suits
  none of them, on purpose. The desk only reports for now: sales, ministry
  approval, variants and export trials are the next slices.
- **Rivals in the tender of 2001** (0.11.6.0): the three rival bureaus now
  fit generation-two parts there. The heavy bureau takes layered armour, a
  thermal sight and the tandem warhead; the light one the long rod and the
  tandem warhead; the firepower one the digital computer, a thermal sight
  and the gun-launched missile. Which bureau takes what is my pick. **To
  know:** this makes them look and fight like tanks of 2001, but it barely
  moves their marks (38 to 60 out of 100, as before), because the new parts
  cost about as many marks as they earn. If the tender of 2001 is too easy
  to win, that is a numbers question (how the army weighs cost against the
  new parts) for the balance pass: tell me how it feels.
- **The bureau's own ammunition** (0.11.5.0): three rounds to research and
  then pick on the Gun tab. "Long rod" (Kr 5.00M to research; goes through
  a quarter more, loses less with range; too long for a carousel
  autoloader; Kr 1,500 a round). "Tandem warhead" (Kr 4.00M; a tenth more,
  and reactive tiles do little against it; Kr 1,000 a round). "Gun-launched
  missile" (Kr 7.00M, needs Digital fire control; slow, very accurate,
  goes through 30% more; smoothbore and digital computer only; Kr 6,000 a
  round). Names, numbers and what each asks of the tank are my picks. Two
  things to know: a tank carries one kinetic and one shaped round, so the
  missile takes the place of the shaped charge; and the trial reports still
  call the round by its Pact name ("125 mm sabot") even when it is a long
  rod. Rivals carry Pact rounds only.
- **Intelligence files** (0.11.4.0): the Bureau tab now has a file on each
  Accord tank the tender names, with figures as ranges that close in on
  the truth. Four grades: Rumour (25% either way), Report (12%), Assessed
  (5%), Confirmed. A file gains a grade for each prototype built and when
  the army decides, and two for each tender since. The Warden is confirmed
  from the start. **Design question for you:** the files are for reading
  only so far. The armour test shot, the chief engineer and the duels all
  still use the true figures, so nothing "turns out better than feared"
  yet. Making the estimates bite (the office only shows you the estimate
  until the file is confirmed) is a bigger change: say if you want it.
- **Research** (0.11.3.0): the generation-two parts now have to be
  researched before they can be fitted. Three projects on the Bureau tab:
  "Digital fire control" Kr 4.00M, "Thermal imaging" Kr 6.00M (needs the
  digital one first), "Layered armour" Kr 5.00M. Paid once, kept from tender
  to tender. Names, prices and the one dependency are my picks. All three
  cost Kr 15M of the Kr 40M grant, so a bureau that buys everything has
  less left for revisions: say if that is too tight or too easy. Rivals and
  the Accord do not pay for research.
- **The tender of 2001** (0.11.2.0): "A tank for the new century". Still
  44 t, unit cost up to Kr 5.00M, grant Kr 40M added to whatever the bureau
  has left, threats Palisade and Palisade B, firepower weighed as heavily as
  protection. My picks; say what you want changed. Three things I chose
  that you may want otherwise: leftover budget carries over; a tank in
  service can take generation-two parts in an upgrade once the bureau is on
  the 2001 tender; and the office proving ground now marks to the tender's
  own standard (so the first tender's night shoot asks for 4 hits there too,
  as the army always did). The rival bureaus do not reach for
  generation-two parts on their own yet, so the 2001 tender is easy to win.
- **New Accord kit** (0.11.1.0): "Palisade B" (the Palisade rebuilt, for
  generation-two tenders), and three rounds: the 120 mm long rod, the tandem
  rocket and the tandem missile. A tandem warhead gets back all but 15% of
  what a reactive tile adds. Names and numbers are my picks. The new rounds
  can already be chosen on the Armour tab so you can try them.
- **Generation two parts, first three** (0.11.0.0): a thermal sight, a
  digital computer and a layered composite armour insert. They show in the
  office as locked ("Generation 2") until a later tender opens them. The
  names and numbers are my picks; say if you want others. More parts come
  with the rest of PR 11.
- **The archive stays on the phone** (0.10.4.0): it is kept in this
  browser and survives a new career, but it is not in the save code or the
  backup file yet. Say if you want it carried in those.
- **Try an upgrade** (0.10.3.0): with a tank in service, read the year 1
  report. If the army opens a contract, tap "Put the service tank on the
  drawing board" twice, change something that answers it (Crew tab,
  Improved comfort eases the crew's work), come back to Bureau and fit it.
  The loaded tank replaces the design on the board, keeping its name. Say
  if you would rather it opened as a new design.
- **Upgrade contract numbers** (0.10.2.0): my picks, yours to change. A
  package costs one tank's price to work up, pays 4,000,000 kr, gives army
  +3 and ministry +1. It must add 4 reliability points, or 10% on the plate
  named, or cut the first shot 10%, or take 4 off workload, or add 10
  comfort. Three packages a tank (A, B, C).
- **Try a tank in service** (0.10.1.0): win the tender (a Type 1 with
  the image-intensifier night sight and the laser rangefinder usually
  does), then on the Bureau tab set production and read the six field
  reports. Say if the reports read clearly and if the choices feel like
  real ones.
- **How service life works** (0.10.0.0), decided without you and easy
  to change.
  - Production is set once, when a tank is adopted. Rate: slow (60 a
    year, 6% dearer, fewer faults), steady (120), rush (200, 3%
    cheaper, 30% more faults; the army and the ministry like the speed,
    +2 each, and dislike slow, -2 each). Quality: economy (10% cheaper,
    half as many faults again), standard, careful (12% dearer, a third
    fewer faults). Over the tender's cost ceiling costs 3 with the
    ministry. The army orders 600.
  - A field report for each of 6 years. There is no "next contract"
    yet to hang them on (only one tender exists), so each is asked for
    with a button. When later tenders exist, finishing one can bring
    the report instead.
  - A report has four parts: 40 tanks followed over a year's running;
    what conscript crews complain of (an overworked station, a tank
    that is hard to live in, a tank only experts can shoot, three men
    doing four men's upkeep); conscripts against the range's crew at
    the firing camp; and an exercise, a platoon with conscript crews
    against the tender's threat tanks with trained crews, a different
    ground each year.
  - Each report moves standing by a point or two, and pays the bureau
    1% of the cost of the year's tanks (about Kr 2.5M a year for the
    Type 1 at the steady rate).

- **Watch a battle in 3D** (0.9.3.0): say if the director's camera
  shows the right things, and if it runs smoothly on your phone. Platoon
  battles are open from the Trials tab for now; the plan has them
  unlocked by passing the gates, which I have left for the career work.
- **Try a battle** (0.9.1.0): Trials tab, "Send a platoon to battle".
  Say if the two orders read clearly and feel like real choices, and if
  the results look fair (the Type 1 as issued holds a ridge well against
  the Warden and badly against the heavy rival, and loses to the
  Palisade everywhere).

- **How a platoon battle is fought** (0.9.0.0), decided without you and
  easy to change. You can judge these once the battle screen is in:
  - Grounds: hold a ridge (3 of yours against 4), a meeting (4 against
    4), attack a ridge (4 of yours against 3), a night meeting (3
    against 3). Called off after 10 minutes.
  - Your two orders. Range: "long" opens fire as soon as a target is
    seen and an attack stops at the last ridge; "close" holds a
    defender's fire to 1,000 m and sends an attack on into the open.
    Pace: "careful" moves half the platoon at a time and stops to shoot;
    "fast" goes straight on and shoots on the move. For a defender,
    "fast" means shifting along the ridge after every three rounds.
  - A tank behind a ridge that has not fired is not seen by day beyond
    about 900 m. A holding platoon wins if the attack runs out of time.

- **Try the saves** (0.8.7.0): Saves tab. Send yourself a save code and
  paste it back, ideally on another device.
- **Try a tender** (0.8.6.0): Bureau tab. Tell me if the Type 1 as issued
  placing third of four feels right, and whether the tab reads well on
  your phone.
- **Career numbers and the designation** (0.8.2.0), decided without you
  and easy to change:
  - Grant for the first tender Kr 22M. First prototype 4 x unit cost,
    each revision 1.5 x. That just pays for every revision of a tank at
    the Type 1's price; a dearer tank gets fewer.
  - Standing starts at 50 of 100 with each body. Army: +12 for winning,
    +3 for second, -4 below that, -6 for a fourth revision. Ministry: +4
    won, -2 lost, up to 6 either way for cost, -1 a revision, -4 for the
    fourth. Pact: up to 8 either way for how many main parts are still
    the Type 1's.
  - Service designation "Model 81" (the year), "Model 81/2" for a second
    that year, a letter for an upgrade later ("Model 81A"). You kept
    it (1.8.2.0), with the project numbers.
  - You may enter any prototype you built, not only the last.
- **How a bid is marked** (0.8.0.0), decided without you and easy to
  change: weights protection 30, firepower 25, mobility 15, reliability
  15, cost 15; each failed range test costs 4 marks out of 100; a design
  that breaks a limit is thrown out. The first tender's catch is the
  night shoot: the Type 1 as issued fails it.
- **Try the duels** (0.7.3.0): Trials tab, "Send it to the duels". Say
  if the report reads clearly, if the opponents feel fair (the Type 1 as
  it stands beats the light rival and the Warden, and loses to the heavy
  rival, the firepower rival and the Palisade), and whether you want to
  watch a duel in 3D (not built; the plan leaves 3D battles to PR 9).
- **How a duel is fought** (0.7.1.0), decided without you and easy to
  change: the five grounds and their ranges; a fight is called off as a
  draw after 4 minutes; crews have been in the tank 2 hours; a hull-down
  tank hides as much as its gun depression allows (the berm test's sum);
  smoke blinds both tanks for 25 s, once a duel; a tank is out of the
  fight when it blows up, burns, loses its gun or sight, or loses both
  commander and gunner. You can judge these once the duel screen is in.
- **Names for the opponents** (0.7.0.0): you chose the rival bureaus'
  names (1.8.2.0) and kept the Accord tanks'. Still open: whether three
  rivals is right, and whether the Palisade should be in from the start or
  held back as a later surprise.
- **Try the armour toy** (plan stage PR 3 is done at 0.3.3.0): Armour tab,
  protection map, reactive tiles and the test shot. Say what feels wrong,
  slow or confusing; fixes can go in at any point.
- **Try the Trials tab** (0.4.1.0). Say if the range marks feel fair: the
  light hull cannot cross the standard trench, and the smallest engine only
  climbs the slope in a tank of about 34 to 36 t or less.
- **Watch a run in 3D** (0.4.4.0): Trials, "Send it to the range", then
  "Watch the run" on any of the three tests. It is a grey box on purpose. Say
  if the speed of the playback or the cameras feel wrong, if the bar is
  easy to drag with a thumb, and if it stutters on your phone.
- **Try the gunnery tests** (0.5.1.0): Trials, "Send it to the range", and
  scroll past the endurance run. Say if the marks feel fair (4 of 6 halted
  and a first shot in 22 s, 3 of 4 on the move, 3 of 5 at night) and if the
  cards say clearly why a shoot failed.
- **Try the loading drill** (0.5.2.0): the last card on the range. Swap the
  autoloader for a loader on the Gun tab and send it again. Say if the mark
  feels fair (3.3 a minute): a loader with 125 mm rounds and basic crew
  fittings fails it (3.2 a minute), and passes with standard fittings or
  the 120 mm or 100 mm gun.
- **Look at the crew stations** (0.5.3.0): Crew tab. Say if who does what
  reads right: the commander works the optical rangefinder, the gunner the
  stadia lines and the laser, and with an autoloader the commander also
  carries the radio and the lookout.
- **Look at comfort and fatigue** (0.5.4.0): Crew tab, then the range.
  Three things were decided without you and are easy to change. The shoots
  and the loading drill are fired after 8 hours in the tank, so every crew
  comes to them tired. Comfort comes from the crew fittings, the suspension
  and where the engine sits; hatches and noise are not counted yet. A fully
  tired crewman is 30 % slower and aims no worse.
- **Look at barrel length and the recoil mount** (0.5.5.0): Gun tab. The
  three barrels and three mounts, their names and what each trades were
  decided without you. A long barrel is +0.4 t and puts the 125 mm sabot
  through 495 mm, not 460; a short one saves 0.3 t and manages 419 mm. The
  long-stroke mount lets the 125 mm gun sit in a 1900 mm ring (2050 as
  standard); the short-stroke mount needs 2150.
- **Look inside the tank** (0.6.0.0): tap "Inside" beside Side, Top and
  Front. Where everything sits was decided without you and is easy to move:
  the gunner sits ahead of the commander when there is a loader and across
  from him when there is not; a carousel autoloader lies flat under the
  turret floor; spare rounds and fuel go either side of the driver and
  across the hull ahead of the engine (behind the turret if the engine is
  in front). Blow-out panels only cover rounds kept in the bustle: the
  bustle holds 24 with a loader, or the autoloader's 18 and 6 more. Say if
  any of that reads wrong.
- **What a hit does** (0.6.1.0): on the Armour tab, a test shot that gets
  through now lists what it reaches. The numbers were picked without you
  and all sit in one table (`src/data/hits.ts`): rounds that are hit
  explode 75% of the time in plain racks or an autoloader, 60% in armoured
  bins (which also take 25 mm to get into), 30% in wet stowage; behind
  blow-out panels the blast goes outside and the tank lives. A holed fuel
  tank burns 40% of the time, a hit engine 25%; fire suppression puts out
  85% of fires. Fragments reach crew within 1.4 m of the hole (0.5 m with
  a spall liner). A track in the way takes 20 mm off a kinetic round and
  60 mm off a shaped charge, and breaks 60% of the time. Say if any of
  these feel too harsh or too kind once you can play the armour trial.
- **How revisions are kept** (0.6.5.0): one is recorded each time a
  changed design goes to the range, numbered from 1, twelve kept per
  design (the oldest goes). They cost nothing and have no limit yet: the
  three-plus-a-costly-fourth rule arrives with the career. Say if you
  would rather press a button to keep one, or keep more or fewer.
- **What the after-action report calls decisive** (0.6.3.0): it names
  three things, ranked in this order: a plate that had to hold and did
  not; the ammunition exploding; a fire nobody put out; rounds finding
  bare plate between reactive tiles; fragments catching crew with no spall
  liner; the weakest plate fired on for the record; blow-out panels or
  fire suppression saving the tank; a plate that only just held (under 12%
  to spare); nothing getting through. Say if the order should change.
- **The armour trial's pass marks and the berm** (0.6.2.0): picked so the
  Radan baseline passes, and all in `src/data/range.ts`. Must hold: upper
  glacis and turret front against the Accord 105 mm sabot at 2000 m; upper
  glacis against the 105 mm shaped charge; turret front against the
  infantry rocket; front hull sides and turret sides against the 25 mm
  autocannon. Fired for the record only: lower glacis, mantlet, rear hull
  sides, hull rear, and the turret front against the shaped charge (the
  baseline is weak at all of them). Three rounds a serial. The berm is a
  rounded ridge 100 m in radius; the mark is 1.9 m showing over the crest
  (the baseline shows 1.80 m with its 5.25° of dip). A tender will set its
  own marks later; say if these defaults look wrong.
- **Watch a shoot in 3D** (0.5.6.0): Trials tab, any of the three gunnery
  cards, "Watch the run". Three things were decided without you: the long
  waits (finding, ranging, laying, loading) are cut to about a second and a
  half each so a shoot takes 20 to 40 seconds to watch; the director's
  camera jumps to the board when a round is a third of the way there; a
  board that is hit drops flat half a second later. Say if the pace, the
  cuts and the board read well on your phone.
- **Say how the endurance run should treat luck.** As built: every part
  within its rating gives trouble about one run in five, mended at the
  roadside, and one stop is allowed. A part 10 % over its rating breaks in
  about three runs in four. The same project always gets the same luck, so
  sending it again changes nothing; only a design change does.

Done: GitHub Pages is on and `hulldown.longlight.games` is live (checked
11 November 2026).

## Log

- **1.9.0.0, Tidier Saves page and cloud backup.** Kelbo asked for easier save screens and free cloud saves in every game (8 December 2026). The Saves page is now three rows: On this phone (the three slots), Backup code (copy the code or download a file, then load either back) and Cloud backup. Cloud backup is off until switched on; then the HD1: code of what this device keeps goes to Longlight's shared saves Worker (`https://saves.longlight.games/v1/hulldown/`, Kelbo.Website `.github/worker/saves.js`) a few seconds after the career or the plan chest is kept, and only when it changed. Restore from cloud runs the copy through `decodeSave`, like a pasted code. The cloud code stays in `hulldown.cloud` on this phone: never in a save, a code or a request body. The page policy allows that one folder of the Worker (`CLOUD_SAVES` in `scripts/page-policy.mjs`).
- **1.10.0.0, The menu in the shared Longlight layout.** Kelbo asked for one settings and pause layout in every Longlight game, each keeping its own look (8 December 2026). The ☰ menu (still the pause screen) now has Back to the game, then a Saves card (On this phone, Backup code, Cloud backup, each with its state, and a "Safe in N places" or "Only on this phone" badge; a row opens that row of the Saves tab), then rows in the shared order Sound, Display (look, graphics), Game (the bureau, a new career) and Help and about (credits, version), all shut to begin with. Nothing new is stored and nothing was taken out (`src/ui/menu.ts`, `saves.card()` in `src/office/savesTab.ts`).
- **1.11.0.0, A start screen in the shared Longlight layout.** Kelbo asked for one start screen layout in every Longlight Interactive game, each keeping its own look, and chose that it opens on every launch (8 December 2026). The game now opens on a start screen over the design office (`src/ui/startScreen.ts`), on the office's drafting paper: a tank drawn from the side in blueprint lines (hidden on short screens), the bureau's kicker, the name and a one-line pitch; one big **Continue** button with the tender in hand and the money left (or **Open the bureau** on a first visit); this game's extras, **Trials** and **The bureau**; then the shared row, **Saves** (with a dot for how safe the career is, the menu's Saves card count), **Settings** (the ☰ menu) and **Help** (how the bureau works, in four steps); and the studio line with the version. No Supporter line while the game is unlisted. Nothing new is stored. Keep new start-screen buttons in the extras, never in the shared row.
- **1.11.0.1, A cover from the game itself.** Kelbo is listing the games on itch.io and wants to leave its AI "Graphics" box unticked (9 December 2026). The listing cover in `docs/media/` was an AI-generated picture (ElevenLabs, GPT Image 2.6); it is now the in-game blueprint capture the studio site already uses, at 640×480 and 1280×960. Nothing in the game changed: no picture in the game was ever AI-made.
- **1.11.0.2, A bent cloud key can no longer stop the game.** From the red-team round of 9 December 2026. A cloud key on the phone whose code was an object with a bent `toString` crashed Hull Down at every launch (Start again crashed again). `cleanCloudCode` (`src/persist/cloud.ts`) now takes text only, and a key that still won't read counts as off. Restore from cloud now ties the phone to the cloud code only once the restore was kept (it used to adopt the code first), and the Saves card counts the cloud as a safe place only once a copy has gone up. Test in `tests/cloud.test.ts`.
- **1.11.0.3, The office sits in the middle on wide screens.** From the play-check of 11 December 2026: on a wide desktop screen the design office sat left with an empty strip on the right, because the parts list stops at 720px. On landscape screens 1100px and wider the office now keeps its natural width (summary plus parts list), centred, with a ruled edge either side (`src/style.css`). Trials and other full screens still use the whole width; phones and smaller screens are unchanged.
- **1.12.0.0, Anonymous play counts.** Kelbo asked for PostHog play counts in all his games, the same way Prairie Engine Works does it (11 December 2026). Anonymous play counts, no cookies; switch them off in the menu under Help and about. `src/ui/analytics.ts` sends short notes to PostHog in its cookieless mode, built by hand with no SDK and nothing stored on the phone: `$pageview`, `game_ready {load_s}`, `game_started {how, first}` (the start screen's Continue, Open the bureau, Trials or The bureau), `tender_decided {won, place, year}` and `$pageleave`, each with the version and seconds played. Only from hulldown.longlight.games, never on itch.io, and never once Play counts is Off (`hulldown.analytics`, not a save key). The page policy lets `https://us.i.posthog.com` in for sending only.
- **1.13.0.0, The Longlight Passport stamp.** Kelbo asked to fix the setup mismatches across his Longlight games (11 December 2026); Hull Down was the one game with no Passport stamp or bridge. `src/persist/passport.ts` builds a small stamp from the career (tenders decided, tenders won, years the bureau's tanks have served, export orders, upgrades fitted, and the year the career has reached) and keeps it under `hulldown.passport` every time the bureau keeps the career, where the bridge page `public/passport-stamp.html` lets the Passport read it. Numbers only: never the seed, a design name or a designation. No stamp until the first tender is decided, so a new career never wipes a proud one. It is a device copy rebuilt on every keep, never in a save, a save code, a backup file or the cloud copy. The menu's Help and about row has **Add to Longlight Passport** (opens the Passport in a new tab). `src/passportStamp.ts` and the bridge page are the studio kit: change nothing in them but the page's key. Not set yet: the `career_complete` flag, since what counts as a finished Hull Down career is Kelbo's call. Once this is live, the studio site's session turns on the bridge ("turn on the Passport bridge for Hull Down").
- **1.13.0.1, Studio catalogue recopied.** Kelbo refreshed the studio catalogue on the studio site (11 December 2026: today's lineup, the shared studio services and current versions), so the studio catalogue copy in `.github/` is refreshed from the master on the studio site. Nothing changes in the game.
- **1.13.0.2, Made in Canada.** Kelbo asked for a made-in-Canada touch in every Longlight game (17 December 2026). The start screen's studio foot now reads "A Longlight Interactive game, made in Canada" with a small maple leaf (an SVG in the text colour, the same leaf as longlight.games and the other games), then the version.
- **1.13.0.3, Studio catalogue recopied.** Kelbo put Flare Stack on the studio site's Games page in Bump Stop's place and moved Bump Stop to Supporters (19 December 2026), so the studio catalogue copy in `.github/` is refreshed from the master on the studio site. Nothing changes in the game.
- **1.13.0.4, Reuse first in CLAUDE.md.** Kelbo asked to cut token use across his repos (20 December 2026). CLAUDE.md gains a short "Reuse first, keep it lean" section: use what the repo, the standard library or the browser already has, no new dependency without a reason in the PR, the smallest change that works, and `/simplify` before a bigger PR. Nothing changes in the game.
- **1.16.5.0, Two phones can't replace each other's cloud copy in the same moment.** Kelbo picked this for every game, 26 December 2026. Cloud backup already looked before sending, but two phones saving seconds apart could still replace each other. Each send now names the copy it looked at, and the cloud refuses it if another has landed since. The game then looks again and asks which save to keep, as before. Keep the one on this phone replaces only the save that was shown. A phone also knows its own copies better when an answer was lost or the page closed, so it does not ask about itself. No new words, no extra requests in normal play, and no save changes.
- **1.16.4.0, Bug fixes: a way on, safer saves, and a fair decision.** Two rules are Kelbo's, 26 December 2026. A tender you have built nothing for can be passed over (the button is in the prototype shop): it counts as not adopted, so a bureau with no money always has a way on, and Research takes two taps. A tank that fails the armour trial can't win a tender, whatever its marks, rivals included; the decision and the marks say so. Two tabs no longer undo each other: the older one stops and offers the newer save. Cloud backup looks first, and asks which save to keep when another phone sent a different one. A double tap no longer confirms anything, and scrolling from a slider no longer changes the tank. A tank whose rounds have gone up behind blow-out panels stops firing. The army asks only for upgrades that can be done, and wheels can't become tracks on vehicles already built. Updates download only what changed, the Longlight Passport opens on phones with the offline copy, and a lost signal no longer brings up the crash screen. A watched run fits a phone held sideways. Armour opens with its drawing, the menu closes an open report, a closed battle stops drawing, and the tap after typing a name counts. Figures that missed a mark no longer read as the mark, and the first night shoot says what is on the screen.
- **1.16.3.0, The army says what decided it.** Under Adopted or Not adopted, one line now names what did most to put you ahead of the runner-up or behind the winner, with both marks and how much it counts, for example "What cost you most against Sokolin Ordnance Institute: firepower, 53 to 63. It counts 35 in 100." It shows as the decision is read out and on the Bureau tab. From the playtest of 25 December 2026. The marks and the decision are worked out as before.
- **1.16.2.0, The prototype shop is right under the tender.** While a tender is open, the Bureau tab now runs tender, chief engineer, prototype shop, prototypes, then intelligence, the bureau, and the tanks in service with the export desk. From the second tender on the shop used to be about eight phone screens down. The Challenge of the day and the Sandbox wait at the foot of the tab and move to the top only while one is on. From the playtest of 25 December 2026. Nothing was removed; no result or save changes.
- **1.16.1.0, A failed prototype tells you what to change.** Each prototype on the Bureau tab now has a Read the range report button, which opens the run the army marked: every failed test, why it failed, and a button to the part to change. The guide's Read the report step opens it too; it used to send you to the chief engineer, who reads only the drawings and said nothing was wrong. The report says whether it is a practice run or the one the army marks, because the two can differ on a close test. A shoot missed because the gun shook no longer points at the stabiliser when the best one is fitted: it points at the suspension, which does help. Building a prototype now brings its result into view. From the playtest of 25 December 2026. No result, balance or save changes.
- **1.16.0.0, Challenge of the day on the start screen.** A new button under Trials and The bureau opens today's challenge in one tap, on a first visit too. It used to be found only behind a switch on the Bureau tab, which is still there. Continue (or Open the bureau) goes back to your career. Kelbo picked it on 24 December 2026. No career result or save changes.
- **1.15.1.0, The next tender is easy to find.** After the army's decision, the button that goes on to the next tender is right under the result, on a win or a loss. Going on opens the new tender's page at its top, and an open tender now comes before the tanks in service on the Bureau tab. From the AI playtest of 22 December 2026, where it was about four screens down after a win. No design, result or save changes.
- **1.15.0.0, Olive steel: a look of its own, and better light in the 3D.** Kelbo picked the look from three (22 December 2026). The office is army olive with chalk-white stencil letters; the drawing lies on a pale sheet, or on a blueprint (Menu, Display). The start screen opens on a tank hull down behind a ridge. On the range and in battle there is a real sky, a low sun with shadows, fuller trees and grass that the tank drives through; Medium and Low graphics draw less of it. New app icon and link picture. No design, result or save changes.
- **1.14.0.0, A night shoot to start on, and a stamp when it counts.** Kelbo asked for Hull Down to get the pass the other games got (22 December 2026); this is how it plays, the look is its own PR. A new career opens on the night range: the army's Type 1 misses the targets its old sight cannot see, one tap fits a better sight, and it shoots again. The new sight stays on the drawing board, the first-contract guide carries on from there, and it is shown once on a phone (`hulldown.firstShoot`). The picture jolts and a phone that can buzzes when a gun fires close by or something breaks, a stamp lands at the end of every trial and battle you watch, and the army's decision is read out from the bottom of the list up. The guide's button now goes to the right part of the Bureau tab, on the first contract the contract comes before the daily challenge and the sandbox, Send it to the range stands above its long description, and a failed report has a button to each failed test. Two sounds, for passed and failed, are made in the browser. No rule, balance or save changed.
- **1.8.6.18, Studio catalogue recopied.** Kelbo added Late Checkout to the studio site as a hidden game, so the studio catalogue copy in `.github/` is refreshed from the master on the studio site. Nothing changes in the game.
- **1.8.6.19, Studio catalogue recopied.** Kelbo listed Late Checkout on the studio site, so the studio catalogue copy in `.github/` is refreshed from the master on the studio site. Nothing changes in the game.
- **1.8.6.20, Studio catalogue recopied.** Kelbo deleted Prairie Proof Works, so the studio catalogue copy in `.github/` is refreshed from the master on the studio site. Nothing changes in the game.
- **1.8.6.17, Studio catalogue recopied.** Kelbo put On the Record on the studio site as its spotlight game, so the studio catalogue copy in `.github/` is refreshed from the master on the studio site. Nothing changes in the game.
- **1.8.6.15, Studio catalogue recopied.** Kelbo added On the Record to the studio site as a hidden game, so the studio catalogue copy in `.github/` is refreshed from the master on the studio site. Nothing changes in the game.
- **1.8.6.14, Studio catalogue recopied.** Kelbo deleted Wrecker and Laminar, so the studio catalogue copy in `.github/` is refreshed from the master on the studio site. Nothing changes in the game.
- **1.8.6.13, Studio catalogue recopied.** Kelbo deleted Crumple, so the studio catalogue copy in `.github/` is refreshed from the master on the studio site. Nothing changes in the game.
- **1.8.6.12, Studio catalogue recopied.** Bump Stop is now listed on the studio site, so the studio catalogue copy in `.github/` is refreshed from the master on the studio site. Nothing changes in the game.
- **1.8.6.11, Studio catalogue recopied.** Kelbo deleted Mainline, so the studio catalogue copy in `.github/` is refreshed from the master on the studio site. Nothing changes in the game.
- **1.8.6.10, Studio catalogue recopied.** Kelbo deleted Outwash, so the studio catalogue copy in `.github/` is refreshed from the master on the studio site. Nothing changes in the game.
- **1.8.6.9, Dependabot watches the actions.** A guard from the studio's supply-chain test of 26 November (Kelbo picked it). The workflows' GitHub Actions are pinned to exact commits, which keeps them safe from tampering but means a fix never arrives by itself. Dependabot now opens one grouped pull request a month for them, after the same one-week wait as for packages. Nothing changes in the game.
- **1.8.6.8, A lock file label put right.** The studio's supply-chain test of 26 November found one line in `package-lock.json` that called a build tool (`@eslint/config-helpers`) version 0.7.2 while pointing at the real 0.7.0 file with the real fingerprint. No 0.7.2 exists; the line had been wrong since the first scaffold. The file that gets installed was always the genuine one, so nothing changes in the game or the build; the label now says 0.7.0.
- **1.8.6.7, Studio catalogue recopied.** Kelbo deleted The Whip, so the studio catalogue copy in `.github/` is refreshed from the master on the studio site. Nothing changes in the game.
- **1.8.6.6, A size limit on save codes.** The studio's security test of 25 November built a save code of 350,000 characters that unpacked to 256 MB; the game read all of it and held about a gigabyte while it did. A real save is about 15 kB. Now a pasted code or backup file longer than 2 million characters, or one that unpacks past 8 MB, is turned away with its own message ("far too big to be a Hull Down save"), and the unpacking stops as soon as it passes the limit. `SAVE_LIMITS` in `src/persist/saveCode.ts`. Real saves and old codes load as before.
- **1.8.6.5, Studio catalogue recopied.** Outwash, a new Longlight game, was added to the studio site (hidden), so the studio catalogue copy in `.github/` is refreshed from the master on the studio site. Nothing changes in the game.
- **1.8.6.4, Studio catalogue recopied.** Kelbo deleted a retired game's repo, so the studio catalogue copy in `.github/` is refreshed from the master on the studio site. Nothing changes in the game.
- **1.8.6.3, A page policy.** From the studio's attacker-style test, as a trial on this game first (your pick): the built page now carries a Content-Security-Policy, a list the browser enforces of which files the page may run and where it may send anything. The game's own files, its two small inline scripts (by fingerprint, worked out at build time by `scripts/page-policy.mjs`) and the Cloudflare visit counter are allowed; everything else is refused. In the test a script slipped into the page could send save details out seven ways; now six are stopped (the seventh, sending the whole page to another address, no policy can stop). Checked at phone size, upright and sideways: every Design row, the range, duels and battle in 3D with sound, the share card and its picture, the sandbox and challenge, save slots, the save code, a backup file out and in, Blueprint, credits, the offline copy and 70 seconds of random taps each way, with nothing refused and no errors. Also from that test: the monthly update pull request now waits a week after a package's release before proposing it (`cooldown` in `.github/dependabot.yml`); security fixes don't wait. Nothing changes in the game. To test on a phone: play as usual; a trial watched in 3D with the sound on, and Saves, Backup file, should all work as before.
- **1.8.6.2, Part sketches show again.** From a studio stress test (a robot tapping at random): the small sketch of a fitted part on the Design page never loaded in Chrome, leaving a blank gap. The picture's address was relative and written into a CSS variable, and Chrome looks such an address up beside the stylesheet (`assets/`), where the sketches aren't. It is now a full address made from the page's own (`src/office/pageUrl.ts`). A test checks the address and that every sketch file exists. To test on a phone: Design, open Firepower, and the fitted gun shows its sketch under its name.
- **1.8.6.1, Build housekeeping.** From the studio security test: the lint tool's nine moderate warnings are cleared the way Lombard and Laminar cleared theirs (eslint 10.15.0 and a pin in `package.json`), and the build installs packages without letting them run their own scripts. The lint tool is a developer tool and never part of the game. Nothing changes in the game.
- **1.8.6.0, Folding Saves and menu.** Your pick, after PEW's Build tab: the Saves page and the ☰ menu are now short lists of rows that open one at a time, like the Design page's systems. Opening one shuts the last, and a row opened low on the screen lifts to the top. Saves opens on This design (then Designs on file, Save slots, Backup file, Save code, Offline); the menu opens on Settings (then Go to, Career, Credits). Each shut row shows a one-line summary, and Backup file is marked `!` when one is due. The last row you opened is kept while the game is open. Trials and Bureau stay as they were, as you chose.
- **1.8.5.4, Visit counter fixed.** From the studio security cycle: the visit counter never counted anything, because Cloudflare refused the token it used (the zone-wide analytics site appears to take only pages Cloudflare itself serves; the game is on GitHub Pages). Hull Down now has its own Web Analytics site in Cloudflare (`hulldown.longlight.games`) and `index.html` carries its token. Still cookieless: visits and load speed, nothing about the player or the saves. Nothing changes in the game.
- **1.8.5.3, Workflows pinned.** Every GitHub Action the build and deploy use is locked to an exact commit instead of a moving tag, so a changed action can't slip into the build. Nothing changes in the game.
- **1.8.5.2, Studio catalogue.** The copy of the studio catalogue is brought up to date, and the name notes no longer point at a game that has been taken down. Nothing changes in the game.
- **1.8.5.1, Studio catalogue.** The copy of the studio catalogue is brought up to date. Nothing changes in the game.
- **1.8.5.0, The cover and the card clip.** Your picks: cover D of the second ElevenLabs run (GPT Image 2.6 at 2K, two images, 874 credits), with "TRIAL" lettered into its empty stamp in the game's own Archivo Narrow; and a short clip of the live game for the listing card. Both are in `docs/media/`, ready for when the studio listing is un-hidden: the cover at 640×480 and 1280×960, and 17 s of the moving shoot in 3D (the Type 1 in three-colour camouflage, firing at four boards), 640×480, recorded with a test browser from this build. Neither ships with the game. The cover has its line in CREDITS.md.
- **1.8.4.0, Credits in the ☰ menu.** Your pick: the credits list now sits at the foot of the ☰ menu, folded shut, in place of the Credits link that sent you to the Saves tab; the Saves tab no longer has it. You also chose to keep every GitHub Release, old ones included, so that question is closed. Its opening line now says some of it was made by a tool for the game (the range officer's voice), and each line names its licence or terms.
- **1.8.3.0, The range officer speaks.** Your pick: the twelve range officer lines, generated with ElevenLabs in the voice Rolando (239 credits), now play in the 3D playbacks with the sound on: target up, hit or miss and which way, not seen, no shot, a jam, cease fire, range clear and a breakdown. I cut the pauses inside each line so each call fits the 1.4 s the picture holds on a strike, and a new test plays 42 shoots frame by frame to check each call starts within a quarter of a second of its round landing, one line at a time. The files (164 KB) are asked for only when a 3D view first opens, and the offline cache keeps them like the other sounds; each has its line in CREDITS.md and the in-game credits.
- **1.8.2.0, New names for the rivals and the chief engineer.** Your picks: the rival bureaus are now Pelnik Heavy Machine Works, Dravec Tractor Works and Sokolin Ordnance Institute (were Heavy Machine Plant No. 2, Tractor Works No. 7 and Ordnance Institute No. 4); the chief engineer is Pavel Sedlar (was Radek Stanek); the Accord tanks keep Warden, Palisade and Palisade B. You also kept the seven export buyers' names, the project numbers and the "Model 81" designations. Only the names change; saves keep working, as they store the bureau, not its name.
- **1.8.1.0, four new customers.** Export desk step 2, the last. Four new customers abroad, one for each new kind of vehicle: the Republic of Ekunde buys infantry fighting vehicles with room for eight soldiers; the Principality of Orvenn self-propelled guns light and powerful enough for the mountain passes; the Federation of Zamuri scout cars that run cool and far in the desert; and the Sultanate of Qasirah anti-aircraft gun vehicles that keep up on desert roads. Each tries a troop on its own ground before ordering, and none buys a vehicle as the army has it: each needs a version reworked for it. The desk now talks of vehicles, not only tanks.
- **1.8.0.0, each customer buys one kind of vehicle.** Export desk step 1. Every tender now names the kind of vehicle it asks for, and every customer abroad the kind it buys. Dahrat, Ilandu and Tolmar buy tanks only (a tank destroyer counts as one), so the desk no longer offers them an infantry fighting vehicle, self-propelled gun, scout car or anti-aircraft gun vehicle. Under each customer the desk says what it buys and lists only those. New customers for the new vehicles come next.
- **1.7.4.0, watch the raid.** Anti-aircraft gun vehicle step 5, the last. A Watch the raid button under the Air defence card plays the trial back on two maps from above: out to 15 km, with the radar sweeping and a ring for how far out each raider can be found, by radar or by eye; and out to 4.5 km, with a ring where the gun opens fire, the raider's line, each burst a line out to it, and a cross when it comes down or a ! when it gets through. The raiders come one after another, each a different shape and dashed until found. It plays six times faster, about a minute in all; the readout shows which raider, how far off and how many are down.
- **1.7.3.0, rival anti-aircraft vehicles.** Anti-aircraft gun vehicle step 4. Each rival bureau now designs its own anti-aircraft gun vehicle for the 2012 tender: the heavy bureau on tracks, the light and firepower bureaus on eight wheels. The light bureau leaves off the radar at first to save money and learns better after its first trial. Rivals learn from the air defence trial: fit the radar, a better computer, more rounds, or more wheels for the mud. The tender now asks a top speed of 50 km/h, as the self-propelled gun does.
- **1.7.2.0, the anti-aircraft gun vehicle tender of 2012.** Anti-aircraft gun vehicle step 3. A new tender in the career, between the self-propelled gun of 2008 and the tank of 2016: the twin 35 mm cannon on tracks or wheels, up to 38 t and Kr 3.6M. It is judged on the air defence trial, not on the tank shoots or duels, and is not asked to cross the trench, step or slope. Firepower counts most. The chief engineer comments on the air defence trial before you build. Careers saved before this move on so the tank of 2016 still comes next.
- **1.7.1.0, the air defence trial.** Anti-aircraft gun vehicle step 2. A new proving-ground test for a vehicle with the twin 35 mm cannon: six raiders come at it one after another, fast jets low, helicopters popping up from behind the trees, and small slow drones. Each must be found (by the search radar far out, or by eye much closer), laid on, and brought down before it reaches its line. Marked on how many come down (four of six) and how quickly the gun opens fire (6 s on average). The report has its own card telling each raider's story, with fix buttons for the radar, the rounds and the computer.
- **1.7.0.0, the twin 35 mm cannon and the search radar.** Anti-aircraft gun vehicle step 1. A new gun, the twin 35 mm cannon: two cannon side by side, fed from belts, firing a burst of eight every second and a half. It is twice the weight of the 30 mm and wants a wider ring. A new part, the search radar: a dish on a mast at the back of the turret that will find aircraft in the trial to come. It is heavy, dear and draws 6 kW. Both are drawn on the blueprint and on the range, with their own sketches. 35 mm is not a tank calibre, so the design office shows the gun only where a tender asks for it (none yet) and in the sandbox with no limits; the radar shows once the twin cannon is fitted.
- **1.6.5.0, watch the patrol.** Scout car step 6, the last. A Watch the patrol button under the Spot and report card plays the patrol back on two maps: the route from above, road solid and open country dashed, with the car driving round the three lookouts; and the view from the lookout it is at, with rings at 1, 2 and 3 km, the commander's search sweeping to and fro, and each hidden vehicle a dashed box until it is found and a solid one after. One that sees the car gets a ! and a line back to it. The drives are a time-lapse and the watches play eight times faster, about a minute and a half in all; the clock shows the trial's own time and how many have been found.
- **1.6.4.0, rival scout cars.** Scout car step 5. On the scout car tender each rival bureau now designs a scout car of its own instead of putting a carrier on eight wheels: heavy a medium eight-wheeler with the big engine, light a small, low six-wheeler with the commander's own sight, firepower a light eight-wheeler with the commander's and a thermal sight. After spot and report a bureau that missed vehicles fits the commander's sight, then a better night sight, and one bogged in the mud fits more wheels before a stronger engine.
- **1.6.3.1, kept out of search.** Kelbo asked for the hidden games to stay out of search results. A robots noindex tag in the page head asks search engines not to list the game. The game still loads and plays at its own address, and nothing about saves or play changes. Remove the tag when the game goes on the studio site.
- **1.6.3.0, the scout car tender of 2004.** Scout car step 4. A new tender in the career, between the tank of 2001 and the self-propelled gun of 2008: a scout car on four, six or eight wheels (tracks are a fault) with the 30 mm cannon, at most 20 t and 2.4 million kr, generation two parts. No threat tanks to duel. The range counts the drive, the endurance run, the armour and spot and report; the tank shoots, drill and berm do not count, and the trench, step and slope are run but count neither way. Firepower is scored from spot and report, and the chief engineer warns when the car will be too slow round it, find too few or be seen first. Careers saved before it move on one place from 2008, with the same trial luck. Rivals put in eight-wheelers for now.
- **1.6.2.0, spot and report.** Scout car step 3. A design on wheels gets a new Spot and report card in the range report: it drives 33 km of road and open country to three lookout points and back, searching from each for two vehicles hidden in the landscape while they watch for it. Marked on the time round (50 min), how many of the six it finds (five) and whether any saw it first (none). Each lookout says what was found, when, and what saw the car first. The commander's sight and a thermal sight find more; a lower car is seen less.
- **1.6.1.0, wheels at the trials.** Scout car step 2. On the 3D range a wheeled design rolls on its wheels, each a tyre, rim and hub cap that turn as it drives. The obstacle, endurance and armour reports say tyres where a tank has tracks: tyres sink and slip, burst and are changed, and a round can break a wheel. The Fix buttons for mud and overloaded tyres, and the chief engineer, point at Tracks or wheels instead of track width. A badly overloaded suspension no longer reports the belly below the ground.
- **1.6.0.0, wheels.** Scout car step 1. A new Tracks or wheels row on the Running gear tab: tracks, or four, six or eight wheels, offered in the sandbox and later on a wheeled vehicle's tender. Wheels are lighter, cheaper, narrower and faster on a road, go further on a tank of fuel and seldom break, but press harder on the ground, drag in mud, bridge a shorter trench and mount a lower step. More wheels carry more weight. The blueprint draws a wheel under each axle in the side, front and top views, and each layout has its own sketch.
- **1.5.5.0, a replay of the squad drop.** Infantry fighting vehicle step 6, the last. The Squad drop card in the range report gets Watch the drop: the drop played back four times faster than it ran, on a map from above with the vehicle at the foot, the squad running out of the rear door, tracer going out to each target and a cross on each one once it is out of action, and the gunner's sight on the target being fired at, with a dot for each hit and a cross for each miss. A caption says what is happening, and the clock shows the trial's own seconds. The play, scrub and close controls are now shared with the fire mission replay.
- **1.5.4.0, rivals bid infantry fighting vehicles.** Infantry fighting vehicle step 5. On the 1996 tender each rival bureau builds a carrier for six with the engine in front, its own way: the heavy bureau to the weight limit with plain sights, the light one cheap with the small engine and the low turret, the firepower one with the laser and the electronic computer. Their armour leans to the sides. Targets left standing teach them a better rangefinder, and a late squad a stronger engine. The 1996 speed mark is now 50 km/h, as for a tank.
- **1.5.3.0, the infantry fighting vehicle tender of 1996.** Infantry fighting vehicle step 4. A new tender in the career, between 1991 and 2001: the army wants a tracked carrier for a squad of six with the 30 mm cannon. It is judged on the drive, the obstacle course, the endurance run, the armour (against cannon on the front and sides) and the squad drop. There are no duels, and the tank shoots, drill and berm do not count; firepower comes from the squad drop. 34 t at most, Kr 2.6M a vehicle. The chief engineer warns about the squad drop too. Careers saved at 2001 or later are moved on one place, so they stay on the tender they were on.
- **1.5.2.0, the squad trial.** Infantry fighting vehicle step 3. A design that carries soldiers now gets a Squad drop at the proving ground: drive 4 km to a drop point, let the squad out of the rear door, and put four targets out of action within 60 s of the halt. Its card in the range report shows the squad, the time to the drop point and each target as it went down, with a fix button for whatever failed. A quick-firing cannon with good sights passes; a big tank gun loads too slowly.
- **1.5.1.0, the troop compartment.** Infantry fighting vehicle step 2. Troops carried, a new setting on the Crew tab: nought to eight soldiers in a compartment at the back, at least four if any. Each takes room, weight and money, the rear door more, and the engine has to go in front. A medium hull takes six, or eight with a smaller engine and less fuel; a light hull has no room for a squad. The cutaway shows them seated, with the racks and fuel moved to the walls, and a round through the compartment puts soldiers out of action.
- **1.5.0.0, the 30 mm cannon.** Infantry fighting vehicle step 1. A new gun, the 30 mm cannon: light, small and fed from a belt, so it needs no loader. Each round carried is a burst of five, fired every two seconds. It goes through light armour, not a tank's front. 30 mm is not a tank calibre, so the design office shows it only where a tender asks for it (none yet) and in the sandbox with no limits. It has its own sketch.
- **1.4.4.1, repo housekeeping.** Nothing in the game changes. From the studio security cycle: the release and model-bake workflows no longer keep a GitHub login after checking out the code; neither ever pushes.
- **1.4.4.0, watch the fire mission.** Self-propelled gun step 5, the last. The fire mission card has a Watch the mission button. It opens a map with the gun at the foot and the three grids beyond the hill, with a dashed arc for how far the gun reaches. The shells fly out to each grid, and a close-up beside it fills in where each one landed, with the same dots, crosses and square as the report map. A caption says what the crew is doing (getting into action, working out the fire data, swinging round, firing), and a clock counts the trial's own seconds. It plays eight times faster than the trial ran, with play, pause and a bar to drag through it. The grid being fired on is drawn heavier with a bold number, not by colour.
- **1.4.3.0, rivals bid self-propelled guns.** Self-propelled gun step 4. On the 2008 tender each rival bureau builds the gun its own way. The heavy bureau keeps a turret, the light bureau builds a cheap hand-loaded casemate, and the gunnery bureau fits a casemate with the carousel and the digital computer. They build lighter than for a tank and put more armour on the sides. Their revisions learn from the fire mission: a better computer when the first round is late or wide, and a quicker loader when the rate is slow. The chief engineer's advice on this tender is about the fire mission, not the tank shoots, the drill or the berm.
- **1.4.2.0, the self-propelled gun tender of 2008.** Self-propelled gun step 3. A new tender in the career, between 2001 and 2016: the army wants a 155 mm howitzer on tracks. It is judged on the drive, the obstacle course, the endurance run, the armour (against cannon only) and the fire mission, with its own marks: first round in 110 s, 4 rounds a minute, 70 m off. There are no duels; firepower comes from the fire mission. The report leaves out the tank shoots, the drill and the berm. In service it goes on no exercise against tanks. Careers saved past 2001 are moved on one place, so a career at 2016 stays at 2016.
- **1.4.1.0, the fire mission.** Self-propelled gun step 2. A new proving-ground test: an observer calls for fire on three map grids 11, 15 and 19 km off, and the gun halts, gets into action, works out its fire data, turns to each grid and fires on it for a minute. It is judged on reach, time to the first round (120 s or less), rounds in a minute (3 or more) and how close the shells land (80 m or less on average). The report gets a card with every shell on one map. A howitzer goes through it wherever it is tried; a tank gun's report is as it was.
- **1.4.0.0, the howitzer.** Self-propelled gun step 1. A new gun, the 155 mm howitzer: it lobs a heavy shell 22 km, where no tank gun reaches 10. It is heavy, dear and slow to load (4 rounds a minute with a loader), and fired straight at a tank its shells are slow and loose. It needs a 2,350 mm ring, so in a turret only the heavy hull takes it; a casemate takes it on any hull. 155 mm is not a Pact tank calibre, so the design office shows it only where a tender asks for it (none yet) and in the sandbox with no limits. It has its own sketch.
- **1.3.3.0, the hull turns to aim.** Tank destroyer step 4. In battle a casemate tank now swings its whole hull round on the spot to bring its gun onto a target outside its swing, at 30° a second, rather than the gun just stopping at its limit. On the move it cannot, so a careful platoon stops to turn and a fast one holds its fire. Turret tanks fight exactly as before.
- **1.3.2.0, rivals bid casemates.** Tank destroyer step 3. On the 1991 tender the light and the gunnery bureau now bid casemates; the heavy bureau keeps its turret. A rival designer over the army's price now swaps to a cheaper engine, or takes off the commander's sight, rather than entering the old licence-built tank: only the gunnery bureau in 1991 ever hit this. The balance check still passes, with the 1991 field closer.
- **1.3.1.0, the tank destroyer tender.** Tank destroyer step 2. A new tender in the career, 1991, between the first and 2001: a tank destroyer, with the casemate allowed, firepower and cost counting most, a lower cost ceiling and a little longer for the first shot. Careers saved before it move on one place by themselves, with their trial luck kept; the challenge of the day is unchanged.
- **1.3.0.1, visit counts.** Kelbo asked for Cloudflare Web Analytics on every Longlight game. A cookieless beacon at the end of `index.html` counts visits and load speed; nothing about the player or the saves. The loading screen ignores it if an ad blocker stops it. It shares the studio's zone-wide analytics site (the free limit of 11 sites is used up).
- **1.3.0.0, the casemate.** Tank destroyer step 1. A new turret shape: the gun in a low box on the hull behind a steep front plate. Lighter and cheaper, its gun needs a ring 30% smaller, but it lays on each new target 60% slower and the gun swings only 12° each way. Allowed only on a tank destroyer's tender (none yet) and in the sandbox, with its own blueprint, sketch and 3D shape.
- **1.2.32.0, smoke on burning wrecks.** A rising, wind-blown column of smoke off every tank put out of the fight, black where it blew up or burned and grey where it only stopped. It replaces the three still smoke balls and stays inside the phone budget.
- **1.2.31.0, turbine recording.** A gas turbine now has its own recorded roar ("Rocket Engine" by theMinesAreShakin, CC0, from OpenGameArt), looped under its synth whine and played faster as it spools up. The diesel and multi-fuel engines keep their chug. Credited in the game and in CREDITS.md.
- **1.2.30.0, track sound.** The tracks are a real recording now: a winch's ratchet, "Chain winch sounds" by bart (CC0, OpenGameArt), credited in the game and in CREDITS.md. A steady 2 s cut from it loops seamlessly under the synth clatter and plays faster with speed, its clicks keeping step with the track links. 32 KB, fetched when the sound first starts.
- **1.2.29.0, engine sound.** The tank engine is a real recording now: "Engine-loop heavy vehicle/tank" by Nayckron, from a car engine loop by qubodup (CC BY 3.0, OpenGameArt), credited in the game and in CREDITS.md. It loops seamlessly under the synth engine, faster as the revs climb and falling back at each gear change; bigger engines sound lower; a turbine keeps its whine over it. 64 KB, fetched when the sound first starts.
- **1.2.28.0, dents and scorch marks.** Where a round strikes a tank in battle, a blackened patch stays on the paint for the rest of the fight, with a bright gouge of bare steel where it bounced off, or a dark hole where it went in. They ride with the tank and turn with the turret; the last eight on the hull and eight on the turret show. Painted in the tank's own shader, so no extra triangles; rewinding takes them off again.
- **1.2.27.0, hit sparks.** Where a round strikes a tank in battle, a spray of sparks flies back off the plate, falling and cooling as it goes: twelve when it bounces off, seven when it goes through, six off the tracks. The strike flash now sits at the place the round struck, turned with the turret. One small glowing pool for the whole battle, inside the phone budget.
- **1.2.26.0, muzzle blast dust.** When a tank fires, the blast throws up a ring of pale dust off the ground under the muzzle, which drifts outward and settles over about a second and a half. On the firing range and in battle; it uses the same dust pool as the track dust, so no extra drawing cost.
- **1.2.25.0, track marks.** A moving tank now leaves two dark ruts on the ground under its tracks: faint on the concrete strip, darker on earth, darkest in the mud pit. They narrow away after about fourteen seconds of watching, and winding a replay back wipes the ground clean. In battle every tank still fighting leaves ruts the way it drives. Each rut is two triangles in one shared mesh, so the eight-tank battle stays inside the phone budget (the battle's dust pool is a little smaller to make room).
- **1.2.24.0, gun recoil.** When a tank fires, in the shooting trial or in battle, its barrel now snaps back a short way and slowly runs out again, and the hull rocks back with the kick and settles. The barrel moves in the shader, like the wheels turn, so the tank is no more meshes than before.
- **1.2.23.0, wear on the metal.** The paint on the hull and turret now rubs through to bare steel in small patches, more on the faces looking up (the deck, the turret roof) than on the sides. A trial tank shows a few scuffs; an endurance run wears it more with every kilometre; a battle tank has seen some use. Mud still covers the wear low down, the camouflage shows round the patches, and the wheels and tracks are left alone. No extra meshes: it is laid on in the same per-tank paint as the mud.
- **1.2.22.0, exhaust smoke.** A tank on the range or in battle now breathes exhaust from its engine deck (at the back, or the front for a front-engined design): a thin grey wisp while it cruises or stands, and a thick dark plume that blows back over the hull when it pulls away or climbs. It shares the dust's one-mesh pool, so the battle stays inside the phone budget. Knocked-out tanks stop smoking this way.
- **1.2.21.0, dust and spray.** A tank on the move now leaves small puffs behind both tracks that swell, rise and fade: pale and thin on the concrete strip, earthy on the obstacle course, and dark, thick mud flung higher in the course's mud pit. Tanks in a battle kick up earth as they drive. Every puff is a copy of one shape, so a whole cloud is drawn as one thing and the eight-tank battle stays inside the phone budget. Endurance laps throw none (a lap is hours long, so a puff would be gone before you saw it).
- **1.2.20.0, camouflage on the wheels again.** A camouflaged tank's wheels carry its pattern once more, and it turns with them; plain paint schemes are unchanged.
- **1.2.19.0, mud on the tanks.** A hard run now shows: tracks, wheels and lower hull take on mud, building up over the endurance run, coming on through the obstacle course's mud pit, and already there in battle. The turret stays clean; the strip and the firing range leave the tank clean.
- **1.2.18.0, the wheels turn with the tracks.** Road wheels, sprocket, idler and return rollers now turn as the tank drives, at trials and in battle, each in step with the moving links. No extra triangles; on camouflaged tanks the wheels take the plain base colour.
- **1.2.17.0, the tracks run round as the tank drives.** At trials and in battle the links now move round the wheels as each tank moves, at its own pace, and stop when it stops. Above a steady crawl they move no faster, so fast runs and the endurance time-lapse do not flicker.
- **1.2.16.0, track links on the trial tanks.** The tracks at trials and in battle are no longer a plain dark band: each shows its links, bare steel with a dark gap between them, a pin and a guide horn, the same on every paint scheme. The links are painted on, so a tank has no more triangles than before; both tracks together are one more piece to draw.
- **1.2.15.0, rival bureaus hang side skirts.** The armour-first bureau fits skirts from the 2001 tender, alongside its tandem warheads; the gunnery-first bureau from the 2016 tender; the light bureau never, as it fights for every tonne. The balance check still passes: the armour-first bureau wins 21 of the 24 runs of the 2001 tender instead of 23, as the skirts' 0.6 t comes off its armour.
- **1.2.14.0, side skirts on the blueprint.** With skirts fitted, the side view hangs a row of bolted plates from the track guard, and the wheels, rollers, sprocket and idler behind them become dashed hidden lines; the front and top views show a thin plate outside each track.
- **1.2.13.0, side skirts.** A new switch on the Running gear tab: side skirts, thin plates hung over the tracks outside the wheels. They weigh 0.6 t and cost 25,000 kr, and take nothing from inside. At trials, a round that comes through the tracks to the lower hull side loses 80 mm more if it is a shaped charge and 10 mm more if it is not. The protection map leaves them out, as it does the tracks. The trial tanks wear a row of the kit's skirt plates when they are fitted, and the side tiles hang on the skirts. Old saves and save codes come in with skirts off. The rival bureaus do not fit them yet.
- **1.2.12.0, the tank kit in the trials: tile panels.** Trial tanks wear the kit's tile panels wherever the design carries tiles (glacis, hull sides, turret cheeks and sides), in the tile colour with dark frames. A tank tiled all over may run to 6,500 triangles.
- **1.2.11.0, the tank kit in the trials (4 of 4): the hull.** The trial tanks have a new hull, still built from your design's own measurements: the upper hull reaches out over the tracks as sponsons, bevelled underneath, its sides leaning in to a chamfered roof, and the tail slopes down at the back. The flat track guards are gone. The engine grille is now the kit's engine deck with its slats, wherever the engine sits. Reactive tiles are still plain blocks for now.
- **1.2.10.0, the tank kit in the trials (3 of 4): turrets.** Each of the five turrets now has its own modelled shape in the trials: the cast dome, the flat low profile, the welded wedge with its arrowhead cheeks, the bustle turret with its long overhang and basket rails, and the low unmanned turret with its gun carried in a cradle on top and a sensor mast. The mantlet, the gun (with its fume extractor and bands), the commander's cupola with periscopes, the sight head and the smoke launchers come from the kit too. The gun now sits where each turret was modelled to carry it, so shots and the muzzle flash start from there. If the kit cannot load, the old shapes are drawn. The hull is next.
- **1.2.9.0, the tank kit in the trials (2 of 3).** The running gear on every trial tank now comes from the kit: spoked road wheels, a toothed sprocket at the engine end, an idler at the other, three return rollers a side, and a hollow track loop you can see the wheels through. The kit (about 120 KB) loads alongside the trial scene and is kept for offline play; if it cannot load, the old simple wheels are drawn instead, so a trial never fails for want of it. A tank is now up to about 5,000 triangles (your pick), so the eight-tank battle budget went up to match. Hull and turrets are still the old shapes; they come next.
- **1.2.8.0, the tank kit (1 of 3).** The trial tanks have a kit of 18 pieces, modelled in Blender for this game: five turrets, two mantlets, the gun, road wheels, sprocket, idler, return rollers, skirt panels, reactive tiles, smoke launchers, cupola, sight head and engine deck. Nothing on screen changes yet; the trials start using it in the next two steps. A check in GitHub rebuilds the kit from its script each time it changes, so the file always matches.
- **1.2.7.1, repo housekeeping.** Nothing in the game changes. From the studio security cycle: the build no longer keeps its GitHub login after checking out the code, `.env` files can never be committed, and Dependabot will open one grouped pull request a month for small package updates (major versions and three.js are left to do by hand).
- **1.2.7.0, part sketches (last batch).** Sketches now cover fire control (sights, rangefinders, stabilisers, computers, night sights, the commander's sight), the powerpack (transmissions, cooling, auxiliary power), running gear (suspension), crew comfort and protection (smoke, fire suppression, spall liner, active protection): 30 more, 66 in all. Every part with something to draw has one.
- **1.2.6.0, part sketches (second batch).** Sketches now cover the hulls, engine position, turrets, barrels, recoil mounts, loading, ammunition stowage and the rounds: 28 more. The guns and engines were drawn again a little larger, after a framing fix.
- **1.2.5.0, part sketches (first batch).** The fitted main gun and engine now show a small line sketch under their description, modelled and drawn in Blender for this game and painted in the page's ink, so it suits both looks. Eight so far: the four guns and the four engines.
- **1.2.4.0, paper you can feel.** The drawing board now has faint paper grain in the Paper look, and a soft cyanotype mottle in the Blueprint look, from two CC0 paper scans (ambientCG Paper 001 and 003, credited in CREDITS.md). The lines stay crisp. About 85 KB more on first load.
- **1.2.3.0, the drawing on its sheet.** Each view now carries dimension lines with arrowheads and the figures on them (hull length, length with the gun, height, width), corner marks round the sheet, and a title strip under it (Side elevation · Sheet 1 of 3 · Metres) in place of the old caption line. The figures are text laid over the drawing, so they stay readable on a phone.
- **1.2.2.0, sharper front, top and cutaway (blueprint detail, 2 of 2).** The front view gains track guards, the tracks end on with link plates and guide horns, headlights, the driver's vision block, tow hooks, the turret's casting line, sight window, coaxial gun port, mantlet bolts, muzzle ring, periscopes and smoke dischargers end on. The top view gains grille slats, two cooling fans, guard seams, stowage bins, headlights, tow hooks, turret periscopes, a vent and the basket. The cutaway hatches the armour where it is cut, the drawing-office way.
- **1.2.1.0, a sharper side view (blueprint detail, 1 of 3).** The side drawing gains road wheels with a tyre line and bolt circle, track links, a toothed drive sprocket at the engine end and a spoked idler, return rollers, a track guard, an engine grille, tow hooks, a weld seam, the turret's casting line, periscopes, a stowage basket, and barrel bands with a muzzle ring. It is drawn in three line weights now. The share card picks up the detail too.
- **1.2.0.0, the new build screen (3 of 3).** The sideways strip of 14 tabs is gone. The design is one list of systems (Hull to Crew and protection, then Readouts and Faults); each row shows what is fitted and a ✕ if it has a fault, and opens to its part rows. A bar along the bottom holds Design, Trials, Bureau and Saves; your saved designs are on Saves.
- **1.1.2.0, part rows (2 of 3).** On the part tabs every control is now one row: its name, what is fitted, and a ✕ if it has a fault. Tap a row to open its options; opening another closes it. The readouts under the parts (ammunition, gunnery, crew stations) fold the same way. The Hull tab goes from about 1,100 px of scrolling to 450 px, Fire control from 3,200 px to under 1,000.
- **1.1.1.0, a shorter build screen (1 of 3).** Each part option is now one line: its name, then the weight and cost it changes, with the description shown only for the fitted one. On a phone held upright the drawing folds away once you scroll the parts, so the list gets about twice the room; tap Drawing to bring it back.
- **1.1.0.0, the ☰ menu.** A menu button in the top bar opens a sheet that holds the settings (sound, paper or blueprint look, a way to the graphics settings), quick ways to the bureau, saves and credits, and "start a new career" (tap twice). Opening it pauses any trial or battle that is playing.
- **1.0.0.0, PR 18: Hull Down 1.0.** The launch version. Crash screen, credits, brand check and releases (PR 18a to 18c) are in; the studio site already lists the game. This merge publishes the v1.0.0.0 release.
- **0.18.2.0, PR 18c: brand check and releases.** `tests/brand.test.ts` holds the studio pieces to the Longlight brand: the official logo files unchanged, the splash in brand colours and Space Grotesk, the credit line, the full studio name and the studio link. `publish-release.yml` publishes a GitHub Release (`v<VERSION>`) each time the version changes on `main`, with that version's line from this log as its notes; a test now fails if a version has no log line.
- **0.18.1.0, PR 18b: credits in the game.** A folded Credits list at the foot of the Saves tab: the studio line, then every font, sound and library with its maker, licence and a link to its source. A test keeps it in step with `CREDITS.md`.
- **0.18.0.0, PR 18a: the crash screen.** If the game breaks, the page is replaced by a plain account, the save code read from what the browser last kept (copy or backup file), a button to start again, and a short fault report (version, fault, browser; nothing about the player). Harmless browser complaints do not trigger it. Add `#crash-test` to the address to see it.
- **0.17.5.0, PR 17f: the challenge of the day on screen.** The Bureau tab opens with the day's challenge: the date, the brief, what the army weighs, and a switch, Work on the challenge. With it on the office works to the day's limits with every part of that time unlocked, the proving ground uses the day's marks, and the career waits (the sandbox and the challenge switch each other off). Enter this design runs the day's trials and shows the order of merit against the three rival bureaus. Kelbo chose as many tries as you like, best counts: the best of the day and the number of tries are kept on the device (`hulldown.daily`) and start afresh at midnight; entering the same design twice is one try. Kelbo chose a short text to copy: four lines with the date, the brief, the placing and the game's address. With this, plan PR 17 is done.
- **0.17.4.0, PR 17e: the rules of the challenge of the day.** No screen yet; that is the next slice. Kelbo chose a one-off tender each day. The date alone decides it (`src/sim/career/daily.ts`, numbers in `src/data/daily.ts`): which career tender it stands on (its technology, proving ground and threats), what the army wants most (armour, gun, pace, upkeep, price or all-round), and how far the weight limit (0, 2 or 4 t) and the cost ceiling (to 90 % or 80 %) are tightened. The three rival bureaus bid as in a career tender, and the player's design is placed among the four. A best-try rule (place first, then marks) is ready for the screen. Nothing reads a clock in the sim: the page will hand it the date.
- **0.17.3.0, PR 17d: offline play and the home screen.** A service worker (`scripts/sw.template.js`, filled in by `scripts/make-sw.mjs` after every build) keeps a copy of the whole game, 24 files, in a cache named `hulldown-<version>-<fingerprint>`, so the game opens with no signal. It deletes only older caches that start `hulldown-`. Kelbo chose a quiet update: a new version downloads in the background and is swapped in the next time the game is opened, under the splash. A web manifest and PNG icons made from the game's own icon let a phone add it to the home screen. Kelbo chose a line in the menu: the Saves tab has a new section, Offline and home screen, with an Add button where the browser allows one and the steps where it does not (iPhone). Tests run the real worker file against a pretend browser. First load 855 KB.
- **0.17.2.0, PR 17c: each tender wants something different.** Kelbo chose to put the balance right through what the army weighs. 1981 now weighs firepower 35 and mobility 25 (was protection 30, firepower 25); 2001 is unchanged (protection 30, firepower 30); 2016 weighs cost 40 and reliability 25 (was protection 35). The briefs say so. `npm run sim` on 24 seeds: firepower leads 1981, heavy leads 2001, light leads 2016; shares 44 / 18 / 38 %. A test now fails the build if one bureau leads every tender or one never wins.
- **0.17.1.0, PR 17b: the balance check.** `npm run sim` runs every tender over 24 seeds with only the three rival bureaus bidding and prints who won, their marks on each count and a verdict (`src/sim/career/balance.ts`, `scripts/sim.mjs`, numbers in `src/data/balance.ts`). Nothing in the game changes. First finding: the heavy bureau leads all three tenders (83 % of wins), firepower takes 17 % and light never wins. The retune is the next slice.
- **0.17.0.0, PR 17a: the sandbox.** First slice of plan PR 17. A Sandbox switch at the top of the Bureau page: every part and generation unlocked, no cost ceiling, any trial. Kelbo chose to pick the weight limit (44 t, 48 t or none) and to share designs with the career. While it is on, the bureau page waits, the first-contract guide is hidden and the project line says sandbox. With no limit the weight bar shows the total only. The choice is kept in `hulldown.sandbox`.
- **0.16.4.0, PR 16e: wind outdoors.** Kelbo chose ambience outdoors only. While a range playback or a battle plays there is a light wind that swells and fades slowly. It comes up gently, stops when the playback is paused or closed, and the office stays quiet. Synth, no files. This completes the cue map for plan PR 16; the range officer voice still waits on the quote.
- **0.16.3.0, PR 16d: sound in the office.** Kelbo chose "every tap too". Every button, tab and fold makes a quiet click; changing the design makes a pencil scratch; the moment a design goes over the weight limit there is a soft two-note warning instead; entering a prototype for the tender brings the stamp down. A press that makes its own sound does not also click, and a dragged slider does not rattle. All synth, no files.
- **0.16.2.0, PR 16c: sound in the battles.** Watching a battle now has sound, heard from beside the tank the camera is with: its engine and tracks, every gun (each side with its own calibre), and a different sound for each way a round lands: a ricochet, a hit the armour holds, a penetration, a round into the ridge, a miss. Far-off sounds are quieter. Nothing plays while paused or while the bar is dragged. Still synth only for the three new strike sounds.
- **0.16.1.0, PR 16b: free recordings over the synth.** Second slice of plan PR 16. Three CC0 recordings from OpenGameArt (`public/audio/gun.mp3`, `hit.mp3`, `short.mp3`; originals in `art/third-party/sounds/`), listed in `CREDITS.md`. `AUDIO.recordings` says which cue each belongs to and how loud; `src/audio/sound.ts` fetches them when sound first starts and plays them over the synth, slowed for a bigger gun. Without them the synth plays alone.
- **0.16.0.0, PR 16a: sound on the range.** First slice of plan PR 16. `src/data/audio.ts` holds every number and the cue map (gun, hit, miss, short). `src/audio/cues.ts` works out what a playback should sound like from what it shows (engine note from the engine and gearbox, track beat from speed, gun from calibre, one cue a round fired and one a round landed), with tests. `src/audio/sound.ts` makes it with the browser's own synth: no sound files, nothing fetched. A Sound button in the header, kept under `hulldown.sound`. First load 770 KB.
- **0.15.3.0, PR 15d: picture quality.** Last slice of plan PR 15. Three tiers in `src/data/graphics.ts` (pixel ratio, smooth edges, how much of the woods is planted). `src/render/frameMeter.ts` times the frames of every 3D view; on Auto the game steps down when the device is slow and remembers it under `hulldown.graphics`. A picker and the last measured frame rate on the Trials tab. First load 762 KB.
- **0.15.2.0, PR 15c: scenery on the range.** Third slice of plan PR 15. `src/render/scenery.ts` lays out woods, skyline hills, a range tower and warning flags as a plain list of shapes, the same on every device, and `buildSolids` joins them into one mesh a colour. On the strip, the course and the shoots. A test holds each range to 5,200 triangles and keeps the lane and the camera side clear. A `density` setting thins the woods, ready for the graphics tiers.
- **0.15.1.0, PR 15b: the paint shop.** Second slice of plan PR 15. Four cosmetic paint schemes in `src/data/paint.ts`, picked on the Trials tab and kept beside the design (`SavedDesign.paint`), so a repaint is never a new build. Two are camouflage: `src/render/camo.ts` makes a small repeating pattern in code (no image files), the same on every device, and the tank's plate is painted with it in the range and battle 3D views. No more meshes or triangles than a plain tank. First load 758 KB.
- **0.15.0.0, PR 15a: the tank on the range.** First slice of plan PR 15 (art pass), made in code as Kelbo chose. `tankShapeOf` now gives a list of parts (boxes, drums, slabs and a lofted turret) and `src/render/tankModel.ts` joins them into one mesh per colour. Five turret shapes in `RENDER.tank.turrets`; tiles drawn from `spec.era`. `tankTriangles` and a test hold a tank to 1,100 triangles.
- **0.14.2.0, PR 14: the guided first contract.** A guide card on every tab walks a newcomer through the first tender (night sight, prototype, report, enter), and the rival bureaus make no revisions on that tender. Kelbo confirmed the glossary, the unmanned turret and the rivals' 2016 picks as built. This finishes plan PR 14.
- **0.14.1.0, PR 14b: the glossary.** `STRINGS.glossary` (43 entries, each with the word beginnings it explains), `src/ui/glossaryWords.ts` (`termsIn`), `src/ui/glossary.ts` (the row of buttons), drawn at the foot of every design office tab. `tests/glossary.test.ts` checks every entry is used by the game and every control has a word explained. Phone test: open the Hull tab, scroll to "Words on this page", tap Glacis, read it, tap it again to close; change the hull and the open word stays open; tap "Show every word".
- **0.14.0.0, PR 14a: the hard-coded-text test.** First slice of plan PR 14 (Teaching). `tests/hardCodedText.test.ts` reads every source file outside `src/data/` and fails on anything that looks like English for the player. It found two: the korona format (`STRINGS.money`) and the army designation "Model 81" (`STRINGS.career.designation`), both now in the string table. Nothing changes on screen. Phone test: money still reads "Kr 2.60M" and an adopted tank is still "Model 81".
- **0.13.4.0, PR 13e: the rivals in generation three.** `LaterPicks` gains `turret`, `active` and `apu`; each bureau has a `later[3]`. The designer can repair `overPowerBudget`, `turretNeedsAutoloader` and `turretNeedsComputer`. `tests/rivalsGen3.test.ts`. Plan PR 13 is complete. Phone test: play to the 2016 tender, send a tank to the range, win or lose the decision, and read the rival tanks on the Bureau tab: one has an unmanned turret, all have active protection.
- **0.13.3.0, PR 13d: the unmanned turret.** `TURRETS.unmanned` (`crewed: false`, `drawKw`, `workload`), research project `unmannedTurret`, `turret.shape` now a tech field. Faults `turretNeedsAutoloader`, `turretNeedsRearEngine`, `turretNeedsComputer`. The interior seats the gunner and commander in the hull nose and moves the front rack and tank across the hull. Commander work source `screens`. Drawn in all three views with two hull hatches and no cupola. `tests/unmannedTurret.test.ts`. Phone test: in the 2016 tender, research the digital computer then the unmanned turret on the Bureau tab, pick it on the Turret tab, tap Fix it on any fault, look at Side, Top, Front and Inside, then send it to the range.
- **0.13.2.0, PR 13c: active protection and power demands.** `protection.active` (none, soft kill, hard kill) with two research projects, an electrical power budget (`electricsOf`, fault `overPowerBudget`), and rockets and missiles marked by how they fly so `traceShot` can have active protection deal with them. The armour trial report says how many it dealt with.
- **0.13.1.0, PR 13b: top-attack and drone threats, roof protection.** Two new threats and the generation-three trial marks: bomblets on both roofs must hold, a top-attack missile is fired for the record. The tender of 2016 uses them and its brief says so.
- **0.13.0.0, PR 13a: the tender of 2016.** `tank2016` in
  `src/data/tenders.ts` (generation three); `PACT_LIMITS_GEN3` in
  `src/data/tuning.ts` raises the bridge class to 48 t. No new parts yet.
- **0.12.3.0, PR 12d: export trials.** `exportTrial`, `strained` and
  `orderOf` in `src/sim/career/exportDesk.ts`; jungle and mountain join
  desert in `CLIMATES` (`src/data/range.ts`), each with how hard its ground
  works the drive and the ride; `Sale.trial` is kept in saves. The Export
  desk card warns of strained parts before a sale and reports the trial
  after it. Plan PR 12 is complete.
- **0.12.2.0, PR 12c: export variants.** `variantBlock`, `sellVariant`,
  `variantCostKr`, `variantFixed` and `variantDesignation` in
  `src/sim/career/exportDesk.ts`; `Sale.variant` keeps the version's
  design; marks and the work-up cost in `src/data/export.ts`. The Export
  desk card checks the design on the board against each customer.
- **0.12.1.0, PR 12b: export sales.** `saleBlock`, `sell`, `secrets` and
  `saleFeeKr` in `src/sim/career/exportDesk.ts`; `Career.sales` (kept in
  saves, one order a customer); fee share, the ministry's standing bar and
  its thanks in `src/data/export.ts`. The Export desk card gets a sell
  button, the ministry's refusal in words, and a stamp once ordered.
- **0.12.0.0, PR 12a: the export desk opens.** Customers and their needs
  in `src/data/export.ts`; `src/sim/career/exportDesk.ts` checks a tank
  against them; a card on the Bureau tab, once a tank is adopted, lists
  each customer, what it asks, and where each tank in service falls short.
  No sales yet.
- **0.11.6.0, PR 11g: rivals fit generation-two parts.** Each bureau's
  philosophy names the newer parts it moves on to (`later` in
  `src/data/opponents.ts`); the bot designer fits them when the tender's
  generation allows and goes back to the Pact round where the tank cannot
  fire the new one. Generation-one tenders are untouched.
- **0.11.5.0, PR 11f: the bureau's own ammunition.** Long rod, tandem
  warhead and gun-launched missile: three research projects, two new
  choices on the Gun tab, three new faults (rod and carousel, missile and
  rifled gun, missile and no digital computer), dearer rounds in the unit
  cost. Old designs load on Pact rounds. 814 tests. This closes plan PR 11.
- **0.11.4.0, PR 11e: intelligence files.** A file on each Accord tank the
  tender expects to meet: gun, front armour, weight and speed as ranges
  that sharpen with every prototype built and every tender that passes.
  The truth is always inside the range. Shown on the Bureau tab. 806 tests.
- **0.11.3.0, PR 11d: research.** The bureau pays for research projects
  that unlock the generation-two parts (digital computer, thermal sight,
  layered composite). A research card on the Bureau tab; unresearched parts
  show "Needs research" in the office and are a fault if fitted. Research
  is kept in the career and the save code. 800 tests.
- **0.11.2.0, PR 11c: the tender of 2001.** A second tender, generation
  two, with its own proving-ground marks (long rod and tandem warheads on
  the armour trial, night as hard as day). After the army decides the
  first tender the Bureau tab offers "Go on to the tender of 2001" (tap
  twice): the grant is added to the budget, prototypes stay behind, tanks
  in service carry on. The office then works to the new tender's limits,
  the locked parts open, and Palisade B joins the duels and battles.
- **0.11.1.0, PR 11b: tandem and improved threats.** Three new Accord
  rounds (120 mm long rod, tandem rocket, tandem missile). A tandem warhead
  sets a reactive tile off first, so the tile adds only 15% of its worth
  against it. New threat tank, Palisade B, with a thermal sight and layered
  composite; the duel and battle screens only list the Accord tanks a
  tender of that generation expects, so it does not show yet.
- **0.11.0.0, PR 11a: technology generations.** Every tender now carries a
  generation, and a design cannot fit a part newer than its tender allows
  (a new fault, "Not to be had yet"). First generation-two parts: thermal
  sight, digital computer, layered composite. The office shows them locked
  with a "Generation 2" tag; the armour material list greys them out. Rival
  bureaus keep to what the tender allows. Nothing unlocks them yet: the
  second tender comes in the next slices.
- **0.10.4.0, PR 10e: the bureau archive.** The Bureau tab ends with "The
  archive": one page for every tank the army has taken, with its
  production, tanks built, stops, exercise results, fees, packages and a
  line for each year. A page opens when the tank goes into production, is
  brought up to date as reports are read, and is kept when a new career
  starts (`hulldown.archive`, the newest 40 tanks). This finishes plan
  PR 10.
- **0.10.3.0, PR 10d: upgrade contracts on the Bureau tab.** A tank in
  service now shows its upgrade contract: what the army asks for, the
  design on the drawing board judged against it (the figure asked about,
  weight, cooling, cost, fee), and why it cannot be fitted if it cannot.
  "Put the service tank on the drawing board" loads it to work from; "Fit
  it as the Model 81A" fits the package. Both take two taps.
- **0.10.2.0, PR 10c: upgrade contract rules (no screen yet).** After a
  year of service the army can open one upgrade contract on a tank, on what
  the year showed: breakdowns, a plate that was holed, a slow first shot,
  crew workload or comfort. A package must keep the hull, turret, gun,
  loading, suspension and cooling, stay inside the weight and cooling the
  design had to spare, and move the figure the army asked about. Fitting it
  costs one tank's price, pays a fee, lifts army standing and adds a letter
  (Model 81A). Reports from the next year are of the upgraded tank. Up to
  three packages a tank. Rules and saves only; the screen is PR 10d.
- **0.10.1.0, PR 10b: production and field reports on the Bureau tab.**
  A tank the army adopts gets its own section: pick the build rate and
  the quality, see what they do to cost, trouble and standing, start
  production, then read a field report for each of six years.
- **0.10.0.0, PR 10a: production and field reports (sim only).** A tank
  the army adopts can now be put into production at a rate and a
  quality, which set what it costs and how often it gives trouble, and
  the army reports on each of its years in service: breakdowns, crew
  complaints, how conscripts shoot in it, and an exercise. Saves from
  before still load. No screen yet: that is PR 10b. Nothing new to
  test on a phone.
- **0.9.3.0, PR 9d: the battle in 3D.** Under the map, "Watch it in 3D"
  opens the battle on the ground it was fought on: ridges, woods, all
  the tanks, tracers, hits and wrecks, and the dark for the night
  ground. Play, pause and a slider. The director follows whichever of
  your tanks is about to fire or be hit; "No. 1" and the rest ride
  with one tank. Loaded only when opened, so the first load is
  unchanged. This finishes PR 9.

- **0.9.2.0, PR 9c: the battle map.** "One battle, as it happened" now
  opens with a map of the ground from above, your platoon at the
  bottom. Play, pause and a slider; a battle plays back at eight times
  its speed. Yours are solid, theirs hollow, a tank out of the fight is
  crossed out and one in smoke is ringed, and the count is written
  underneath.

- **0.9.1.0, PR 9b: the battle screen.** Trials tab, "Send a platoon to
  battle". Pick who it meets, the ground and the two orders; the platoon
  fights 12 battles and the report gives won and lost, tanks lost for
  tanks knocked out, rounds, breakdowns, the three things that decided
  it (each with a Fix button) and any one battle told as it happened.
  The orders are worded for the ground: holding a ridge they read "Open
  fire at once / Hold fire" and "Stay put / Shoot and shift"; attacking,
  "Stand off / Close in" and "By bounds / Straight on". Words only so
  far: the map and the 3D playback come next.

- **0.9.0.0, PR 9a: the platoon battle, sim only.** Nothing new on
  screen yet. Three or four tanks a side (never more than eight) on four
  grounds: holding a ridge, a meeting, an attack on a ridge, a meeting at
  night. Each tank finds, lays and fires as in a duel, and rounds now
  come in from the side they were really fired from. Tanks go from ridge
  to ridge, share targets out, pass on what they find by radio, fire
  smoke, and can break down. The platoon takes two orders: open fire at
  long range or hold until close, and move carefully or fast. A battle
  takes about 3 ms to work out.

- **0.8.7.0, PR 8h: the Saves tab. PR 8 is complete.** Three save slots
  (IndexedDB `hulldown`), a save code to show, copy and paste back, and a
  backup file to download and load. Loading a save puts it in the
  browser's storage and reloads the page. The first save asks the browser
  to keep the game's storage. After 14 days without a backup the tab
  shows "Saves !" and a reminder. Checked in a phone-sized browser: a
  decided career comes back from the code, from a slot and from the file.
- **0.8.6.0, PR 8g: the Bureau tab.** The career can now be played. A
  new Bureau tab in the design office shows the tender (limits, grant, how
  the army weighs a bid), the budget and standing, the chief engineer with
  his three settings and "Look at" links, the prototype shop, each
  prototype's marks and failed tests, and the army's decision with the
  order of merit. The career is kept in the browser (`hulldown.career`,
  `hulldown.advisor`) and survives a reload. The design office now also
  flags a design over the tender's unit cost ceiling. Still to come in
  PR 8: 8h save slots, save code and backup on screen.
- **0.8.5.0, PR 8f: the chief engineer.** No screen yet.
  `src/sim/career/advisor.ts` reviews a design against the tender on
  paper, the same every time and quick enough to run after every change.
  Worst first: what cannot be built; plates that must hold at the armour
  trial and will not (with the round that beats them); firing tests it
  will fail; a slow first shot; loading that will not keep up; the
  sprint, top speed, obstacles and berm; then design warnings, poor
  reliability and a unit cost close to the ceiling. Each remark names
  the control or plate to look at; he never says what to fit. He says
  six things at most and counts the rest. `src/ui/advisorWords.ts` has
  his sentences. Three settings: never, when asked, after every change
  (the default). Working name Radek Stanek.
- **0.8.4.0, PR 8e: save slots, the backup file and the reminder.** No
  screen yet. Three save slots kept in the IndexedDB database `hulldown`
  (`src/persist/slots.ts`), falling back to memory where a browser will
  not open one. Each slot lists when it was saved, the tender's year,
  whether it was won and how many designs are in the chest; what is read
  back goes through the same cleaning and migrations as a save code. The
  backup file is `hull-down-backup-YYYY-MM-DD.txt` with the code on a
  line of its own, and a code is found again even if an editor broke it
  over lines. The game notes the first day it was played and the last
  backup under `hulldown.` keys and counts 14 days to the reminder; it
  also asks the browser not to clear its storage. Checked against a real
  browser database in a headless phone browser.
- **0.8.3.0, PR 8d: the save code.** No screen yet. A whole save (the
  career and the plan chest) packs into one line of text that starts
  `HD1:`: deflated, base64url, with a checksum, so a code spoiled in
  copying is caught and spaces or line breaks picked up on the way do
  not matter. Anything read back is cleaned part by part
  (`src/persist/careerCodec.ts`); a decision that does not add up is
  dropped and the army decides again. Saves carry a format number with a
  ladder of migrations, and `tests/fixtures/save-v1.txt` holds codes
  written by format 1 that every later version must still load. The
  split of PR 8 now runs: 8e save slots, backup file and reminder, 8f
  the chief engineer, 8g the career screens.
- **0.8.2.0, PR 8c: the career itself.** Sim and data only.
  `src/sim/career/career.ts` is the bureau's run as a plain value that
  can be saved: the tender it is on, the ministry's grant, three
  reputations (army, ministry, Pact committee), the prototypes built and
  the army's decision. A first prototype costs four tanks' worth, a
  revision one and a half; three revisions are inside the rule and a
  fourth costs standing with the army and the ministry. The bureau
  enters any one of its prototypes; the army ranks it with the three
  rivals' bids. A winner is adopted as "Model 81"; a loser keeps its
  budget and the career goes on. The Pact counts how many of 16 main
  parts are still the Type 1's.
- **0.8.1.0, PR 8b: rival bureaus revise against the tender.** Sim only.
  A rival now bids the way you do: it draws up its tank, sends a
  prototype to the tender's proving ground and duels, reads the report
  and revises, up to three times (the same rule as yours). A failed
  shoot gets the next better sight, stabiliser or rangefinder; a failed
  sprint or slope a stronger engine; a failed trench a longer hull; a
  holed plate more of the armour, taken from elsewhere inside the same
  weight. A revision that marks no better is dropped. The heavy bureau
  is now real competition: over 30 trial seeds it beat a Type 1 with
  only a better night sight about two times in three.
- **0.8.0.0, PR 8a: the first tender and how a bid is marked.** Sim and
  data only; nothing new on screen. `src/data/tenders.ts` holds the first
  tender (1981, an improved Type 1: the Pact limits, a unit-cost ceiling
  of Kr 3.2M, the usual range marks but four night targets hit, duels with
  the Warden and the Palisade) and the scoring table.
  `src/sim/career/score.ts` puts any bid through that proving ground and
  those duels, marks it out of 100 on protection, firepower, mobility,
  reliability and cost, weighs the five as the tender says, takes marks
  off for each range test failed, and ranks the bids. PR 8 is split to
  keep each piece phone-sized: 8a this, 8b rivals revise against the
  tender, 8c the career (phases, budget, revisions, reputations, the
  decision, designations), 8d saves and the `HD1:` code, 8e the chief
  engineer, 8f the career screens.
- **0.7.3.0, PR 7d: the duel screen.** Trials tab, "Send it to the
  duels". Pick one of five opponents (three rival bureaus, two Accord
  tanks) and read what is known of its tank, the score over all five
  grounds, and a card for each ground: won, lost and drawn as numbers and
  a patterned bar, who got the first round off, how each tank's rounds
  went, up to three things that decided it (each marked For or Against,
  with a fix button that opens the control or the plate), and any one of
  the 20 duels told round by round. PR 7 is done with this.
- **0.7.2.0, PR 7c: a duel fought many times, and what decided it.** The
  last piece with nothing on screen. A duel is fought 20 times on each
  ground and the results added up: won, lost and drawn; who got the first
  round off; rounds fired, hit and through for each tank; which of the
  tank's plates were holed. From those the report names up to three things
  that decided it, heaviest first, each with a duel that shows it and the
  control or plate that would change it: shot first or outdrawn, never got
  a round off, missing, hits doing nothing, one plate letting most of it
  through, the ammunition going up, fire; and on the good side shooting
  first, the armour holding, and getting through. The thresholds are in
  `src/data/duel.ts`.
- **0.7.1.0, PR 7b: the one-against-one fight.** Still nothing new on
  screen. Two tanks meet at a set range on set ground and fight it out:
  each crew finds the other, ranges, lays and fires as it does on the
  range, and each round that lands is followed through the armour and the
  inside as in the armour trial. Five grounds: a meeting at 1500 m, the
  same at 2500 m, attacking a tank behind a ridge, holding the ridge, and
  a meeting at night at 900 m. The tank's own sense is simple: after two
  hits on one part that do nothing the gunner tries the other part, after
  three in all the crew changes round, and a tank that is holed and can
  still fight fires its smoke once. Losing crew slows the rest. The same
  tanks, ground and seed always give the same fight. Numbers are in
  `src/data/duel.ts`.
- **0.7.0.0, PR 7a: who the tank is measured against.** Nothing new on
  screen yet; this is the groundwork for duels. Three rival bureaus each
  have a way of thinking (heavy and well protected; light and cheap;
  firepower first), and a bot designer builds each one's tank from the
  same parts list, under the same limits and checks as the player's. The
  same bureau and seed always give the same tank; different seeds give
  different ones. Two Accord threat tanks are drawn up from the same parts
  but fire Accord rounds: the Warden (105 mm, plain steel) and the Palisade
  (120 mm, layered armour). Their numbers are in `src/data/opponents.ts`.
- **0.6.6.0, PR 6g: trial results side by side, with a ghost.** The
  side-by-side screen now sends both builds through the range under the
  same conditions and shows every measured thing for each: tests passed,
  the sprint, top speed, each obstacle, the endurance run, hits on each
  shoot, time to first shot, the loading drill, rounds through the armour
  and the height over the berm. Each has a tick or a cross for the mark
  and an arrow with "better" or "worse". The speed chart draws the later
  build as a solid line and the earlier as a faint dashed ghost. The
  Radan baseline is now named "Type 1" (Kelbo's choice). This is the
  first playable: design, proving ground and report work end to end.
- **0.6.5.0, PR 6f: prototype revisions and the side-by-side view.**
  Sending a design to the range now builds a prototype and keeps it as a
  numbered revision (only when the build has changed; a new name does not
  count). The Trials tab lists them with weight and cost, can put any one
  back on the board (two taps), and can set any two side by side, or one
  against the drawing board: parts changed, armour changed layer by layer
  and tile by tile, weight by area, and every readout that moved, each
  with an arrow and the word better or worse. Readouts that did not move
  fold away. Old saves read as having no revisions yet. Trial results
  side by side, with the ghost, are 6g.
- **0.6.4.0, PR 6e: the report's share card.** At the foot of the
  after-action report, "Make a share card" draws the report as one
  picture, 1080 by 1350: the design's name, project number and weight, the
  pass stamp, the count of rounds, the worst round's path on the cutaway,
  and the three things that decided the trial, over the studio's credit
  line. Share sends it through the phone's share sheet where the phone
  takes picture files; Save picture downloads it. Always the paper look.
  Nothing is stored or sent anywhere by the game. Its sizes and colours
  are in `src/data/card.ts`.
- **0.6.3.0, PR 6d: the after-action report.** A new card at the end of
  the range, after the armour trial and the berm. It opens with a count
  (rounds fired, stopped, through, tracks broken) and "What decided it":
  the three things that mattered most, each with a button to see the round
  that shows it and a fix link to the plate or part to change. Then every
  round on one strip (a tick above the line was stopped, a bar below went
  through, longer for worse), stepped through with two buttons or by
  tapping the strip. The picked round's path is drawn on the cutaway, from
  the side or from above, with what it met: the angle, each layer and
  whether it held, each thing reached inside and what became of it,
  fragments, fire. Last come the crew by station and the parts hit. The
  weights that rank the findings are in `src/data/report.ts`; the analysis
  is `src/sim/trials/afterAction.ts`.
- **0.6.2.0, PR 6c: the armour trial and the hull-down berm.** Two new
  tests on the range, so a visit is now nine tests. The armour trial fires
  three real rounds at each named plate: they land where they land, what a
  round goes through varies a little, and a reactive tile works once. The
  plates that must hold decide the pass; the rest are fired for the record
  and show where the tank is weak, each with a link back to that zone on
  the Armour tab. The berm test noses the tank up the back of a ridge and
  measures how much shows over the crest with the gun laid level: more gun
  depression, less tank showing. A side-on picture shows what is hidden.
- **0.6.1.0, PR 6b: a shot followed all the way.** The hit model itself.
  A shot is now a line that strikes the tank at a real angle, goes through
  the layers of whichever zone it meets, and then carries on inside to
  whatever lies on its line: crew (out of action), rounds (may explode),
  fuel and the engine (may burn), the gun, the sight, the gearbox. Each
  thing takes something out of the round until it stops. Fragments off the
  plate, fire suppression, blow-out panels, armoured bins, tracks in the
  way and used-up reactive tiles are all in. On the Armour tab the test
  shot now carries on "Behind the armour" when it gets through, listing
  what it reaches and the chances. The armour trial that fires real shots
  with luck is 6c.
- **0.6.0.0, PR 6a: what is inside the armour.** The first piece of the hit
  model. Every design now has an inside worked out from its choices: a seat
  for each crewman, the gun's breech, the gunner's sight, the autoloader,
  the racks of rounds, the fuel tanks, the engine and the gearbox, each
  with a place and a size. An "Inside" button on the blueprint draws it on
  the side and top views, with a key and a line saying where the rounds and
  the fuel are ("22 in the autoloader under the turret, 6 beside the
  driver"). Nothing is hit yet; that is 6b.
- **0.5.6.0, PR 5g: the shoots in 3D.** Each gunnery card on the range
  (halted, on the move, night) has a "Watch the run" button. It plays the
  shoot the tank really fired, target by target: the board stands at its
  range, the gun flashes, the round flies for as long as it really flew and
  leaves a mark where it landed, and a board that is hit goes down. A line
  under the picture says what is happening ("Miss: 1.2 m left.", "Not seen.
  Past the reach of the night sight."). On the move the tank drives, or
  halts for each shot if it has no stabiliser; at night the range is dark.
  Same grey boxes, cameras, Play and scrubber as the driving tests, and
  three.js is still only fetched on the first watch. This finishes plan
  stage PR 5.
- **0.5.5.0, PR 5f: barrel length and recoil mount.** Two new choices on
  the Gun tab. Barrel length (short, standard, long): a longer barrel
  throws every round faster, so rounds fly flatter and kinetic rounds go
  through more, but it is heavier and dearer and whips when the tank is
  moving. The blueprint draws the barrel to its length and the ammunition
  list shows the rounds as that barrel fires them. Recoil mount
  (short-stroke, standard, long-stroke): a longer stroke lets the gun sit
  in a smaller turret ring and rocks the tank less, so the gunner sees
  where a shot fell and corrects the next one better; it costs weight,
  turret room, money and some reliability. The Gunnery box has a new line
  for how much of a misjudged range the next round puts right. Designs
  saved before this load with the standard barrel and mount.
- **0.5.4.0, PR 5e: comfort and fatigue.** The tank now has a comfort
  score out of 100, from the crew fittings, the suspension and where the
  engine sits. Each crewman tires by the hour: faster at a busy station,
  faster in an uncomfortable tank. A tired crewman is slower at every job.
  The Crew tab shows comfort and how tired each station is after 8 hours,
  and the Gunnery box shows the first shot fresh and after 8 hours. The
  range now fires its three shoots and the loading drill at the end of the
  day, 8 hours in, and each card says how tired the crew was. When a fresh
  crew would have passed, the card says so and its Fix button goes to crew
  comfort. Marks moved to suit: first shot 22 s, loading drill 3.3 rounds a
  minute, and targets on the move now stay up 34 s.
- **0.5.3.0, PR 5d: crew stations.** Each crewman now has a workload of
  his own, shown as a bar on the Crew, Fire control and Readouts tabs with
  what adds to it and what eases it. The commander's workload sets how fast
  targets are found, the gunner's how fast the gun is laid, and whoever
  works the rangefinder how fast the range is taken. With no loader the
  commander carries the radio and the lookout as well (+12). The optical
  rangefinder is the commander's job; the lines in the sight and the laser
  are the gunner's. The old single "crew workload" is now the busiest
  station.
- **0.5.2.0, PR 5c: the loading drill and turret faults.** A seventh test:
  the crew fires 20 rounds as fast as the gun can be fed, and the card shows
  a bar for every round. A human loader tires (taller bars), a machine keeps
  its pace, jams now and then (J) and is fed by hand once it is empty (H).
  Mark: 3.7 rounds a minute kept up. Turret parts can now fail before a
  shoot: the crew falls back on the plainest way of doing that job, the card
  says so, and its Fix button goes to that part.
- **0.5.1.0, PR 5b: the gunnery tests.** The proving ground now has six
  tests. The three new ones are shoots: halted (six targets from 800 to
  2400 m, sabot and shaped charge), on the move (four targets, 600 to
  1500 m) and at night (five targets, 400 to 1200 m). The crew gets two
  rounds a target and corrects after a miss. Each card shows the score and
  its mark, a board with every shot on it (a dot for a hit, a cross for a
  miss), each target in turn, and what most of the misses came from, with a
  Fix button to the part. The halted shoot also marks the time to the first
  shot. Every shot is rolled from the project number, so the same design
  shoots the same score every time.
- **0.5.0.0, PR 5a: the gunnery model.** The design office now works out how
  the tank shoots, and shows it in a Gunnery box at the foot of the Gun and
  Fire control tabs and on Readouts: time to first shot (halted and on the
  move), rate of fire fresh and kept up over 20 rounds, the chance of a hit
  on the move and at night, and a table of first-round hit chance at 500 to
  2500 m for each round. A rifled gun groups its shots tighter; a smoothbore
  throws them faster and flatter, so it forgives a badly judged range. A
  better rangefinder mostly helps slow rounds at long range. A tank with no
  stabiliser halts to shoot; one-plane wanders sideways on the move. A human
  loader tires round by round, sooner with a heavy round or a cramped
  turret; an autoloader keeps its pace, loses a little to jams, and is fed
  by hand once it is empty. No range tests for it yet: they are 5b.
- **0.4.5.0, PR 4f: the range runs on its own thread.** Sending a design to
  the proving ground now hands the tests to a Web Worker, a second thread
  beside the page, and shows the report when it answers. Nothing looks
  different today, because these three tests take about a thousandth of a
  second. It matters from PR 5 on, when gunnery and armour trials take real
  time: the page will stay smooth while they run. A phone that cannot start
  the worker runs the same tests on the page and gets the same report. This
  finishes plan stage PR 4.
- **0.4.4.0, PR 4e: the endurance run in 3D.** The endurance card has a
  "Watch the run" button too. It plays the 300 km as a time-lapse of under
  half a minute: the hours and kilometres count up fast while the tank is
  seen driving each leg in turn, on the road, the range tracks, the hills
  and the rough ground. A slow tank is seen to crawl. At each breakdown the
  tank stops and a caption says what broke and how long it cost. When an
  overloaded engine or transmission is wrecked, smoke rises from the engine
  deck and the run ends there. Pause, the scrub bar and the four cameras
  work the same as on the other two tests.
- **0.4.3.0, PR 4d: pause, scrub and cameras.** The 3D view has a Play /
  Pause button, a bar that shows how far through the run it is and can be
  dragged to any moment, and four cameras: Director, Side, Behind and Above.
  Director is the default. On the strip it cuts between cameras that travel
  with the tank. On the course a camera stands beside each obstacle and
  turns to follow the tank over it. At the end the button reads "Again".
- **0.4.2.0, PR 4c: watch the run in 3D.** The acceleration test and the
  obstacle course each have a "Watch the run" button on the proving ground
  screen. It opens a small 3D view above the numbers and plays the run back:
  a plain grey-box tank, built from the same measurements as the blueprint,
  drives down the strip or over the trench, the step, the mud and the slope.
  It tilts over the step and up the slope, sits lower in the mud, and stops
  where the report says it stuck. A line under the picture shows time, speed
  and distance. "Watch again" replays it, "Close" puts it away. The strip
  plays at four times real speed and the course at twice. The 3D code
  (three.js) is only fetched when a run is first watched, so the page opens
  as fast as before. A phone that cannot do 3D says so and the report still
  has everything.
- **0.4.1.0, PR 4b: the endurance run.** A third range test: 300 km over
  road, range tracks, hills and rough ground. Each part has a load it is
  rated for. Within it, a part gives trouble now and then and the crew mends
  it at the roadside. Over it, trouble comes fast: narrow tracks get thrown
  again and again, an overloaded suspension breaks arms, and an overloaded
  transmission or an engine too hot for its cooling breaks for good and the
  tank is towed in. The report draws the run leg by leg with a mark where
  each thing broke, and lists every overloaded part with a "Fix" button,
  whether or not it broke this time. To pass, the tank has to finish with no
  more than one stop. Tracks now have a weight rating that grows with their
  width, with a new warning in the Faults tab. The Reliability readout comes
  from the same model, so it now drops hard for an overloaded part.
- **0.4.0.0, PR 4a: how the tank moves, and the first two range tests.** A
  new Trials tab sends a design with no faults to the proving ground, which
  opens as its own screen. Two tests so far. Acceleration and top speed: a
  standing start down the strip, with the 0 to 32 km/h time, the top speed
  and a speed chart. Obstacle course: a 2.7 m trench, a 0.8 m step, a mud pit
  and a 30 degree slope, each passed or failed with the reason and a "Fix"
  button that opens the part. Narrow tracks on a heavy tank bog in the mud, a
  weak engine stalls on the slope, a short hull drops into the trench and an
  overloaded suspension sags too low for the step. Readouts gain steepest
  slope, trench, step and ground clearance. Top speed now comes from the same
  model the range uses.
- **0.3.3.0, PR 3d: the quick test shot.** A "Test shot" box in the Armour
  tab fires the chosen round at the zone you are working on. Pick the angle
  (square on, or 15 to 60 degrees off), and where the zone has reactive tiles,
  whether the shot meets a tile or bare plate. The section view shows how far
  the round gets, and a list under it shows what each layer took from it. A
  kinetic round that meets the plate more than 80 degrees from square skids
  off. The answer comes with its margin of error (12 %). This finishes plan
  stage PR 3: the armour is a small toy to try.
- **0.3.2.0, PR 3c: reactive tiles.** A "Reactive tiles" box at the bottom of
  the Armour tab. Each zone has a grid of tile places; tap a place to fit or
  strip a tile. Places under a hatch, a sight or the exhaust are blocked, and
  the rear plates, belly and mantlet take none. A tile adds 250 mm against
  shaped charges where a shot meets one, nothing against kinetic rounds, and
  costs weight and money. The drawing shows the tiles where they are fitted,
  each marked by how it stands up to the chosen round; the plate around them
  keeps its own hatching. Tiles are saved with the design.
- **0.3.1.0, PR 3b: armour zones on the drawing, ammunition and the
  protection map.** With the Armour tab open the blueprint shows each armour
  zone as a face you can tap; the Front, Side and Top views show the zones
  they see square on. Pick a round and a range under "Protection map" and
  every zone is marked holds, marginal or fails, by mark and hatching as well
  as colour. The round list covers kinetic rounds and shaped charges, so both
  maps are there. The Gun tab lists the Pact ammunition for the chosen gun.
- **0.3.0.0, PR 3a: armour layers.** A new Armour tab. Pick one of the 13
  zones, build its stack of up to four layers (material and thickness), and
  see what it stops against kinetic rounds and shaped charges. A section view
  draws the layers to scale, leaning at the plate's slope, with a level shot
  through them. Each material has its own strengths and a thickest plate;
  inserts and air gaps need a steel plate on both sides. Slope now costs
  weight on the turret as well as the glacis. The baseline is now 42.0 t.
- **0.2.3.0, PR 2c: save, load, names and project numbers.** Designs are
  kept on the device as you work and are still there after a reload. A new
  Designs tab names the design, starts a new one from the baseline, copies or
  scraps one, and lists the designs on file (up to 30) with weight, cost and
  fault count. Each design gets a project number from 101 that is never
  reused. "Start again" now keeps the name and number.
- **0.2.2.0, PR 2b: the blueprint.** Side, top and front views drawn from the
  spec, with a Side / Top / Front switch. The drawing changes with the hull,
  glacis, turret, gun, wheels, tracks, engine position, hatches and sights.
  Tapping a part of the drawing opens its control. "Start again" moved to the
  Faults tab.
- **0.2.1.0, PR 2a: design office, parts and readouts.** Pick parts on seven
  tabs, sliders for the numbers, a live weight bar and headline numbers, a
  Readouts tab, and a Faults tab whose "Fix it" buttons jump to the part.
  Each option shows what it would do to weight and cost, and any fault it
  would cause. The design is not saved yet (PR 2c).
- **0.2.0.0, PR 1: the vehicle model.** Spec format, generation-one parts,
  materials and tuning tables, weight, space and cost roll-up, derived stats,
  constraint checks that name the part to fix. The Radan baseline ("Pattern
  3", working name) comes out at 42.2 t against the 44 t Pact limit. The page
  shows its data sheet until the design office arrives in PR 2.
- **0.1.0.0, PR 0: scaffold and deploy.** Vite, TypeScript, Vitest, ESLint
  with the sim bans, deploy workflow, studio splash, empty blueprint sheet
  with paper and blueprint looks. Plan questions Q1 to Q9 answered.

## Notes

- PR 2 is split into three small PRs: 2a parts and readouts (0.2.1.0), 2b the
  blueprint drawing (0.2.2.0), 2c save, load, names and project numbers
  (0.2.3.0). PR 3 is then 0.3.0.0, so PR 6 lands on 0.6.0.0 as the plan says.
- PR 3 is split the same way: 3a armour layers, protection numbers and the
  section view (0.3.0.0), 3b armour zones on the blueprint, the Pact
  ammunition lists and the two protection maps (0.3.1.0), 3c reactive (ERA)
  tiles (0.3.2.0), 3d the quick test shot (0.3.3.0). PR 4 is then 0.4.0.0.
- PR 4 is split too: 4a the mobility model with the acceleration test and the
  obstacle course, shown as a report (0.4.0.0), 4b the endurance run and
  stress-based breakdowns (0.4.1.0), 4c the grey-box 3D range that plays the
  runs back (0.4.2.0), 4d the director camera, pause and scrub (0.4.3.0),
  4e the endurance run played back in 3D as a time-lapse (0.4.4.0), 4f the
  trials run in a Web Worker so a slow phone stays smooth (0.4.5.0). All six
  are done.
- PR 5 is split as well: 5a the gunnery model and its readouts (0.5.0.0),
  5b the static, moving and night gunnery tests on the range (0.5.1.0), 5c
  the loading drill and turret parts that fail in a shoot (0.5.2.0), 5d crew
  stations and their workload (0.5.3.0), 5e comfort and fatigue (0.5.4.0),
  5f barrel length and recoil mount (0.5.5.0), 5g the gunnery tests played
  back in 3D (0.5.6.0). All seven are done.
- PR 6 is split too: 6a what is inside the armour and the cutaway
  (0.6.0.0), 6b a shot followed through the armour and the inside, with the
  damage it does and the protection systems, 6c the armour trial and the
  hull-down berm on the range, 6d the after-action report (0.6.3.0), 6e
  the report's share card (0.6.4.0), 6f prototype revisions and the
  side-by-side view of two designs (0.6.5.0), 6g trial results side by
  side with the earlier revision as a ghost (0.6.6.0). All seven are done.
  (The share card was first folded into 6d; it is its own small PR so the
  report stays readable on a phone.) The plan calls the first playable
  0.6.0.0; with the split it is the last of these, and that is where to
  stop for Kelbo to play and decide on voice.
- PR 7 (duels) is split as well: 7a the opponents, built by bot designers
  (0.7.0.0); then 7b the one-against-one fight and the single-tank AI, 7c
  runs over several seeds and the duel report (0.7.2.0), 7d the duel
  screen in the Trials tab (0.7.3.0). All four are done. Kelbo said to carry on past the first playable on 11
  November 2026; voice is still his to decide.
- 6a moved the measurements the blueprint shares with the 3D range (turret
  centre, engine bay, gun height, bustle) from `src/data/drawing.ts` to
  `src/data/layout.ts`, because the hit model now uses them too. The
  numbers are the same.
- 5d retuned three numbers. The first-shot mark went from 21 s to 20 s,
  because the gunner is no longer slowed by the commander's extra jobs (the
  baseline now fires in 18 s; stadia lines and no computer still miss the
  mark). A tank with no stabiliser now rocks more after its halt, and the
  one-plane stabiliser holds a little better, so the moving shoot ranks them
  none, one plane, two planes (about 1 in 4, 1 in 2 and 9 in 10 visits
  passed).
- 5e moved the marks again, because the range now shoots with a crew 8
  hours tired. The baseline fires its first shot in 18 s fresh and 21 s
  tired, against a 22 s mark; stadia lines or no computer still miss it,
  and stadia lines with improved crew fittings pass. The loading drill mark
  went from 3.7 to 3.3 a minute. Targets on the move stay up 34 s, not 30,
  so the one-plane stabiliser still gets its second round away.
- The firing marks are a Pact standard for now, like the driving marks.
  The baseline passes each shoot about nine times in ten; which time is
  down to the project number. From 5c a turret part (sight, rangefinder,
  stabiliser, computer, night sight, commander's sight) can fail before a
  shoot: about one shoot in thirty for the baseline, more with the less
  reliable parts. The same part fails on the same project number until it is
  swapped for another.
- Gunnery numbers are quoted for the proving ground's trained crew.
  Conscripts aim 30 % wider and take 35 % longer; that starts to matter in
  field reports (PR 8). The scatter of the Pact rounds was retuned in 5a so
  rifled and smoothbore guns differ: rifled rounds group tighter.
- The range marks (12 s to 32 km/h, 50 km/h top speed, the course as built,
  one stop on the endurance run) are a Pact standard for now. Tenders set
  their own marks in PR 8.
- The endurance run's luck is seeded by the project number. The sim also
  knows a desert climate (cooling sheds 15 % less), with no screen for it
  yet: export trials are PR 12. Sights, autoloaders and the other turret
  parts count in the Reliability readout but are not worn by the endurance
  run; they get their turn in the gunnery tests (PR 5).
- Reactive tiles work once in a real trial. That wear arrives with the hit
  model in PR 6; the design office shows a fresh tile.
- The section view shows armour only. The interior (crew, ammunition, fuel,
  engine) joins it in PR 6, when the hit model needs an interior layout.
- Left out of the spec on purpose, to be added when its PR needs it:
  driver position and where each crewman sits (PR 6, when hits need them).
- The recoil mount does not change how fast the gun fires: the loader is
  always slower than the gun settling. What it changes is how well a miss
  is corrected, and the turret ring. A heavier tank does not rock less yet.
- All PR 1 numbers are first-pass game values. Expect them to move once
  trials exist.
- The repo is `Jxstrr0/Hull-Down` (the plan said `HullDown`). The live site
  is `https://hulldown.longlight.games/`.
- Studio site listing: Kelbo wants it added now but hidden (`"hidden": true`
  in `projects.json`). It needs a cover image first; see the plan, section 15.
- **1.8.6.16, A build tool updated.** Security cycle, 4 December 2026: `cross-spawn`, a helper the lint and test tools use, goes from 7.0.6 to 7.1.2 in `package-lock.json` (two command-injection bugs that only affect Windows). Nothing changes in the game.
