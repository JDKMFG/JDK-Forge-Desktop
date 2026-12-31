# JDK Forge change log

Newest first. Entries before 3.13.0 were written up afterwards from the project notes.

## 3.32.0 - Gravity and motion, uniform resize grip, Hardware tab, clearer boolean tools

### Gravity and motion

- New Gravity and motion panel (Simulation menu). Every loose part, or a whole folder, becomes one rigid body with its mass, centre and spin resistance worked out from its shape and material. Gravity pulls every body the same, so a lead ball and a plastic ball fall together.
- Add hinges, ball joints, sliders, ropes (straight, or over a pulley, or with a pulley that hangs from a part) and springs, then press Run. Pause, Reset (puts every part back exactly), and speed from a quarter to double. Parts named ground, base, frame, stand, post and so on stay fixed; a Fixed box on each part overrides that.
- Four examples to start from: a pendulum, two weights over a pulley, falling balls of lead, steel and plastic, and a weight on a spring. The tests check them against the textbook numbers (pendulum period, rope pull, acceleration, rolling, bounce).
- Joints and fixed boxes are saved with the project. Parts collide with the floor only, not with each other. The flight Simulator tab is unchanged.

### Assembly mode

- New Assembly mode at the top of the Hardware tab. Press Start, choose a fastener, and tap holes in the view. Forge finds what lies under the hole, adds the fastener at a standard length that fits, cuts the matching clearance, tap or insert holes in plastic parts that do not have them yet, and counts it in the part's joint. Orange dots are free holes, green dots already hold a fastener, and a label shows what will be added before you tap. Esc stops, and each tap is one undo step.
- Fasten an arm to a motor mount by tapping the holes of the arm: the screws go into the part under it. Fasten a circuit board by tapping its mount holes: the screw goes through the board into the tray, and if the tray already has heat-set inserts under the board the screws go into the inserts. Electronics parts are never cut.
- Fasteners to choose from: socket head and countersunk screws, hex bolt with a hex, thin, nylon-lock or flange nut, heat-set insert with screw, dowel, roll and clevis pins, and blind rivets. Screws and bolts can take a flat, fender, split lock or tooth washer under the head (and under the nut). Glue, tape, hook and loop, ties, straps, snaps and fused set the joint of the part you tap and add no part.

### Slice and mesh tools

- Cut with a plane is now Slice, in the Mesh menu. A plane is drawn in the view, with the line where it meets the part. Choose Cut and close the walls (keep both pieces, or only the side above or below) or Add points along the line and leave the shape as it is.
- Right-click wheel: six mesh tools on the right of the circle (Simplify, Slice, Smooth vertices, Subdivide smooth, Round corners, Repair mesh) and the six hardware tools you used last on the left. Shift+1 to 6 and Alt+1 to 6 pick them. Wheel settings choose which tools they are.

### Fixes

- Heat-set inserts: the brass part is now no wider than its pocket, the cutter overshoots by only 0.05 mm, and a pocket that would break out through a thin wall is refused with a message instead of nicking the wall.

### Modeling

- Transform tool: a round grip with a two-way arrow at the lower-right corner of the selection box resizes everything evenly. Drag out to grow, in to shrink, Ctrl snaps to 0.1. A live label shows the factor and the new size. It also works with the Scale tool and for selected points in Edit mode.
- Rotation rings snap: a new Angle box in the options bar sets the step (15 degrees to start). Tick Snap, or hold Ctrl, and a ring turns in that step. A dial with tick marks and a readout draws while you turn.
- Move tool: Shift-click more parts in the view (or Ctrl-click in the Objects list) and one drag moves them all as a group.
- Pressing Escape or Enter during a handle drag no longer clears the selection.

### Boolean tools

- The Tools tab section is now Combine and cut shapes (Boolean). It names the base part, which is the part you clicked last and the one that stays, and lists the other parts.
- Buttons read Merge (Union), Subtract and Intersect, each with a one-line description and a tooltip, and each has its own icon. A new Keep the other parts switch leaves the cutting parts in the scene instead of deleting them.
- Mesh menu entries are renamed to match. Join is now Join into one object (no cutting), and its message says nothing was fused. Messages after an operation say what happened in plain words.

### Objects list

- Each part shows its approximate weight beside the eye, from its volume and material. Folders show the total.
- Material moved out of the Mesh section onto each row, with a Shore A box for rubber and TPU parts and a bends X mm chip for long thin parts (a rough solid-bar estimate: hollow parts bend more).
- Drag rows to put parts in a new order, drop on a folder to move a part inside, drop on a row edge to place before or after, drop on the empty space below the list to bring a part to the top level. Folders can be reordered and nested. A selection moves together and one undo reverses a drop.

### Menus and tabs

- New Hardware tab beside Electronics: hardware library, standard objects, belts and chains, strength tables, stock library, heat-set insert sizes and the related tools.
- The Hardware tab is now a set of small collapsible menus instead of pop-ups: Screws and bolts (head shape, size, length, thread data and where the hole goes), Nuts and washers, Standoffs, Heat-set inserts, Pins and retainers, Control linkage, Shafts, wheels, rails and couplers, Belts, chains and pulleys, Springs, Rods, tubes, sticks and strips, and Cable and wire spool. Set the options and press Add right in the tab. Threads are drawn as a plain shank (the thread pitch, tap drill and clearance are shown, and the hole menu cuts the right hole). Each section remembers whether it was open.
- The Print tab is now a Print menu on the top bar. The View tab is now a dropdown under the Render button.
- Every premade object now spawns with a fitting material: screws and fasteners steel, circuit boards FR4, chips silicon, weights lead and so on. New material rows for silicon and pure lead.

### Generators

- Heat gun mount: new clamp opening setting (74 mm by default, 0 keeps the old barrel plus liner size).
- New Cable and wire spool generator (Custom menu and Hardware tab): a spool with a length of wire or cable wound on it, some of it paid out. Set the length in feet, wire thickness, how much is paid out, flange diameter and winding width. It lays the turns in neat layers, tells you the turns, layers and finished diameter, and says plainly if the wire does not fit. Spool and wire come out as separate parts so the wire has its own material and weight.

### Gear clock

- The clock now runs on nothing but the weight. A 4 ft length of 2 mm cable is coiled on the drum, runs down under the movable pulley and up to a fixed eye, and comes off the drum twice as fast as the weight falls. The panel shows the energy the weight gives up each hour, how much reaches the escape wheel and the pendulum, and how long one winding lasts (about three and a half days).
- The frame stands about 390 mm taller, like a longcase clock, so the weight has room to fall. The drum is wider with two flanges, the wire has its own orange part, and Wind the weight puts the wire back on the drum. Older saved clocks with the two cable boxes still work.

### Tutorials

- Glider guide, Connect the wires: now explains what a power, signal and ground wire does, why the wires come in pairs, and gives the reason for each group of the 24 wires (battery, motor, regulator, grounds, throttle pulse, I2C sensor, servos), plus how Forge checks the wiring and what to try if a real aircraft does not respond.
- The circuit diagram, speed controller, flight computer and servo steps explain why each connection exists. The drone guide explains why a servo needs three wires and how a label joins two pins.

## 3.31.0 - Desktop app support, and renaming works everywhere

### Desktop app

- Forge now has hooks for the new JDK Forge desktop app (Windows, Mac, Linux). Inside the app, Help, Install as an app shows its version, whether a newer version of the page has been downloaded, and buttons to check, restart into it, open the releases page, or go back to the version that came with the installer.
- When the desktop app has downloaded and checked a newer version, a bar offers Restart now and Later. Nothing restarts by itself, so an open project is not lost.
- In a browser none of this shows and nothing changes.

### Fixes

- Double-clicking an object or a folder in the list now opens a rename box inside the page. The browser's own prompt box was blocked in frames and does not exist in the desktop app, so renaming did nothing there.
- Double-clicking an object in the list now really renames it. A line left in the list code switched the double-click off again every time the row was clicked, so in Object mode the rename never opened, in a browser or in the desktop app.

## 3.30.0 - Menus regrouped, Export all for assemblies, Machining parts fixed

### Menus

- The dropdown menus no longer run off the screen. Every menu now opens with its items in headed groups, the long ones in two or four columns, and any menu taller than the window scrolls. At 1366 x 768 nothing needs scrolling.
- New bar: File, Edit, Add, Custom, Object, Mesh, Engineering, Make, Science, View, Help. The Fasteners and Tools menus are gone: their entries moved into the menus below.
- File now holds only project and export commands (Project, Export 3D, Export 2D pictures and lists).
- Engineering holds hardware and fasteners (with the heat-set insert sizes as one row of buttons), machine elements, flanges and gaskets, electronics, the calculators and checks, and the fluid and pressure labs that used to be in the hidden Simulate menu.
- Make holds printer setup and checks, split to fit the bed, arrange on bed, CNC, laser and cutting, and the quotes.
- Science holds the medical and study tools that used to sit in View, plus the chemistry calculators. View keeps cameras, display, section and exploded views, render and the workspaces.
- Object is now position and origin, arrange and copy, mirror and cut, combine and split, assemblies. Mesh is shape, detail and smoothing, clean-up and repair, boolean.
- Four commands that were listed twice are listed once: Undo history (Edit), Hardware library (Engineering), Join (Object) and Origin to center (Object). Keyboard shortcuts and macros saved on the old names still work, and the Ctrl+K search and the shortcut list show where each command is now.

### Fixes

- Machining parts (threads, nuts, gears, holes) opened the machine motion test instead of its own dialog since the motion test was added. It opens its own dialog again, from Engineering and from the Ctrl+K search.

### Assemblies

- New Export all button above the assembly buttons in the Scene tab, and Export all in the File menu: saves every part of the assembly (the folder that holds the selected parts, or the whole scene) as its own STL, as placed, in one zip with a folder named after the assembly. Sub-folders are kept and hidden parts are included.

## 3.29.0 - Export STL from the right-click wheel

### Right-click wheel (Object, Edit, Sculpt and Paint)

- A new Export STL button sits under the wheel in every mode. It saves the selected object as an STL file named after the object (letters and digits, other characters become underscores), in the position it has in the scene. With several objects selected they are saved together under the project name; with nothing selected the active object is saved. Pressing E while the wheel is open does the same. The button's tooltip names the object it will save. The wheel keeps its six tool slots and moves up a little when you open it near the bottom of the window so the button stays on screen.
- The wheel settings note mentions the button and the E key.

### Checks (self-tests)

- One new test: the button and the E key save the selected object under its own name at its placed position, two objects go together, the active object is saved when nothing is selected, an empty scene saves nothing, the wheel closes after the click, and the tooltip names the object.

### Also in this version

- Everything in 3.28.0 (the anode rod bracket and heat gun conveyor mount generators) is included.

## 3.28.0 - Two printable tools as built-in generators: an anode rod bracket and a conveyor heat gun mount

### Generators (Create menu in the Generators dialog)

- New generator: Anode rod bracket. A small shelf that screws to the side of a water heater and holds two 3/4 NPT anode rods hanging down along the tank. The rods do not screw in: each is lifted over the shelf, slid back into a slot that is open at the front, and its threaded neck drops into a round pocket. The back of the plate is curved to match the tank (default 22 in, 0 = flat). Optional reference rods and tank wall are drawn for fit only.
- New generator: Heat gun conveyor mount, made for two Seekone SDL-2816 guns on a 7.8 in belt conveyor with square guard rails, and everything structural prints. Two rail saddles clamp a two-piece printed bridge (joined by a printed pin) to the rails and fit the rails either way up. Two holders slide along the bridge, each with a dovetail slide. A tool adapter drops onto the slide and locks with one M6 screw, so a tool swaps in seconds and can be raised or lowered along the slide.
- Adapters included: a heat gun adapter with a split ring (the gun slides and turns in the ring, with a soft liner on the barrel) and a universal tool plate with vertical slots for M5 bolts, for any other tool. Numbers you can change: rail width and height, rail spacing, bridge overhang, bridge section, barrel diameter, liner, gun spacing, slide travel, clearance, and the printer bed size.
- Layout 1 gives a flat print layout: every part turned to its planned print orientation (saddles on their side, holders upright, the tool plate flat, pins lying down) and packed onto the bed size you give, 300 mm by default. Reference rails, belt and rough gun shapes are for checking fit and are left out of the flat layout.

### Checks (self-tests)

- Three new tests: the anode bracket is a closed solid, a rod rests on its ledge without cutting into it, is held after 2 mm of forward travel, and a rod too thick for the slot is refused; every heat gun mount part is a closed solid and the flat layout fits a 300 mm bed with each part in its print orientation; and 22 pairs of mount parts and reference rails, belt and guns do not collide, the tool plate adapter swaps in, the dovetail holds against forward and sideways shifts, and it slides freely. Each check is shown to be able to fail by a shifted copy that must collide.

### Honest limits

- Both tools are model checks only: nothing has been printed, sliced, strength-tested or tried on a real conveyor or water heater by JDK. The gun is drawn from a buyer's rough measurements (about 70 mm barrel), the rail section is assumed, and printed parts near heat need PETG at the least (ASA or a PC blend is safer). Have someone qualified check the design before it is used.

## 3.27.0 - Belts, chains and pulleys as standard parts, and see-through controls for the engine

### Belts and chains (Fasteners menu: Standard objects, and Belts and chains)

- New standard parts under Belts, chains and pulleys: toothed belt pulleys (GT2 2 mm and HTD 5M, 10 to 120 teeth; toothed, smooth idler, or a back idler that runs on the back of the belt), chain sprockets (#25, #35 and #40, 9 to 120 teeth) and A-section V-belt pulleys (50 to 150 mm pitch diameter). Each carries its pitch diameter from the catalogue formulas: teeth x pitch / pi for belts, pitch / sin(180 / teeth) for chain.
- Belts and chains are standard parts made by length: type a length in millimetres, or a number of teeth or links, and you get a loop of whole teeth (a chain of an even number of links) with its mass worked out from its size. Kinds: GT2 6, 9 and 10 mm, HTD 5M 9, 15 and 25 mm, A-section V-belt, and #25, #35 and #40 roller chain.
- Belts and chains tool: select two or more pulleys (and a spawned belt, if you have one) and press Fit. The route is straight tangent lines and arcs round the pulleys in the order they sit around the loop; a back idler goes on the outside of the belt. It refuses a loop that would cross itself, shafts that are not parallel, overlapping pulleys, and pulleys made for different belts, each with a reason.
- With a spawned belt, the pulley you picked last (the adjuster) slides along the line away from the others until the loop is exactly that long. With no belt, Fit makes one of whole teeth or links and slides the adjuster by the fraction of a tooth needed. The dialog lists the pulleys with their pitch diameters.
- A fitted belt follows its pulleys: move one and the belt is rebuilt round it a moment later; the belt keeps its own length and the part tells you how much slack it has or how short it is for its pulleys. The links to the pulleys survive undo, redo and projects.

### Engine in the Model workspace

- The engine card has view controls: a block solidity slider, Solid, See-through and Internals only buttons, a Manifolds clear or solid toggle, an Engine only button that hides the radiator, fan, hoses, tank, fuel pump, battery, fuse box and computer, and Frame. The intake and exhaust manifolds now start clear so they do not hide the valve train.
- A crank angle slider (0 to 720 degrees) holds the engine still at that point of the four-stroke cycle, with the pistons, rods, valves and cams where the model puts them; Let it run, or Start, releases it.
- The timing belt is drawn with four segments to a tooth, so its stripes glide round the pulleys instead of jumping, and the stripe pattern repeats every two crank turns.

### Checks (self-tests)

- Nine new tests: the engine view controls, the held crank angle and the card buttons; every pulley, sprocket and belt part is a closed solid with the catalogue pitch diameter; the route lengths against the textbook formulas (two pulleys, unequal pulleys, a triangle) with a back idler, a continuous closed path and the overlap refusal; whole teeth and the snap by sliding the adjuster, and the belt following a moved pulley; a spawned belt fitted to exactly 400 mm and the three refusals; a #40 chain with an even number of links and a V-belt on unequal pulleys; and the dialog with an undo round trip.

### Honest limits

- Belt and chain sizes are rounded catalogue values and makers differ by a few tenths of a millimetre. A belt is drawn as a band with teeth (a chain as plates and rollers); it does not stretch, sag, skip or slip, and when a pulley moves it is redrawn tight with the slack shown as a number. Belts do not yet turn the pulleys in the simulators, and the machine simulator keeps its own bed-slinger belts. The V-pulley groove is a simple V. Nothing here was measured on real parts.

## 3.26.0 - Six-cylinder car engine: gas burning in every cylinder, crank, valves, timing belt, electrics and cooling

### Car engine lab (Simulator list: Car engine lab, inline six)

- A 3.0 L inline six (86 x 86 mm bore and stroke, 10:1 compression, rod 142 mm, firing order 1-5-3-6-2-4, two intake and two exhaust valves a cylinder) is run one degree of crank angle at a time. Each cylinder has its own gas: pressure, temperature, the flame spreading from the plug, heat lost to the walls, piston and valve flow, friction and a knock check. The numbers come from published figures for a Toyota 2JZ-GE class engine.
- The engine tab is a front cutaway of all six cylinders with moving pistons, rods, crank throws, valves, spark and flame, a timing belt drive (19-tooth crank sprocket, 38-tooth cam sprockets, water pump, alternator, tensioner), and traces of speed, torque, manifold pressure, the pressure-volume loop, coolant temperature, battery and alternator. Slow it down to 2 % to watch one cycle.
- Start, stop, warm and cold buttons, and sliders for throttle, brake load, air speed over the radiator, air temperature (-30 to 45 C) and extra electrical load. A fuel computer (speed-density with a measured volumetric efficiency table), idle control, fuel evaporation when cold, a geared starter, battery, alternator and regulator are all in the loop.
- Electrics tab: the circuit drawn out (battery, main fuse, starter solenoid, injectors and computer, fuel pump, ignition coils, fan, alternator), each fuse rating, wire gauge and length editable, with live current, voltage drop and fuse heating. A wiring check flags a fuse bigger than its wire can carry or a thin wire with a big drop, and a short-circuit button blows the right fuse.
- Cooling tab: thermostat (82 to 95 C), radiator, fan (on at 92, off at 87 C), belt-driven water pump, with a heat balance. Dyno tab: a 12-point full-throttle run from 1,000 to 6,500 rpm with the published torque and power drawn on the same plots. Faults tab: dead coil, fouled plug, worn rings, burnt valve, dead or clogged injector, belt jumped -2 to +3 teeth, stuck thermostat, slipping pump, dead alternator, weak battery, corroded terminal, and a compression test that reads like the Toyota procedure.

### In the Model workspace

- The button Put the engine parts into the model adds 67 parts: block and head (see-through), liners, crankshaft with six throws and seven mains, six pistons and rods, 12 valve pairs, two camshafts with 24 lobes, three sprockets, the timing belt with stripes that run round it, water pump, tensioner, alternator, starter, flywheel with ring gear, intake and exhaust manifolds, injectors, plugs, coil, battery, fuse box, computer, radiator with a spinning fan, hoses, fuel tank and pump. A small card runs the engine (start, throttle, load) and every moving part follows the engine model.
- Tests check the geometry: every rod big end stays on its crank pin and every rod small end on its wrist pin to a millionth of a millimetre at every crank angle, piston travel is the 86 mm stroke, and each cam lobe stays within about 1.4 mm of its valve through the cycle, also with the belt jumped a tooth.

### Checks (self-tests)

- Healthy compression reads 1,284 kPa gauge on every cylinder (Toyota: 1,275 standard, 1,079 minimum, 98 kPa spread limit) and drops with worn rings or a burnt valve. Full-throttle torque is about 285 N m at 4,800 rpm and 164 kW at 6,000 rpm (published 276 to 284 N m and 162 to 169 kW). It starts at 20 and at -10 C, idles near 790 rpm and holds idle against a 20 N m load.
- Faults: a dead coil stops the start, a blown fuel pump fuse stops the engine after the rail pressure bleeds down (about 30 s here), a 40 A short blows the injector fuse, a weak battery will not crank at -10 C, a dead alternator runs the battery down, each tooth of belt jump costs more torque and three teeth stop it, a dead fan or a stuck-closed thermostat overheats it in traffic. 11 new self-tests.

### Honest limits

- Nothing here has been run on a real engine or measured by JDK. The cylinder model is zero-dimensional (one lumped gas, no flow patterns), constants are fitted to published 2JZ-GE-class figures, the torque between the published points is my estimate, fault severities (worn rings, belt jump, fouled plug) are my own, and the exhaust gas temperature reads hot (about 1,430 K at full load, a real manifold is nearer 1,100 to 1,250 K). Whether the 2JZ-GE water pump runs off the timing belt is unconfirmed; the model assumes it does. The 3D shapes are simplified (no oil passages, ports or bolts) and the valve angle and cam spacing are exaggerated a little so the sprockets do not touch.

## 3.25.0 - Climates: hurricane, ice, polar cold, desert, sandstorm, rain and a salt coast

### Simulator: World tab

- New Climate panel in the World tab. Pick a preset (hurricane, tropical downpour, freezing fog, arctic, polar plateau, desert, sandstorm, salt coast) and it sets the air temperature, field elevation, wind, gusts and turbulence sliders plus rain, dust, icing, sea spray and humidity. With the climate off nothing changes, and a test checks that a flight is identical to 1e-9 with it off or on with plain numbers.
- The sliders now reach the extremes: air temperature down to -90 C, wind and gusts past hurricane strength, field elevation to 3,420 m or higher. The battery can start cold-soaked or warmed to 25 C.
- New ground choice, the Climates map: your home field and runway in the middle with eight weather zones on a ring about 520 m out (salt coast, tropical rain, hurricane, icing, arctic, polar plateau, desert, sandstorm). Weather, ground and colours change smoothly over about 100 m at each zone edge, so a vehicle can drive or fly from one climate into the next, or start inside any zone. The sand, snow and fog are drawn.

### What each climate does

- Hurricane: a vortex 600 m across (a real one is 50 to 100 km). 75 m/s at the eyewall (category 5 starts at 70 m/s), counter-clockwise with air spiralling in, a calm eye, wind falling away outside, gusts and heavy rain in proportion.
- Cold: the battery gives 85 % of its label at 0 C, half at -18 C (Battery University) and almost nothing at -50 C, on top of the resistance rise that was already there. Dense cold air makes more lift. The panel lists how much strength and toughness each printed or metal part keeps at the temperature, from the Tests tab material tables.
- Icing: in cloud between +0.5 and -35 C ice grows on wings and propellers, faster the faster the vehicle moves, and melts above freezing. At full ice the wing stall angle drops 40 %, lift slope drops 15 %, drag rises 150 %, propeller thrust drops 30 %, and the ice adds weight (880 kg/m3 glaze).
- Rain: lift and drag change in proportion to the water in the air, up to the 27 % lift loss and 39 % drag gain NASA measured at 30 g/m3 (more water than real rain holds; 100 mm/h is about a seventh of that). Rain also washes dust off solar panels and cuts how far you can see.
- Dust and sand: blade edges and wing leading edges wear at a rate worked out from published sand erosion of aluminium (about 50 micrometres an hour for a plastic blade with a 94 m/s tip in 500 mg/m3), scaled by blade material. Dust settles on solar panels at about 4 % of power per g/m2. Wear and dust run on an exposure clock (60 times flight time by default); ice and rain run in real time.
- Salt and humidity: the panel gives the corrosion class (ISO 9223 and ISO 12944, C1 to C5) and how many years an M3 or M6 screw takes to lose a tenth of its section for plain steel, zinc-plated, hot-dip galvanised and stainless.
- Wheels: new Ice ground (friction 0.15), and on the Climates map each zone has its own ground (sand, mud, snow, ice).

### Honest limits

- Every effect is a rule of thumb fitted to the published numbers named above, and nothing here has been measured by JDK or flown. Not modelled: rain, dust or salt inside motors, bearings or electronics, water soaking into wood and foam, ice shedding from a propeller in chunks, cold-stiffened grease and servos, hail, lightning, snow loads, charging lithium cells below 0 C, or a sea with waves.

## 3.24.0 - Example vehicles load faster, with exactly the same answers

### Loading and building vehicles

- Two checks that compared every triangle with every other now use a tree of bounding boxes. One finds the faces inside a hollow part for the body drag (cavity test), the other finds which parts touch for the joint view and the strict assembly (contact test). The test on each triangle that is still looked at is unchanged, so only triangles that cannot match are skipped.
- Load times of an example in a headless browser on a shared machine: quadruped 25.5 s to 6.0 s, quad 11 s to 7.0 s, solar drone 11 s to 8.4 s, trainer 5.2 s to 4.3 s. The tests that load every example are much shorter as a result.
- No drag, joint or physics number changed. On all 23 example vehicles both new checks gave exactly the answers of the old all-pairs versions, face by face and pair by pair, and used up the same budget. A new self-test repeats that comparison on random meshes, on plates a fraction of a millimetre apart and on the clock example.

### Honest limits

- What is still slow when an example loads is the mesh clipping and the propeller blade-element solve. The quad takes about 7 s, and a part of 37,000 triangles still spends a second in the contact test. Timings vary with the machine.

## 3.23.0 - Flash an ESP32 straight from Forge, plus a cloud build so the Arduino IDE is not needed

### Circuits: Upload tab

- New ESP32 flasher in the Upload tab (ESP32 boards): choose a compiled .bin and Forge writes it over USB through the chip's built-in ROM bootloader (framed messages, a compressed write in 1 KB blocks, an MD5 check of the flash afterwards, then a restart). The board is put into download mode with the DTR and RTS lines, or you tick "my board has no auto reset" and use the BOOT and RESET buttons yourself. Chrome or Edge, with Forge in its own tab or the installed app. Only the classic ESP32 chip is accepted; other chips are named and refused.
- Address checks before anything is written: a merged file (name ends in .merged.bin, goes at address 0x0) and a plain app file (goes at 0x10000, must start with the ESP32 image mark E9) are told apart, the address is guessed from the file name, and a file at the wrong address is refused with the reason. A Stop button ends a write between blocks (the board may then hold a half-written program and must be flashed again).
- Ready-made firmware from a web address: one button downloads a merged .bin from an address you can change (remembered on this computer), checks it against the manifest.json beside it (SHA-256) when there is one, and flashes it at 0x0. The file card also writes other ESP32 images, such as MicroPython firmware at 0x1000.

### Solar heater controller: no Arduino IDE

- New folder solar_heater/firmware_cloud (also sent as a zip): upload it once to a GitHub repository and GitHub compiles the touch controller program in the cloud (arduino-cli, ESP32 core 2.0.17, TFT_eSPI), publishes the merged .bin and a manifest.json on a GitHub Pages page, and rebuilds whenever the sketch changes. The README walks through the one-time setup and the Forge side.

### Honest limits

- The flasher was tested only against a simulated ESP32 bootloader (six new self-tests, with both reply layouts the real chip uses, one through the real serial wrapper and one through the buttons), never against a real board. The cloud build recipe has never been run, and the sketch has never been compiled for the display board, so the first build may stop on a compile error that needs a fix.
- Not in this release: other chips (S2, S3, C3, C6), a faster serial speed (the write runs at 115200, about a minute for the controller program) and writing several files in one go.

## 3.22.0 - A real piston air engine: cylinders, valve, crank and rod run turn by turn in the simulator, with an Air engine lab

### Simulator: compressed-air engine

- The compressed-air plane now runs on a real piston engine built from parts, not a lumped estimate. The Simulator integrates the crank turn by turn (airm.js): the gas in each cylinder (mass, energy, work), an inlet valve that opens a window once a turn, exhaust ports that the piston uncovers near the bottom of its stroke, a leak round the piston, wall heat, a small manifold behind the throttle, and the shaft with the inertia of the crank, propeller and moving pistons. The tank, regulator and propeller are unchanged. If the model holds no engine parts, the older preset engines work as before.
- New engine parts in the model (Modeling or the Air engine lab): crankcase, crankshaft, valve plate, rotary valve disc and, for each cylinder, a cylinder with an aluminium liner, a piston with an O-ring groove and a connecting rod. The example plane (the 3D view as well as the physics) now carries them: the crankshaft and valve disc turn with the propeller, and the pistons and rods move through their stroke at the crank angle the simulator has. A missing part stops the engine and the Simulator says which one; a propeller on a bare shaft keeps the preset engine.
- The fit decides what the piston does. The piston and bore sizes are read from the meshes and put through the fit module: a tight printed piston adds sliding friction (about 11 N of it stalls the model engine), a loose piston without an O-ring leaks a lot of air (0.3 mm loose: about 3.5 g/s and 3,200 rpm against 1.5 g/s and 5,400 rpm), and with an O-ring the leak is small. The throttle acts as a pressure-reducing valve ahead of the engine, as for the preset engines.
- What the default 22 mm bore, 14 mm stroke flat twin does in the model: on 30 psi about 35 W at 4,500 rpm and 1.4 g/s of air, with a 10 x 4.7 style propeller about 5,400 rpm; it stalls at 12 psi and below. The example plane’s regulator is now 36 psi (it was 30): at 30 psi the engine gives 3.6 N of static thrust against 3.5 N of weight, at 36 psi 5.4 N. Its 2 L bottle then runs the engine about 9 s at full throttle (the preset engine gave over 15 s) and is left at about 10 to 12 psi. The air-use readout is smoothed over a quarter of a second.

### Air engine lab and model

- New Air engine lab in the Simulator rail, five tabs: design and curves (torque and power against speed with the propeller load line, where the engine runs, and a button that puts the parts into the model), the indicator diagram (cylinder pressure over one turn and the pressure-volume loop), fit, leaks and friction sweeps, the start-up from a hand flick, and the engines that are in the model, with a button to remove one. The Air panel of the Simulator points to the lab and says when the engine is made of parts.
- The Tests tab no longer stops when an air plane comes down in the turn: that row is a warning (an air plane has seconds of power) and the test goes on to the landing row.
- Parts keep their engine tag through undo, save and load. Duplicating an engine part makes an ordinary part, so there is never a second piston with the same number in an engine.

### Honest limits

- What is not known. The bore, stroke, valve size, valve timing, friction and O-ring numbers are my assumptions, tuned to one published statement (about 0.05 hp near 4,500 rpm on 30 psi, Tom Stanton, 2023); no dimensions of that engine are published. The cylinder is one gas volume with uniform pressure and temperature, there are no pipe or valve dynamics, and the shaking force of the pistons is worked out and shown but does not shake the airframe. Nothing has been built, run on a bench or flown by JDK. The honest uncertainty on the 35 W and the 5,400 rpm is large, at least plus or minus 30%.

## 3.21.0 - Flapping wings (wasp, bee and hummingbird style) in the simulator, and a 32-step guided build of the solar glider

### Simulator: flapping wings

- New wing model for insect and bird style drones (fwing.js). Each wing is cut into strips along its span. Each strip gets the translational lift and drag measured on a flapping wing by Dickinson, Lehmann and Sane (1999), the circulation from the wing turning about its span axis, and the added-mass force. The wing pitch is either set by a mechanism or passive: a torsion hinge with stiffness and damping, as in the Harvard RoboBee, so the wing turns over by itself when the hinge resonance sits near the wingbeat.
- New Wing lab in the Simulator (rail button “Wing lab”), three tabs: one wingbeat (stroke and pitch angles, force through the beat, mean lift, power at the air and at the motor shaft, peak torque, the mass a pair holds up), sweeps of a wing number you choose, and the published checks. With the default 130 mm wing at 20 Hz it reports 348 mN of mean lift for one wing and about 4.5 W at the motor shaft; those are the model’s numbers, not a measurement.
- New generator “Flapping wing” for Modeling: a closed solid with a membrane, a leading-edge spar and a hinge tab, built from the same numbers the force model reads. Any wing placed in a scene becomes a table-driven rotor in the simulator (a thrust and power table), so the motor, battery, heating and wiring code applies to it unchanged. The wing has no reaction torque, so a four-wing drone is flown with roll and pitch control only and yaw is left open.
- New example “Four-wing flapping drone (Wing lab)”, a sizing example and not a tested design: 28.4 g, four 120 mm wings at an 85 degree stroke, thrust to weight 2.3, hover at about 62 percent throttle, 36 mN per wing in hover.

### Calibration: three rows against published animals and robots

- Rufous hummingbird in hover (Tobalske et al., 3.4 g, 43 Hz, 47 mm wings, 111 degree stroke): the model’s lift over weight is 1.07 at a 35 degree angle of attack at mid-stroke (1.01 at 25 and 1.03 at 45 degrees). The paper gives no wing pitch, so that angle is my assumption, and the row does not show that the model is right for another wing.
- RoboBee-sized wing pair at 120 Hz, 70 degree stroke: 1.37 mN against the best published 1.3 mN of mean lift (Lussier Desbiens, Chen and Wood 2013). The stroke amplitude is my pick, so this is where the model agrees and not a validation.
- The same pair at the 110 degree stroke of Ma et al. (2013): the model gives 2.5 mN, about 1.9 times the 1.3 mN measured. It is shown as it is. Real hand-built wings lose lift to a leaky hinge, wing bending and a thin stroke at its ends, which this model does not have; the Wing lab has a lift knock-down number (about 0.5 suggested) for that.

### Tutorial: build the solar glider from nothing

- New 32-step guided build in seven chapters (Plan, Create objects, Modify objects, Electronics, Check the aircraft, Program, Fly), about 45 minutes. It opens from the start-up pop-up (“Build the solar glider”), from Help, Tutorial: build a solar glider from scratch, from the pop-up that the Tutorial button opens, and from Ctrl+K. The older ten-minute drone tutorial is still there.
- Create objects: you make the fuselage, the left wing in three pieces, the right wing by copying, the tailplane and elevator, the fin and rudder, eight solar panels and the landing gear. Modify objects: colours, a live chord slider, the names table (Forge reads a part’s job from its name, so a wing part renamed “Plate 1” becomes a body part), and weights for the thin skin parts.
- Electronics: motor and propeller, speed controller and battery, flight computer and motion sensor, four servos, 24 wires, horns and pushrods. Check the aircraft: build the vehicle, balance it for a static margin near 12 percent, then add mounts and joints (this order matters: mounts made before balancing end up where the parts used to be).
- Program: six stages written for the virtual ESP32, each run for you and checked against what the board really did (hello and the LED; the motion sensor; arm and throttle; direct control; gyro stabilising; the full program with tuning sliders). The stage 6 sliders change the real gains, and a button restarts the sketch with them. Fly: the test flight runs on your own program and shows 8 rows, then you fly it by hand and finish with save, weigh and print.
- Every step has a status line that checks the scene itself (so it only turns green when the parts exist), a button that does the step for you, and a by-hand route that says which menu and panel to use. The card docks on the left in the Model workspace and on the right elsewhere, with a button to switch sides, and the Back and Next row stays in view.

### Honest limits

- Nothing has flown, walked or been measured by JDK. The flapping-wing force is a quasi-steady, stroke-averaged model: it has no wake capture, no clap and fling, no leading-edge vortex growth in time, no wing bending and no piezo or electromagnetic drives, and the shaking of the body within a wingbeat is not simulated. At the larger RoboBee stroke it reads about 1.9 times high.
- The glider built by the tutorial is a teaching model: its weights (the skin at 58 g per square metre) and its test-flight rows are the simulator’s estimates. The built-in pilot and your own program fly it in the simulator only.

### Tests

- New self-tests for the flapping wing model (coefficients, step-size independence, lift with the square of the wingbeat, the hinge turning over above resonance, table against a direct run), the wing generator, the Wing lab, the four-wing example (hover and a roll command), a wing without a motor, and the three calibration rows. Five new tutorial self-tests: the step list and chapters, the entry points and docking, early completion of steps, a full run of every step through its assist ending in an 8-row passing test flight on the learner’s own program, and the program-stage check.

## 3.20.0 - Quadruped: a four-legged robot with Go1-sized legs and real actuator numbers, and a slow crawl to compare with Charlie

### Simulator: new Quadruped example

- New example in the Simulator and in Modeling, Sample models: a four-legged walker of 151 parts, 10.27 kg, with legs the size of the Unitree Go1 (feet 0.376 m apart front to back and 0.192 m side to side, thigh and calf 0.213 m, a round foot). It has 12 joint actuators, a 6S 5000 mAh battery, a 12-port controller with four RS-485 buses, four foot switches and 32 wires, all built as separate parts with standard bolts and nuts.
- The actuators are the real sizes: eight Unitree GO-M8010-6 class units for the hips and thighs (23.7 N·m peak, 30 rad/s, about 530 g, 96.5 × 92.5 × 42.3 mm) and four Go1-class knee units at 35.55 N·m (the speed of 20 rad/s for the knee is my arithmetic from the thigh unit, not a published number). The Unitree A1 unit (33.5 N·m, 21 rad/s, 605 g) is in the electronics list as well. The sources are Unitree and Wevolver data sheets and the Go1 model in the MuJoCo Menagerie.
- Boston Dynamics does not publish its actuators, so none of them are modelled and nothing here copies their robots. Things I assumed and did not find in a source: the A1 height (41 mm), the knee unit mass (590 g), the bolt circles on the actuator faces, and the 1 N·m of drag a dead actuator still has.
- It uses the strict build: each actuator runs only if its power and its bus pair reach the programmed controller. A cut cable, a swapped or wrong-leg bus pair, a missing battery plus, no program or a different program stops exactly what depends on it, and the walker report names the dead joint. A cut foot-switch cable blinds that one leg.

### Walker: four-legged walking

- New Crawl gait for four legs: one foot in the air at a time, the other three carrying the weight. The default step is 7.5 s (5 s when set to run); a new step-period setting lets you choose any value, for example 10.2 s, the step of the Charlie robot.
- The body now leans over the feet that stay down (the centre of mass is moved inside the triangle of the three feet left on the ground) and a foot is not lifted until the other three are down, loaded, and the centre of mass is at least 20 mm inside their triangle. Before this the body fell over when two feet were up at once.
- A balance correction from the foot loads (a real robot has foot force sensors) moves the lean when the weight is not where it should be, which removes the slow drift that tipped the first versions over after one to two minutes. Each foot's height offset from its last touch-down now fades back to the commanded height, so the body height and tilt are really controlled; before, the legs re-set themselves at every touch-down and the body height crept up.
- Brushless actuators are modelled with their own torque limit, so the report can say a joint ran over its peak. A dead band keeps the 1 to 3 mm the soft ground gives under three feet from being wound up by the level controller. All of these apply to four legs only; the hexapod code paths are unchanged.
- Numbers from this build: at the default 7.5 s step the quadruped walks about 0.012 m/s (0.39 m in 40 s) and holds its body at 263 mm with under 0.6° of tilt for 200 s; the busiest actuator (a thigh) reaches 20.4 N·m, 86 % of its peak. At a 5 s step the thigh reaches 24.4 N·m, 103 % of its peak, so that speed is too fast for these actuators. At Charlie's 10.2 s step it walks 0.0123 m/s with the thigh at 17 N·m (72 %) and stayed up for the 120 s tested.

### Calibration: Charlie and the Go1

- Three new rows, all recorded from a run of this build and shown as such: walking speed at the 10.2 s step (0.0123 m/s against Charlie's 0.01 to 0.02 m/s), the share of the weight on the rear-right foot (39 % against about 40 %), and the whole mass against the Go1 (10.27 kg against 12 kg).
- What they cannot show: Charlie is a different and heavier robot (its four foot forces add to about 150 N, the model's to about 100 N). The files hold joint positions only, no torques, so the actuator loads cannot be checked against Charlie. The weight split between feet is not a validation: with four stiff legs on soft ground it depends on millimetre differences in foot height, and the model gave 39 % to 44 % on the rear-right foot and 5 % to 11 % on the front-left across runs.

### Honest limits

- Nothing here has walked for real. The joints are stiff, the knee actuator sits at the knee, the bolt patterns are assumed, the weight shift is about 100 mm, and for a moment at each hand-over two feet can share the weight. The weight on each foot is statically undetermined in the model, and it has no force-compliant control, so single-foot loads in the report are only as good as the ground and joint stiffness numbers.
- Trot (two feet down at a time) is in the gait list but is not tested and may tip. Walking is checked on flat ground only; slopes and steps are not tested for the quadruped. The Boston Dynamics machines were a reference for the idea of the layout only.

### Tests

- Five new self-tests (407 in all): the actuator and controller parts of the electronics library; the parts, sizes and joint axes of the quadruped with nothing floating; standing, then crawling 45 s with at least three feet on the ground at every moment, the body steady and every actuator within its peak torque; the strict build (cut cables, swapped bus pair, no program, no power, cut foot switch, dead thigh); and the three calibration rows with their honesty notes.

## 3.19.0 - Simplify: a modeling tool that takes out the points that do nothing

### Modeling: Simplify tool

- New Simplify command in the Mesh menu (Simplify: remove points on flat faces and straight edges) and a Go button in the Tools tab, next to Decimate. It removes every point that can go without moving the surface: a point in the middle of a flat face, and a point on a straight edge or crease with nothing else attached to it. The shape, its volume and its area stay the same.
- Boolean cuts, subdivision, imported STL files and slicer exports leave many of these points behind, and they only slow the other tools down. A cube that was subdivided four times goes from 3072 triangles back to 12 (8 points), in 45 ms in the test; a 98-point subdivided cube goes to 8 points with the volume and area unchanged.
- How it decides: each point is slid along one of its own edges onto the neighbour at the other end, and that is allowed only if the point's triangles form one closed fan, every triangle that moves keeps its plane (within 0.001 mm and 0.1 degree per step, with no flipped or squashed triangle), all the point's triangles have the same paint colour, and the move cannot pinch the surface. This repeats until nothing more can go. One Undo puts everything back.
- Things it deliberately leaves alone: points on a curve (a sphere is unchanged, and a cylinder loses only the extra points inside its flat ends, not the points around the rim), points on or next to a painted colour border (the painted areas keep their size), and points on an open edge or a non-manifold edge.
- Honest limits: the tolerance is applied to each step, so a very slightly bent surface cut into many tiny facets can lose points that add up to a small change; the triangles left on a big flat face can be long and thin; it is not the fewest possible points, only the points that clearly do nothing; and open meshes are left as they are. The two numbers are in the Simplify code (0.001 mm and 0.1 degree) and are not in a settings panel yet.

### What did not change

- No simulation, physics or calibration number changed in this release.

## 3.18.0 - Real flight data set against Forge: a Li-ion cell type with ageing, vibration read as a relative level, and the new checks in the Calibration panel

### Battery: cell type and ageing (CMU eVTOL cells)

- The battery panel has a new Cell type list: the LiPo pouch pack rule that Forge has always used (12 mΩ per cell at 2000 mAh, falling with capacity to the power 0.9; nothing changes for existing vehicles) and a Li-ion cell, 3 Ah class, measured on 19 CMU eVTOL cells: 0.0199 Ω per cell new at 3057 mAh for a 1 s pulse at 60 % charge (0.0211 Ω at 20 %), with the same 0.9 capacity scaling carried over because the files hold one capacity.
- For the Li-ion cell a Charge cycles so far box appears: resistance rises by about 66 % of its starting value per 1000 cycles (a linear fit over the ten cells that ran past 800 cycles; the median rise at the last test was 1.49 times at 20 % charge and 1.43 times at 60 %), up to 2500 cycles. A resistance typed by hand still wins over both.
- What the data said and Forge does: charge level changes the pulse resistance by only 8 % (0.0211 against 0.0199 Ω), so no charge-dependent curve was added; the 30 s resistance is 1.64 times the 1 s value, which the steady sag model does not use.
- Honest limits: one cell model, 1 s pulses at room temperature; the authors warn that the recorded cycle numbers are not exact; the age rate is applied only to the measured cell type; no LiPo pack was measured, so the LiPo rule is unchanged and unchecked, and a 6S 1400 mAh racing pack comes out at 0.099 Ω with it, which the racing-quad flights could not confirm because no current was logged.

### Vibration: read the levels as relative

- The propeller imbalance classes are unchanged (0.02, 0.06, 0.25 and 1 mm of centre-of-mass offset). The panel and the notes now say to read the shaking as a relative level: in the PADRE propeller-fault recordings (two quadcopters, 29 runs) a chipped or bent blade raised the once-per-turn vibration 4 to 11 times over a healthy propeller of the same craft (Bebop2 chipped edge 3.9 times, Solo chipped 8.1 and bent 11.2, one bent tip on the Bebop2 no rise), which sits between the poor class (4.2 times the average class) and the nicked class (17 times).
- Honest limits: the absolute level of a healthy real propeller is not known, so the g values are not a prediction; the files give accelerometer data only, with the rotation speed not recorded.

### Calibration panel: the real-data checks

- Five new groups: Quadcopter power (CMU Matrice 100: Forge's blade-element propeller at hover thrust gives a power-against-mass exponent within 5 % of the measured 1.46 ± 0.05 over 144 cruise legs), Battery cells (CMU eVTOL: the new cell type and its ageing, and the LiPo rule shown for contrast as a gap), Propeller faults (PADRE: the poor class inside the measured range, the nicked class above it), Skywalker X8 drag (NTNU) and Rover tyre slip (DFKI ARTEMIS).
- The first three run Forge's own code. The last two are recorded gaps (numbers typed in from a run of 3.17.0, marked RECORDED, shown as failing): the X8 wing alone gives 0.0209 for the drag coefficient at lift 0.25 against 0.0433 flown, so the body must supply the rest until a full X8 is run; and at 0.27 m/s Forge's tyre curve gives 14 to 16 % slip on gravel and 43 to 48 % on sand against 2.4 % and 6.5 % measured on the rover, 5 to 7 times too much slip at crawl speed. The tyre curve was not changed because the rover's mass, wheel load and soil depth are not in its files.
- Two self-tests cover the battery cell types (the LiPo rule unchanged, the Li-ion numbers, the typed resistance winning, the vehicle builder and the battery panel list) and the new checks.

### What the flight data supported and what it did not

- Kept as they are: the power-against-mass law, the rotor lift term at 12 % (the data fit best at 12.9 ± 2.9 %), and the vibration classes (relabelled, not changed).
- Not changed, with the reason: the wing-only X8 drag (a full X8 model is needed to tell a missing body from a wrong wing), the tyre slip at crawl speed (needs the rover's load), rotor drag for racing quads (the TII flights give 1.9 to 2.3 m/s² at 8 m/s on the piloted runs but not the quad's mass) and the LiPo rule (no LiPo pack was measured).

## 3.17.0 - A strict hexapod, fasteners by grade and finish, a bigger electronics library, and a solar controller that catches a weak-sun stall

### Strict build: the hexapod walker

- The hexapod sample is now wired the way the strict build wants: a battery pack and switch, a 5 V buck converter, an ESP32 with the hexapod program, five 74HC595 shift registers chained from three ESP32 pins (data, clock, latch), two nine-socket driver boards with 18 driver modules, and a four-wire cable from each of the 18 steppers to the four coil pins of its own socket. The six foot switches go to their own ESP32 inputs and to ground. 59 wires in all.
- New part, Drivers: Stepper driver board, 9 sockets with copper traces. A module plugged into a socket is now joined to the socket pads in the strict check, and the pads carry its STEP, DIR, coil, motor supply, logic supply and ground pins out to the board's headers. The old plain backplane is still in the library.
- The strict check follows every joint: the motor's two coils must reach the two coil outputs of one driver module, the module must be powered on both supplies, its STEP and DIR must come from a pair of outputs of a powered, cleared (MR to 5 V), enabled (OE to ground), chained and clocked register, and the pair must be the one the program uses for that joint (outputs 2k and 2k+1 for joint k, leg by leg: coxa, femur, tibia). A foot switch must reach its own ESP32 input with its common contact on ground.
- A joint that fails gets no steps and only the detent torque of its motor (0.03 N m per unit of gear ratio), so the leg sags and the walker report names the reason. A leg whose foot switch is not read walks blind. Swapping the two wires of one coil makes the joint turn the wrong way (the report says so) but does not stop it. Cutting one register cable stops exactly the joints it feeds; cutting the chain stops everything behind the cut; no program or no switched power stops all 18.
- Standard hardware now fastens the hexapod: the 18 steppers go on with M3 heat-set inserts, grade 12.9 cap screws and wedge-lock washer pairs, the printed shaft clamps with M3 grade 8.8 bolts and nylon-insert lock nuts, the driver boards with the same bolts, and the foot switches with M2 heat-set inserts and A2 stainless screws. The vibration check finds nothing loose.
- Three new self-tests cover it: the intact walker (18 joints, 6 foot switches, 5 registers, all fasteners standard); cut cables, chain breaks, missing power or program (each stops exactly the joints behind it, and the dead motor sags in the simulator); and swapped outputs, crossed coils and a foot switch on another leg's input.
- Honest limits: the net tracing treats switches as closed and does not model signal timing or the real shift-register protocol (a register counts as working when it is powered, cleared, enabled, chained and clocked from the program's pins; the order the bits are shifted in is not tested). The program is a built-in label, not your own code. The detent torque is a rule of thumb. Nothing has walked for real.

### Fasteners: grades, finishes, pins and strength tests

- The grade list grew to 23: metric property classes 4.6, 4.8, 5.8, 8.8, 9.8, 10.9 and 12.9 (ISO 898-1); SAE grades 1, 2, 5 and 8 (J429); A307 and B7 (ASTM); stainless A2-50, A2-70, A2-80, A4-70 and A4-80 (ISO 3506-1); brass; silicon bronze (ASTM F468); titanium Ti-6Al-4V; aluminium 6061-T6; and nylon. Each has tensile, proof and yield values, a source, and its own row in the material table (now 224 rows, old rows unchanged).
- Finishes: plain, zinc plated, yellow zinc, black oxide, hot-dip galvanized, zinc-flake, phosphate, passivated stainless, bare and natural. A finish changes the colour of the bolt in the 3D view, its name, and its nut factor (dry and oiled; for example 0.20 and 0.15 for zinc, 0.16 and 0.12 for black oxide, 0.35 and 0.16 for stainless), so the tightening torque too. The Hardware library dialog has a Finish choice with the K factors and torque shown.
- Warnings: a zinc or galvanized finish on a bolt of 1000 MPa tensile or more is flagged for hydrogen embrittlement, and stainless on stainless for galling.
- Pins come in a variety of metals: clevis and cotter pins in mild steel, steel, carbon steel, stainless A2 and A4, brass, silicon bronze, aluminium, titanium or nylon; spring (roll) pins to the ISO 8752 double-shear table in carbon steel and stainless; dowel pins in hardened steel; R-clips and E-clips with their wire. A pin joint now takes its strength from the pin's metal instead of a fixed 400 MPa.
- The strength table dialog gained a grouped grade list, a finish list, a clamped part and washer choice, the tightening torque, and a crush check of what the clamped part can take under the washer. A Run tests button runs 277 checks: thread areas, proof loads in metric and inch, grade ordering, class numbers (an 8.8 bolt has 800 MPa tensile and 640 MPa yield), nut factors, finishes, nuts and washers, crush, dowel, spring and cotter pins, and joint capacities. 275 pass and two are notes.
- Honest limits: the numbers are published class and grade minimums (ISO 898-1, ISO 3506-1, SAE J429, ASTM A307, A193, F593 and F468, ISO 8752 and ASME B18.8.2). Proof and yield values for A307, B7, titanium, silicon bronze, aluminium, brass, class 9.8, stainless clip wire, cotter pin wire, E-clips and R-clips are estimates, as are the K factors for hot-dip galvanizing, zinc-flake, phosphate and bare metals. The strength tests compare the model with these tables, not with a pull test; nut factors scatter about 25 percent.

### Hardware library: connectors, switches, more boards and sensors

- 43 new electronics parts in true size with pins, mounting holes and colours, and two new categories, Connectors and Switches. The library now holds 141 parts.
- Connectors: JST XH 2 and 4 pin, JST PH 2 pin, JST SH 4 pin, a 4 pin Dupont female housing, XT30 and XT90 power connectors, a 4 pin bullet connector, a barrel jack, USB-C and micro-USB breakouts, a 3 position screw terminal and a female 1 x 8 header. Switches: toggle, slide, 8 position DIP, 16 mm metal push button, 22 mm emergency stop, reed switch and a Cherry MX key switch.
- Boards: Teensy 4.0 and 4.1, STM32 Blue Pill, NodeMCU ESP8266, Wemos D1 mini, Pro Micro, XIAO ESP32-C3, ESP32-CAM, Raspberry Pi Zero 2 W and Raspberry Pi 4 B. Sensors: BNO055, ADXL345, QMC5883L, BMP280, MLX90614, TCS34725, VL53L1X, TF-Luna, ACS712 20 A, an LJ12A3 inductive proximity sensor, a capacitive soil sensor, MQ-2 and BH1750.
- Honest limits: sizes follow the maker's drawings where they are published (PJRC Teensy, JST series, Amass XT30 and XT90, Raspberry Pi mechanical drawings, Wemos, Seeed, Cherry MX); sensor breakouts are common listing sizes that vary a millimetre or two between sellers. The new parts carry pins for wiring and the wiring check only, with no circuit-simulator behaviour, and the inner contact shape of a connector is not modelled. Print orientation was left out of this release.

### Solar heater controller: supply probe, stall check and plans

- The OLED version of the Solar controller sketch now has the optional supply probe, like the touch version: a third thermistor on the hot pipe on GPIO36, switched on with SUPPLY_PROBE (off when new). The pump follows the hotter of the collector and supply probes against the tank, the screen lights the one that is calling, and either probe can fail without stopping the other.
- A FREEZE box on the OLED screen shows OFF when freeze protection is switched off, AUTO when it is on and waiting for a cold collector, and ON (lit) while it is running.
- Weak-sun stall check (both versions, on by default, needs the no-flow alarm): the 40 F no-flow rule cannot see a stalled pump when the sun is weak and the gap stays small. Every 10 minutes of a run the sketch asks whether the tank gained at least 0.02 F for each degree of average gap (when the gap was at least 6 F). If not, it stops the pump with the same latch as NO FLOW. A window in which the tank lost more than 1 F (hot water was used) gives no verdict.
- The rule is sized for a 100 gallon tank and a coil that moves a few hundred watts per degree; a much bigger tank or a weak coil needs STALL_RISE_PER_F lowered, and a small hot water draw can still trip it if nothing heats the tank. Self-tests check that it stops a stalled pump and does not trip on warming, a hot water draw, a bigger tank or a switch-off.
- New files: a wiring diagram for the OLED version with the supply probe, and a bench test plan document (hair dryer, ice water and a multimeter, before the controller goes on a roof). The controller rules were run on the virtual board and in host tests, not on a real board; the supply probe pin and the 3V3 and ground on the touch version's socket come from earlier wiring notes, not a schematic.

## 3.16.0 - Checked against published data, and real horns on the sample aircraft

### Calibration against published data

- Dry sand and wet mud rolling resistance were raised (sand 0.16 to 0.34, mud 0.20 to 0.38) so a 22 inch rubber tyre, a car tyre and a small rubber wheel come out inside published ranges. Mud has no measurement behind it; it is only kept harder than sand. A rover now climbs less on sand.
- Published numbers panel: three new Rolling resistance rows (a McGill University thesis for a 22 inch rubber tyre in dry sand, and Engineering Toolbox ranges for a car tyre on sand and on packed dirt) and three new Propeller from the generator rows: a two-blade 14x8 from the propeller generator, run through the vehicle builder's blade analysis, against the University of Illinois wind-tunnel runs of an Aero-Naut CAM 14x8 folding propeller (static thrust and power coefficient, and the advance ratio where thrust reaches zero). Forge lands 19, 10 and 5 percent low. The real blade shape is not published, so this tests the whole chain from generator to thrust, not the blade analysis alone.
- Skywalker X8 test (a new self-test): a clean flying wing with the X8's size and mass (2.1 m span, 0.75 m2, 3.364 kg) is built in the scene and compared with the published wind-tunnel fit (Reinhardt, Gryte and Johansen, ICUAS 2022). Lift slope is within 2.5 percent. Drag is about three quarters of the tunnel fit and best lift-to-drag is 29 percent higher, which is expected: the model wing has no winglets, body, hinge gaps or propeller. The straight part of the lift curve ends near 9 degrees where the tunnel shows about 12. Nothing was tuned to match the X8.
- A list of open flight and bench data sets to download for the next round of checks is in the calibration write-up (the X8 flight sets from NTNU, a delivery quadcopter set from Carnegie Mellon, ALFA fault flights and others).

### Simulator: control linkages

- The sample aircraft (trainer, solar plane, floatplane, solar glider and solar drone) now have a standing control horn on every surface, a pushrod from the servo arm to the horn hole, and a servo set up so the four-bar linkage model solves each one. All 20 linkages report a usable geometry and the throw lands between 26 and 31 degrees each way, close to the old fixed half radian (0.5 rad, 28.6 degrees), so the tuned flights behave about the same. Before 3.16 these linkages did not solve and the flights used the fixed half radian.
- How it is found: for each surface a search tries the horn height, how far behind the hinge it stands, which skin it is on, a quarter turn of the servo about its shaft and an end point setting, runs every candidate through the same solver that reports the linkage, and keeps the first one whose horn touches the surface and clears every other part, with the rod kept clear of the other servos' links.
- A servo now has its own end point (like the end point setting on a radio, 20 to 40 degrees each way). It is how an aileron servo whose shaft sits on the hinge line (the surface then turns one to one with the servo) is set to about half a radian without moving the servo. The trainer family's rudder servo is turned a quarter turn about its shaft so its arm is square to the pushrod, and the glider and drone rudder servo sits 8 mm higher so its arm and horn clear the tailplane.
- The strict build now counts a control horn as sitting on a thin flat plate when a triangle of the plate touches the horn, not only a corner of the mesh (a flat plate has few corners).
- Honest limits: the servo body that is turned a quarter turn or raised is not checked for collisions against the neighbouring parts, only the horn and the rod are; the throw target of 0.5 radian is the old fixed number, kept so the tuned flights behave about the same; nothing has run on a real linkage.

### Test and release tools (for the maker)

- tools/runner.py runs the built-in self-tests from one command: all of them, a range, or those whose name matches a pattern. It starts its own page, runs the tests in chunks across two browsers, retries a chunk that was cut off, and reports any test that did not finish as a failure instead of leaving it out. tools/release.py builds, runs every test, packages the install files and the standalone info page, and stops at the first failed step. Neither touches a live page.

### Solar heater: a simulated day

- New in the Circuits bench for the Solar water heater controller starter: Simulate a day. The real controller sketch runs on the virtual board for 24 hours while a loop model plays the sun, a flat-plate collector, the coil in the tank and hot water use. Pick the day (Dec 21, Mar 21, Jun 21, Sep 21), the sky (clear, passing clouds, overcast), the tank temperature at midnight and the collector area. The sketch runs unmodified at its own loop rate in about 25 seconds, or in a fast mode in about 5 seconds.
- The report shows the collector and tank temperatures through the day with the hours the pump ran, the sun on the collector, the heat that reached the tank and the collector efficiency over the day, the hot water drawn, the tank standby loss, the peak temperatures, the pump hours and starts, and what the safety rules did (cooling, the collector high limit, the no-flow stop, freeze protection).
- What it shows on the starter's settings: a clear December day puts about 11 kWh into a 100 gallon tank with 6 m2 of collector; on a clear June day the tank sits at MAX TANK for about 5 hours and the cooling rule holds the collector near 210 F, where with cooling switched off it reaches 243 F; a dead pump (relay clicks, no heat moves) ends in the no-flow stop; passing clouds on a December day cut the heat to the tank to about half and raise the pump starts from 3 to 12, but the pump delay keeps it from chattering; an overcast December day never starts the pump.
- Honest limits: the model is textbook rules of thumb (Duffie and Beckman flat-plate collector with FR(ta) 0.72 and FR UL 4.5 W/m2K, Meinel and ASHRAE clear-sky sun at 40.4 N and 1.5 km, incidence angle modifier 1 - 0.1 (1/cos - 1)). The tank is one node with no layers, so a hot water draw cools the whole tank at once; the coil has one fixed heat transfer number; there is no wind, no pipe loss and no backup heater. Nothing has been checked against a real solar installation.

### Materials: a bigger standard list and a quick pick

- Forty new rows at the end of the material list (the old rows keep their numbers, so saved projects load the same). Thirteen woods from the USDA Wood Handbook at 12 percent moisture, with their grain stiffness ratios: white ash, quaking aspen, western red cedar, black cherry, coast Douglas-fir, shagbark hickory, northern red oak, white oak, eastern white pine, loblolly pine, ponderosa pine, black walnut and old-growth redwood.
- Sixteen new metals: aluminium 7050, 5083 and 6082; steels 4130, 4340 and A572 grade 50; A228 music wire; a hardened pin steel; cold-worked stainless 304 (the A2-70 screw grade); duplex 2205; two bronzes; Zamak 3; titanium grade 2; Inconel 718; magnesium AZ91D. Eleven new plastics and foams: nylon 6/6 at 50 percent humidity, rigid PVC, polypropylene, UHMW polyethylene, Ultem PEI, PTFE, PVDF, Delrin homopolymer, ABS sheet, EPP foam and XPS foam.
- Every new row names its source in the row note and has a heat row, so the Heat and cold test works on all of them (zinc and Inconel got their own strength-against-temperature curves). A new self-test checks each row against the published numbers, the heat rows, the grain data and the shear to yield ratio of the metals.
- Standard small parts (pushrods, clevis pins, clips, collars, nylon posts) now read their strength and stiffness from the material table instead of a second copy, so a part and its material cannot disagree. Music wire uses the A228 row, stainless the A2-70 row and hardened pins the pin steel row.
- Some numbers moved with it: mild steel is now the cold-drawn 1018 row (yield 370 MPa, was 350; tensile 440, was 550, so a mild steel clevis pin cuts at about 20 percent less load), brass is C360 half hard (yield 310 MPa, was 200), aluminium is 6061-T6 (276 MPa, was 240) and nylon is in its 50 percent humidity state (1400 MPa stiffness, was 2800: a nylon part in normal air is not bone dry).
- The carbon rod keeps its lower 500 MPa limit on purpose: a pushrod is pushed as well as pulled, pultruded rod fails in compression well below its bending strength, and the glued end fittings let go first.
- A part named for a new material (walnut plank, music wire pushrod, 4130 tube, UHMW slider, epp wing core) picks that row automatically in the assembly list; music wire now picks the music wire row instead of 1045 steel.
- Last used: every material drop-down (Break test, Heat and cold test, Bill of materials, Print estimate, the Assembly list and the others) starts with a Last used group holding the ten materials you picked most recently, newest first. It is kept by material name, saved in the browser when it allows that and for the session when it does not, and it never changes the full list underneath.
- Honest limits: the new rows are typical published values for one condition each (room temperature, dry unless the name says otherwise), not a rating for a real part. The foam stiffness (EPP about 4 MPa, XPS about 10 MPa), the XPS density, the hickory tension across the grain and a few wood stiffness ratios borrowed from a related species (aspen, hickory, white oak, eastern white pine) are estimates, marked as such in the row notes.
- More honest limits: PTFE, PVDF, Delrin homopolymer and ABS sheet are common handbook values that were not re-read from a data sheet. The hardened pin steel numbers are a rule of thumb for a through-hardened bearing steel. Foams use the same solid-material model as everything else, so crushing, creep and the strain-rate behaviour of foam are not in it.

## 3.15.0 - Things that go wrong in flight: power faults, vibration, real linkages and soft ground

### Simulator: faults

- Power faults (Fly tab, Power faults): a battery that sags under load can reset the controller board. When the loaded pack voltage stays under the board's limit for longer than its capacitor can ride through (30 ms) the board resets: the speed controllers hold the last throttle for 0.25 s and then cut it, the servos hold where they were, and the program restarts after a 1.5 s boot, disarmed. The limit is a guess from the cell count (6.0 V for 2S and up, 3.5 V for one cell) and can be typed over. A button works out the lowest charge at which full throttle would reset the board.
- ESC desync: a big throttle step while the motor is turning slowly (5 to 22 percent of top speed) on a propeller that is slow to spin up makes a sensorless speed controller lose the rotor, and the motor stops for a second. A motor that starts from rest, or one that was already running fast, does not desync.
- Signal timing: a throttle command only changes when the next pulse frame arrives (50 Hz for plain PWM, 400 Hz fast PWM, 4 kHz OneShot, tens of kHz for DShot) and a servo only listens at its own frame rate (50 or 333 Hz). The plain Simulator keeps ideal timing; a strict build uses fast PWM and 50 Hz servos.
- Vibration (Fly tab, Vibration and loosening): each propeller has an imbalance class (balanced, average, poor, chipped), and the arm that carries it answers like a mass on a spring, so the shaking at the motor is small at low speed, large when the turning rate or the blade-pass rate nears the arm's own frequency, and flat above it. Arm frequencies come from the printed arm's size, material and temperature. The panel lists the speed bands near resonance and says if the hover speed sits in one. A mount choice for the controller board (screwed on hard, foam pads, gel grommets) takes out part of the shaking before it reaches the accelerometer and gyro.
- Fasteners loosen: every screw, bolt, insert or pin loses its clamp in proportion to the square of the shaking at its place and the square of how poorly its hardware locks (a plain nut loosens quickly, a nylon-insert nut slowly, a wedge-lock pair hardly at all). The joint is weakened as the clamp goes, and when the clamp is gone the part comes away and the break-up physics takes over. Flight hours since the fasteners were last tightened can be set ahead. With sensor noise on, the shaking at the board adds to the accelerometer and gyro readings.
- Free-fall test: a bare box with no thrust tumbles, a bottle rig spins and a streamlined capsule stays pointed along its fall (this was already how the shape drag behaves; it is now a test).

### Controls and linkages

- Real linkage geometry: where a strict build joins a servo to a control surface with a horn, a pushrod and a hinge, the control throw is worked out by sweeping the four-bar linkage over the servo travel, from the arm length, horn length and rod length that sit in the model. A half-length horn doubles the throw, a short rod or a quarter-length horn binds and caps the throw at 70 degrees, and a rod lying along the hinge or a horn in line with the rod at neutral (dead centre) is refused and the old fixed throw is kept. The Fly tab shows the numbers per control under Control linkages and has a switch to go back to the fixed throw.
- Gears and bearings (Fly tab): tooth strength by Lewis' formula for gears between a servo and a surface (the servo's stall torque stepped up by the ratio) and for spur gears from the Machining tool that sit at a meshing distance; play from the centre distance (2 d tan 20 degrees, binding when closer than 3 percent of a module); and L10 life for ball bearings next to a wheel from the catalogue rating and the wheel load.

### Rover

- Ackermann steering: the inner front wheel turns more than the outer one so the wheels point at one turn centre on the fixed axle's line, instead of scrubbing sideways.
- The limited-slip clutch is now a torque-biased model with a bias ratio of 3 and a preload of 12 percent of the motor's top torque, so on a patch where one wheel has little grip the other still pulls, between an open and a locked axle.
- Ground types (Fly tab, Ground): pavement, packed dirt, short grass, loose gravel, dry sand, wet mud or fresh snow, everywhere or as a strip between two positions. Each one changes the grip, the slip needed to reach full grip and the rolling resistance (a small wheel sinks further than a big one). The panel lists the steepest slope the rover could climb on each, limited by motor torque or by grip, and a stall watch reports wheels that are told to drive but do not turn. Pavement changes nothing.

### Parts and fits

- New standard parts under Rails and couplers: MGN12C, MGN12H, MGN15C and MGN15H miniature linear guide rails with counterbored holes, the matching blocks with four M3 holes (ratings C and C0 from the maker's catalogue), and flexible or rigid shaft couplers for 3 to 10 mm shafts in aluminium 6061.
- Moving fits: each servo's pivots now show the range of shop temperature over which the whole linkage stays free, and what happens at each edge (printed holes shrink faster than steel shafts in the cold, so a tight fit binds first when cold). A generic sweep function is available to any fit.

### Solar heater controller

- A day-long model of collector, 100 gallon tank and pump runs the controller sketch through nine scenarios (clear summer, cloudy spring, idle summer, weak winter sun, a freezing night, the pump stalling twice, short and long pump delays) on a computer and draws the picture that is in the touch package.
- The model found that the no-flow check judged only the first window of each run, so a pump that stalled later in the day was never caught. Both sketches (OLED and touch) now check again in every window. A stall at 10:00 is now stopped at 10:09 instead of 17:32. The tests were extended to cover it.

### Honest limits

- Nothing has flown or driven for real, and none of the new faults have been measured on hardware. The brownout limit is a guess from the cell count, the ride-through and boot times and the 0.25 s hold are typical values, the desync rule is a risk score (step size times how far below 22 percent speed times the propeller's spin-up time) and not a model of the commutation, and signal timing is sample-and-hold at the frame rate. An empty pack's board supply is taken as 3.1 V per cell.
- Vibration: the imbalance classes (0.02, 0.06, 0.25 and 1 mm of centre-of-mass offset), the 3 percent blade-pass ripple, the 0.1 m distance over which shaking dies away along the frame, the 10 hour time constant of loosening at 1 g for hardware that does not lock, and the clamp at which a joint lets go are rules of thumb. Only the first bending mode of each arm is modelled, with its motor as a point mass; the frame's other modes are not.
- Linkage geometry uses the pushrod ends, the arm hole and shaft from the part, and the hinge at the front edge of the surface (a quarter chord behind it for a stabilator, tailplane or canard). The sample vehicles' linkages lie along the hinge or in line with the horn, so they keep the old throw; only a hand-built square linkage gets a computed one. The servo stall against the air load is the older mechanism solver's job.
- Gears: allowable tooth stress is 0.30 of yield for plastics and 0.40 for metals, the printed-tooth speed factor is a simple one, the Lewis factor is interpolated from the table for 20 degree teeth, and a printed gear is taken as its bulk material (no infill or layer-direction allowance beyond the material row). No contact stress, wear or shaft deflection. Bearings: a life factor of 0.5 for dirt, loads shared equally between wheels; the catalogue lives of hobby loads are far beyond anything that matters.
- Rover: Ackermann steering and the torque-biased clutch are rules of thumb. Ground grip, slip and rolling resistance factors are typical hobby-wheel values, not a soil model; the sinkage is not drawn and the slopes are only those of the hill terrain. The temperature range of a fit uses the same handbook expansion numbers as before.
- MGN rail and block sizes are rounded from the maker's catalogue; the rail is a plain bar with holes (no ball grooves), the block has a plain channel, and ratings are for 50 km of travel.
- The solar loop model uses typical flat-plate catalogue numbers (5.6 square metres, 0.72 optical efficiency, 4.2 W per square metre per kelvin, an 800 W per kelvin glycol loop, coil effectiveness 0.55) and a one-node tank, not your collectors. The controller changes have been run on a computer and on the virtual board, not on a real board. A stall with a gap under 40 F in weak sun is still not caught. The supply-probe pin (IO32 on the I2C socket) and the 3V3 and ground on that socket come from earlier wiring notes, not a schematic.

## 3.14.0 - Machines that move: fits, extrusions and a bed-slinger printer

### Machines

- New sample: a small Ender-3-style bed-slinger 3D printer without the hot end (Custom, Sample models). Aluminium extrusion frame, a bed on two Y rods pulled by a GT2 belt, an X carriage on two rods pulled by a second belt, a gantry on two Z rods lifted by a T8 lead screw, three NEMA 17 steppers on A4988 drivers and three end switches, all wired to an Arduino Nano. Everything is driven by the motors and nothing else.
- New Machine motion test (Custom menu): reads the wiring and the parts and shows, per motor, which pulley or screw it turns, which belt carries which carriage, the steps per millimetre (80 per mm for the belts and 400 for the screw at 1/16 microstepping), how hard the motor can push, and why a motor does not drive anything when a part is missing. Home on the end switches, jog each axis, switch the motors off and watch the parts move.
- Belts need a pulley fixed on the motor shaft (a set screw), a pulley or idler at the far end and a clamp that grips the belt and is fixed to the carriage. A lead screw needs a coupler on the shaft and a nut fixed to the gantry. A missing part stops that axis, and the test says which part.
- Bearings on rods: each linear bearing is checked against its rod and its printed seat. A seat that is too tight rubs, a rod pair that is not parallel binds, a seat that is too loose rattles and adds slop. A binding axis that the motor cannot start stops while the other axes keep moving.
- Homing: the end switch trips when the moving part reaches its lever (about 53 mm in X, 43 mm in Y and 2.5 mm in Z for the sample), the zero point is set there, and a wrong coil order or an unwired switch sends the axis to the end of its travel and says so. A firmware invert on the motor fixes a reversed axis.
- Travel limits come from the parts themselves: a carriage stops when it meets a bracket, a pulley or the end of its rod, and a move past the end drops steps. Very fast moves drop steps because the stepper loses torque with speed. Direction changes lose the belt lash.
- The T8 lead screw is not self-locking: switch the motors off and the gantry sinks under its own weight, as it does on a real printer.
- In the Simulator the machine stays standing on the ground and the Fly tab has a button that opens the motion test.

### Modeling and layout

- Aluminium T-slot extrusions (2020, 2040, 2060, 2080, 3030, 3060, 4040, 4080) are standard parts with a real slot profile, material 6063-T5, a mass per metre, section properties and a bending and shear check from the profile. Any other size is refused.
- Friction and fit between moving parts: the clearance between a shaft and its hole sets the friction, the slop and whether a joint binds, for a servo pushrod, a hinge, an axle or a slider. Printed holes come out smaller by the amount in your printer calibration. Too tight and the servo cannot turn the linkage.
- Saving a project and undo now keep the machine tags, the fit settings and the position of every moving carriage.

### Machine physics

- Stepper torque now comes from the winding: the current rises against the coil's inductance and the back-EMF, so torque falls with speed along a curve instead of a straight line. The motion test gives a top speed for each axis and the push at rest.
- Heat: motor and driver temperatures from the current, with a still-air coefficient. A bare A4988 runs hot and derates, a TMC2209 runs cooler, a heat sink helps, and a printed part touching a hot motor gets a PLA warning.
- Resonance: each axis gets a natural frequency and a band of speeds to avoid, with a severity that depends on the microstepping.
- Flex: belt stretch under acceleration, rod sag, and the sag of extrusion beams, in microns, from the real belt stiffness, rod and beam sections.
- Stick-slip: friction depends on speed (a Stribeck curve). A dry or tight sliding fit can stick and jerk, and each axis is called smooth, rough or jerky. Ball bearings are smooth. The machine dialog can switch an axis to a printed plain sleeve with a drawn clearance (0.3 mm by default, which binds).
- Room and wear: shop temperature, humidity and hours of use change printed holes and shafts (growth, moisture swelling), stiffness, creep of an interference fit and wear of printed bearing surfaces. The defaults (20 C, 50 percent, 0 hours) give the old numbers. The room settings belong to the session and are not saved with a project.
- Aircraft with linkage play: a roll-assist fix lets the autopilot settle with a dead zone in the aileron linkage, and the default joint holes are tighter (0.05 mm of play), so planes with a fit-model linkage still trim, take off and land.

### Print shop

- Object menu, Split to fit the print bed: cuts a part that is bigger than the bed into pieces that fit (the longest side along the long side of the bed), puts round pegs on one side of every cut and matching holes on the other (hole = peg plus your sliding clearance from the printer calibration), skips places that are too thin or hollow and says so, and arranges the pieces on the bed. One Undo takes it all back.
- Object menu, Hole sizes for my printer: for a pin of a given size, the hole to draw for a press, sliding and loose fit with your printer calibration, what the fit model says each one does (grips, snug, or runs free with how much play), and the smallest hole it calls free-running.

### Solar heater controller

- The Solar controller starter circuit has safety rules: collector cooling (when the tank is at its maximum and the collector passes 210 F the pump keeps running until the tank is 20 F over the maximum, never above 180 F), a collector limit that stops the pump at 250 F and restarts it at 235 F, a no-flow stop (5 minutes with a 40 F gap and a tank that did not warm) that only TEST then AUTO clears, a probe range check, watchdog calls, and freeze protection that is off unless the sketch switches it on. The 4-inch touch version has the same rules.
- The touch version has a SETTINGS button on its main screen. The MAX TANK, DIFFERENTIAL and PUMP DELAY sliders moved onto that page (the main screen now shows the current values in two lines), and it has ON / OFF switches for freeze protection, collector overheat protection (the cooling run and the 250 F stop together), the no-flow alarm and an optional supply probe.
- The freeze protection settings are reached from the settings page (FREEZE SETUP), and the FREEZE box on the main screen is now only a display: OFF when switched off, AUTO when it is on and waiting for a cold collector, ON while it is running. Everything is saved through a power cut. The OLED sketch has matching switches at the top (COLLECTOR_PROTECT, NOFLOW_ALARM, FREEZE_PROTECT). With overheat protection off, nothing limits the collector temperature.
- Optional supply probe on the touch version: a third thermistor on the hot pipe between the collector and the tank (wired to IO32, switched on in SETTINGS, off when new). The pump follows the hotter of the collector and supply probes, so a cool collector with a hot supply pipe still starts it, and the screen lights the probe that is calling (a tag and clamp on the hot pipe in the diagram, or the COLLECTOR label). If the collector probe fails the pump carries on from the supply probe and the status line warns; a bad supply probe never stops the pump.
- The 250 F limit, cooling and the no-flow check use the hotter probe, and freeze protection keeps watching the collector. The wiring sheet and README cover it. The OLED sketch has no supply probe.

### Honest limits

- Nothing has been run on a real machine. Stepper torque, current rise and back-EMF use typical data-sheet numbers, the driver current is taken as 70 percent of the motor rating, heating uses a still-air coefficient of 12 W per square metre per kelvin, belt and screw efficiency, friction, stick-slip and fit numbers are handbook rules of thumb (a 0.35 contact factor with a yield cap, the modulus of the bulk material, ball-bearing friction 0.03 when forced sideways), temperature, moisture, creep and wear use handbook-type numbers,
- travel limits and end-switch trips come from the boxes around the parts, and the controller is assumed to read its end switches with the pull-up on. The belt is drawn as a smooth band without teeth and acts as a spring of fixed stiffness, and printed parts are given a typical mass (PLA, about 35 percent solid).
- Extrusion profiles are simplified T-slot shapes: a 2020 weighs 0.44 kg per metre here against 0.49 to 0.54 in catalogues, a 2040 0.91 against 0.89, and the second moments of a 2040 are 4.75 and 1.42 cm4 against 5.1 and 1.4.
- A sliding fit drawn with your calibrated sliding clearance can still be called snug by the model on a long pin, because it also counts the roughness of printed walls.
- Split to fit the bed works on the triangles of a part: it needs a closed mesh, pegs go only where a ray test finds solid all round them, and a very detailed part can be slow or fail to close. Nothing has been printed.
- The solar controller rules and the watchdog calls have been run on the virtual board and on a computer, not on a real board. The no-flow check only judges a large gap (40 F), so a weak-sun no-flow is not caught, and a probe stuck at a believable reading is not detected.

## 3.13.0 - Strict assembly, real electrics, fasteners menu

### Simulator

- Strict build: every part is its own part. Anything not fastened or glued comes off: a propeller with no screws flies off its shaft, a wheel or gear leaves its axle, a spring with no mount springs out.
- Motors only spin if they are real motors from the Electronics tab, wired to a control board that has a program. A cut wire, a swapped phase, a dead battery or a snapped wing stops only the part it feeds.
- Controls move only through real linkages (servo, pull arm, metal clip, pushrod, control horn, clevis). Nothing gets a control because of its name any more.
- Rebuilt sample vehicles (trainer, solar plane, floatplane, quad, glider, drone, kit, helicopter, boat, rover): the board and sensors sit inside the body, ribbon wires run out to the motors, propellers are screwed on on a shaft adapter, and every part is attached with a fastener. The hexapod keeps its older build for now.
- Strict helicopter: the swashplate works only with three live, wired, linked servos; the main rotor sits on its motor through a mast. The helicopter wind test now holds waypoints in a 7 m/s wind.
- Strict boat: a brushless motor on the transom drives the propeller through a shaft adapter, and an SG90 servo moves the rudder through a clip, pushrod and horn.
- Strict rover: two geared DC motors (TT type) through an L298N driver turn the rear wheels, and the front wheels steer only when a live servo moves them through a clip, pushrod and horn. A driven wheel with no joint comes off when it spins. The older name-based rover stays available as F.legacyRover.
- Freefall realism: a body with no thrust now tumbles and weathervanes in air and wind (a rocket no longer stays perfectly upright). The Simulator opens with a light breeze.
- New sample: a clock built only from gears, a weight and springs, running by itself as a calibration for gears, weights and pulleys.
- Look-at-part camera: aim the view at any part in the vehicle list.
- Step and scrub time while paused, and set the clock to a chosen time.
- Motion sweep check: turns every rotating or swinging part through its whole travel and flags parts it would hit.
- Sample models are also in the Modeling menu, under Custom, Sample models.

### Fasteners

- New Fasteners menu holds the hardware library, standard objects, strength tables and the insert tools.
- Heat-set threaded inserts (M2 to M10): click a face and the pocket is cut and a brass insert part is placed flush. Auto pockets go under every mounting hole of a board, and one button turns the selected screws into inserts. Pull-out strength is scaled from published PA12 pull-out tests.
- Standard hardware with prebuilt strengths: bolt and screw grades (4.6 to 12.9, stainless A2 and A4, brass, nylon), nut and washer packs (plain, fender, split lock, tooth lock, wedge-lock, nyloc, flange, jam, threadlocker) and pin retainers (cotter pin, R-clip, E-clip). Proof loads and tightening torques follow the ISO tables.
- A part that shakes (a motor or a propeller) with a plain nut or a split washer, or a pin with no retainer, is warned about in the vehicle notes.
- New library parts: jam nut, nyloc nut, flange nut, lock washer, tooth washer, fender washer.
- Standard objects: pushrods (steel, carbon, nylon), clips, control horns, nylon clevis, ball link, clevis pin, cotter pin, R-clip, E-clip, dowel, roll pin and collar, each with its mass and a strength from its section.
- Sample vehicles now use this hardware: motors on inserts with wedge-lock washers, propellers on nyloc nuts, pushrods with R-clips, wheel axles with cotter pins.
- Standard ball bearings (607, 608, 6000, 6200, 6201 and 6205) are Standard objects, with their mass and load ratings from maker catalogues, and the rover front axle runs on them.
- Case from parts can drill the posts for heat-set inserts and lists how many to buy.

### Generators

- New generator: Tank mount for the solar controller box. Two identical saddle bars follow a 26.5 in tank (the Triangle Tube Cardinal 100), screw to the tank jacket, hold the box 8 mm off it, and carry the box's mounting ears on M5 heat-set inserts. Each bar prints standing on its end with no supports.

### Modeling and layout

- Floor plan moved to the far right of the top menu beside Medical and Chemistry.
- Floor planner: Clear all now also removes appliances and fixtures, not only the building.

### App

- Change log in the Help menu, with a drop-down for each version. The same text ships in the GitHub package as CHANGELOG.md.

## 3.12.0 - Electronics library, wiring, cases, installable app

### Electronics

- Electronics menu with detailed coloured models and true dimensions: ESP32 and other boards, steppers, drivers, servos, sensors, batteries and regulators. Every electronic in the Circuits library has a model with accurate size, screw holes and colours.
- Quick-connect adjustable wires between parts; wire mass, resistance and voltage drop feed the flight simulation.
- Wiring check (electrical rule check) with live simulator currents, plus heat from drivers, ESCs and regulators in the thermal model.
- Wiring sheet export: parts list, wire cut list, nets and a diagram. Auto-routing of wires around parts, with printable cable clips.
- Colour parts by temperature in the 3D view.

### Cases

- Case from parts: a printable base and lid with posts at the real screw holes, openings for connectors, wire pass-throughs, side vent slots, and fan and heat-sink cutouts.

### Joints and strength

- Joint view: parts shown 70% transparent, contact faces highlighted, strength shown, floating parts flagged.
- Fatigue under repeated loads (S-N life), with print direction and Miner's rule load mix.

### Simulator

- Fixed-wing auto-land with flare, go-around and crosswind crab.
- Hexapod sample: 18 steppers and 6 foot tap sensors on an ESP32 program that walks, runs and climbs.
- Helicopter holds waypoints in about 6 m/s wind; the trainer's front gear no longer levers off in the soft-strut drop.
- Touch controller for the solar heater: wiring sheet, parts list and box lid for the 4-inch display.

### App

- Installable desktop app: a GitHub Pages package (PWA) that installs from the browser, works offline and updates itself with a Restart prompt. It stays free.
- Medical and Chemistry tabs moved to the far right of the top menu.

## 3.11.0 - Joints, landings, thermals

### Joints and failure

- Touching parts are found and given a joint (glue, bolt, rivet, screw, fused print) with a strength. Every part has to be joined to the airframe.
- Joints and the weakest sections give way under flight and impact loads, so a crash breaks the vehicle into pieces.
- Print-layer strength direction check.

### Simulator

- Landing approach and flare for quad and helicopter autopilots, with autorotation flare and ground cushion.
- Wind estimator for the autopilot and better waypoint tracking in gusts.
- Thermals from ground heating, with wind drift and time of day.
- Heating network and battery temperature effects (winding resistance against temperature, cold pack resistance).
- Rockets: wind weathercocking and more comparisons with published flights.

## 3.10.0 - One Simulator tab, engine-out, solar heater controller

### Simulator

- The old Simulation tab is replaced by a single Simulator tab.
- Impact robustness: fast ground hits stay finite.
- Column buckling in Tests, Part tests and the quick check.
- Waypoint autopilot for quads and helicopters.
- Engine-out cases: motor cut, dead battery, dead-stick glide, helicopter autorotation and plane spin.
- Rocket drag: fin and base drag and the transonic rise, rechecked against published flights.
- Test this part button from the vehicle part list into the break test.

### Solar heater controller

- Pick the relay, display, sensors and power supply and EMT fittings; ESP32 sketch with adjustable difference tested on the virtual board; printable box with three 1/2 inch EMT holes, divider and display window; parts and wiring sheet.

## 3.9.0 - Test rigs, springs and pulleys, materials audit

### Test rigs

- Lake tests: water pressure to implosion, buoyancy and the maximum weight before it sinks.
- Air test rig: a propeller on a test stand, in a runway or a closed room, with airflow particles. Underwater impeller test in the lake. Wind turbine rig with rpm, power, Cp and tip deflection.
- Tests tab: break test on any part, vibration, drop and impact, heat and cold.

### Simulator

- Springs and dampers (suspension and release mechanisms); strings, pulleys and gears, so a servo can pull a string that moves a rudder.
- Flex: arm bending and temperature softening, with blade elastic twist in the thrust table. Propellers calibrated against published UIUC and APC data.
- Rotor effects (ground effect, vortex ring, translational lift, flapping), flexible wing with flutter warning, and a tire slip model with a differential for the rover.

### Materials

- Materials audit: every material now carries stiffness, strength, shear, density and Poisson ratio, and drives deflection and failure. Grain constants for plywood, bamboo and paper.
- Assembly list: a material drop-down on every part, automatic for stock items, and set the material on all selected parts at once.

### App

- The Photo and Fabric tabs were renamed Photo Studio and Fabric Studio.

## 3.8.1 - Rockets and parachutes

### Simulator

- Rockets: real model-rocket motors (Estes, Aerotech, Cesaroni), a burnout, coast and ejection flight model, and high-altitude air.
- Parachutes: canopy and streamer parts with drag, inflation and deployment by ejection charge, apogee, altitude or by hand.

### Other

- Embroidery logo switched to the round 3 flame and anvil mark.
- Anatomy skin is always at least 30% transparent.

## 3.8.0 - Body drag checked against published data

### Simulator

- Body drag coefficients were compared with published drag data (Hoerner and similar) and corrected per part.

## 3.7.0 - Wing section drag and lift

### Simulator

- Wing profile drag and maximum lift now come from the measured section thickness, camber and covering.

## 3.6.0 - Gusts and wind shear

### Simulator

- Fixed the Gust slider, which was about 75 times too weak, and put gusts on the Dryden model.
- Wind grows with height (shear), and gusts roll and pitch the airframe.
- Rough-air test panel.

## 3.5.0 - Damage tint

### Simulator

- Parts are coloured by damage in the 3D view: near the limit, overloaded or hit.

## 3.4.0 - Stall and sideslip

### Simulator

- Stall hysteresis, sideslip forces, adverse yaw and spin behaviour.

## 3.3.0 - Part failure, landings and crash effects

### Simulator

- Part failure framework: each part has a strength, breaks into pieces and becomes debris, and the camera and controller follow the piece that holds the controller board.
- Landings on ground and water with damage: gear leg and wheel overload, propeller strike, belly and fuselage impact, float and hull slam loads, and sinking when a float is lost.
- Aerodynamics fidelity: full-range polars, stall hysteresis, pitching moment, adverse yaw, sideslip, spin and body lift.
- Crash and impact effects: debris drawn as separate parts, dust, smoke, sparks, spray and damage readouts.
- Shape-sensitive body drag (skin friction and pressure drag from the mesh faces).
