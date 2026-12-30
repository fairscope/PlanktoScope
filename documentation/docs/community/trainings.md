# Trainings

At a build workshop, each participant sits down in front of a box of parts, and leaves with a PlanktoScope that works. The instrument spreads through people who take the time to organize such days and to share what they know. This guide is for them.

## The Train the trainer program

The train the trainer program prepares volunteers of the PlanktoScope community to train others in their turn. You may have used the PlanktoScope for years, or be discovering it now. This guide gives you what you need to prepare your own training, then to lead it.

## Event types

### Build workshop

A build workshop takes much longer to prepare than to hold, since the parts alone can take two months to arrive. You first find a place that can make the parts of the case, then you order all the others, you prepare the kits, and you welcome the participants.

#### Selecting the production site

The kits have to be made somewhere with the right tools, and with people who know how to use them. Begin by reading the kit guide and the assembly guide of your version, on the page [PlanktoScope Hardware](../setup/hardware/index.md). They say which tools are needed. Then look around you:

- **A fablab or a hackerspace.** These lists of [fablabs](https://fablabs.io/labs) and [hackerspaces](https://wiki.hackerspaces.org/List_of_Hacker_Spaces) show those of your region. They often have a culture of openness, the machines you need, and someone who can guide you.
- **A company.** Choose one that accepts small series, checks the quality of what it makes, and can ship it to you.

!!! tip

    For the case of the PlanktoScope, try woodworking companies. They often have a CNC machine, and are used to working from a digital file.

#### Material procurement

Start from the bill of materials (BOM), the list of all the parts of a PlanktoScope, and work out what you need for the whole workshop. Add columns for the suppliers, the delivery dates, the prices, the shipping costs and the import taxes. Then:

1. Look for suppliers, near you if you can, and compare their prices. Grouping your orders saves money.
2. Add spare parts, in case something breaks or gets lost, and the packaging in which you will sort the parts, with as little plastic as possible.
3. Check that your budget covers the parts, the shipping and the unexpected.
4. Place the orders early enough for everything to arrive before the workshop.
5. Follow each order, mark each component when it arrives, and contact the supplier if one is late.
6. If there is not enough time left to prepare and test everything, tell the participants and postpone the workshop. They will understand.

!!! warning

    Allow two months for delivery. Some of the special parts travel a long way, and customs may take time to inspect them. Have another plan ready in case one of them does not arrive.

!!! note

    If you cannot find a component, [ask on the forum](https://www.fairscope.com/forum/1) and we will be happy to help you find another that fits.

!!! tip

    Tell us how it went. We would love to hear what solutions you found, and what your PlanktoScopes cost you.

#### Prepare the Kit

On the day of the workshop, each participant should open a box in which nothing is missing. Prepare the kits beforehand, in this order:

1. Check what you received against the bill of materials (BOM), which gives all the components and their quantities.
2. Sort the components into kits, and keep a few extra ones aside in case a part is missing or damaged.
3. Pack and label the bags as the assembly guide shows, so that each part is easy to find.
4. Prepare the parts of the case. Apply the surface sealant and insert the nuts, as the kit guide explains.
5. Cut and solder the electronic cables. This saves time during the workshop.
6. [Buy the assembled HATs in the FairScope shop](https://www.fairscope.com/shop/201-003-planktoscope-hat-1-3-v2-6-assembled-168), one for each kit. They come tested, with their motor drivers and their fan, so there is nothing to solder on them and nothing to program.
7. Download the Raspberry Pi image and flash it to the SD card of each kit.
8. Test the kits, to make sure that all the components work and that the instructions are clear.

!!! tip

    Some tasks take a long time and teach little. Do them in advance, and keep the hours of the workshop for the others.

#### Conducting the workshop

It's finally here! Take a deep breath and let's go!

1. Before anyone arrives, set up the projector and open your slides.
2. Check the participants in as they arrive, then present the agenda and what they can expect from the workshop.
3. Show them around the venue, with the restrooms and the places where they can buy food.
4. Explain how to open the digital tools of the workshop, such as the shared notes, the survey and the chat.
5. If you want to take photos, explain your privacy policy and have the forms signed.
6. Let everyone introduce themselves, with their background and what interests them in the project.
7. Present the project, how the PlanktoScope works, the kit, the documentation and the git repository.
8. Give each participant a kit and the necessary tools.
9. Follow the kit guide or the assembly guide, depending on the format you have chosen.
10. Once the PlanktoScopes are assembled, follow [Getting started](../operation/index.md) and [User interface](../operation/user-interface.md) to use them.
11. For the final test, look at a pure culture, or at a sample that you take with a [plankton net](../operation/sample-collection.md#plankton-net) in the nearest water.

### Field trip

This part is still to be written. If you know how to take a group out to sample plankton, tell us how you go about it and what you have learned on the way. Your notes will help others to plan their own trip.

### Hackathon

This part is still to be written too. If you have organized a hackathon, describe how you did it, so that others can hold one around the PlanktoScope.

## General planning methods

The advice below applies to any event, in the order in which the questions usually come up.

### Building a team

List what has to be taken care of, the logistics or the agenda for example, and give each task to someone. Look for people who have the skills and like the subject, and mix their backgrounds, because each of them will see the workshop from another side.

Choose a leader who is organized, communicates well and knows how to delegate. Agree on how the team keeps in touch, by regular meetings, by email or on a shared platform, and ask everyone for their ideas.

### Communication channels

The channels that you choose will serve the team while it prepares the workshop, the participants while they build, and everyone afterwards.

- **Email** suits the updates, the materials, the reminders and the news that follow the workshop.
- **A chat** lets the participants ask questions, share files and talk together in real time. [Matrix](https://matrix.org/), for example, is secure and does not depend on a single server.
- **Video calls** help when the group is large or scattered.

Make sure that everyone can use these channels, and help those who are not used to them. Say how often to look at them, and how to answer. Keep the same ones after the workshop, to share news and to plan what comes next.

!!! tip

    We can open a channel for your workshop in the [PlanktoScope Slack](https://www.fairscope.com/slack). Ask us, it is quickly done.

### Selecting digital tools

Choose tools that open in a web browser, so that the participants can use them from any device. For example:

- [HedgeDoc](https://hedgedoc.org/), for notes that everyone writes together;
- [LimeSurvey](https://www.limesurvey.org/), to ask the participants what they need and expect;
- [Pretix](https://pretix.eu/), for the tickets and the registration.

### Find your audience

You may already know who will come. Even so, let others hear about your plans. Write to the nongovernmental organizations, the universities and the research institutions of your area, since some may want to take part, and others to help you organize.

!!! tip

    Join our [Slack](https://www.fairscope.com/slack). We can put you in touch with people and organizations who have shown an interest in the PlanktoScope.

### Determining the need

Someone who has never held a soldering iron and someone who builds electronics every day do not need the same workshop. Before you write the program, send the participants a short survey about their experience, their interests and what worries them. Talk with them too, if you can. Their work and their level will tell you where to spend time.

After the workshop, ask them what they thought of it, and use their answers to prepare the next one.

### Defining the goals

Three choices shape the workshop:

- **The number of participants.** Depending on your means, plan for a small group of 4-8 people, or a larger one of 8-12 people.
- **The number of microscopes.** Each participant needs the parts and the tools to build one.
- **The content.** The theory covers the principles of open-source hardware and software, and the design of the PlanktoScope. The practice is the assembly and the use of the microscope.

!!! tip

    Decide early what will be done during the workshop and what will be prepared before it. The better the preparation, the fewer problems the participants will meet on the day.

### Financial planning

Parts, equipment and other expenses add up quickly, so plan the money early.

1. **Decide who buys the kits.** If you sell them to the participants, count the parts, the shipping and the handling in the price. If they buy the kits themselves, tell them where, and about how much it will cost.
2. **Look for funding.** Think of grants, sponsors and crowdfunding, and of the organizations of your region that work in the same field. Tell them what the workshop is for and what you expect from it, and mention the open-source nature of the project, which may matter to them.
3. **Save on the rest.** Rent rather than buy, and ask universities or community organizations whether they can lend you a room or equipment, at a reduced cost or for free.

!!! tip

    If you organize the workshop on your own, a non-profit organization can collect the donations for you and keep clear accounts. A company that is able to do the accounting for the participants is another way.

### Creating a timetable

A workshop may take more than one day. Give each subject enough time, and write its duration on the schedule, so that the participants know what to expect. Leave room for breaks, meals and discussions, and some free time for what you could not foresee.

### Venue selection

Universities, research institutions, fablabs, hackerspaces and non-profit organizations may take an interest in the PlanktoScope, and lend you a room for free. Before you choose, check:

- the equipment, such as a whiteboard, a projector or a TV;
- the way there, by public transport or by car, and the parking;
- the food, whether there are shops nearby or you have to provide it;
- the room itself, which should be comfortable, large enough and well ventilated.

### Announcing the event

Announce the workshop long before it takes place, because the parts have to be ordered or made in the meantime. The announcement says:

- **when** it takes place, with the date, the start and end times, and the schedule, for example one day to build the PlanktoScope and one day to use it;
- **where**, with a link to a map, and how to come by public transport or by car;
- **what for**, for example to build a PlanktoScope that works and learn how to use it;
- **what the participants will learn**, such as assembling the kit and working with the software;
- **for whom** it is made, such as researchers, engineers or designers, and what they need to know already;
- **how** it goes, step by step for example, and which documentation they can read beforehand;
- **who leads it**, with a few words about their experience of the PlanktoScope;
- **what it costs**;
- **how to register**, where to get a ticket and until when, and whom to ask.

Add a few good images, of an earlier workshop or of a field trip for example, which show what the day will look like. Then post the announcement where the people you want to reach will see it, on a website or on social media.

!!! tip

    If you already know people who may be interested, send them the link by email or chat, and invite them personally.

### Preparing a presentation

The presentation gives the participants what they need to know before they open the box. Gather images, videos and diagrams, from the website of the PlanktoScope for example, and outline the main subjects, which are the components of the microscope, its assembly and its use. Prepare a handout that they can follow during the workshop, on paper or on a screen. Practice several times, and be ready to change your plan when you see how the group is getting on.

The presentation covers:

- the goal of the workshop and its schedule, with the breaks;
- the venue, the restrooms and where to buy food;
- the instructor, their background and how to reach them;
- the digital tools and the chat, and how to open them;
- the privacy policy, and the forms to sign;
- the project, with the kit, the documentation and the git repository;
- the survey at the end, and how the answers help the next workshops.

Leave time for a round of introductions at the beginning. It puts the participants at ease, and it shows you who is in front of you, which languages they speak, and what to adapt.

### Send a final reminder

Shortly before the workshop, write to the participants once more, and give them:

- the schedule of each day, with the breaks and the start and end times;
- the address, how to get there and where to park, and anything special about entering the building;
- the link to the kit guide and the assembly guide, to read beforehand;
- the last date to cancel, so that someone on the waiting list can take the place;
- any final instructions.

### Documenting the event

Photos show others what happened at the workshop, and help to announce the next one.

1. Ask the participants for their consent before you take photos of them. Tell them what the photos will be used for and by whom, and let those who prefer it stay out of them.
2. Bring a camera, DSLR or mirrorless, with its lenses, spare batteries and spare memory cards. Before you start, set it for the light of the room.
3. Think in advance about the photos you want, then watch for the moments that nobody planned.
4. Compose your pictures. Place the subject a third of the way across the image rather than in the middle, which photographers call the rule of thirds, and look for lines that lead the eye to it, such as the edge of a table.
5. After the event, choose the photos, edit them, and share them on social media.
6. If the participants have agreed to it, publish the photos under a license. We recommend the [Creative Commons license](https://creativecommons.org/). The [license page of the project](./license.md) tells more.

### Follow-up

The training goes on after the participants have left. Ask them what they thought of it, with a survey or one by one. Send them the slides, the handout and anything else that helps them continue. Encourage them to stay in touch with each other, on a forum or in a group. Offer another workshop, a webinar or a tutorial to those who want to learn more. Later on, ask them how they are getting on with their PlanktoScope and whether they use what they learned, and help those who are stuck.

## Improve this training program

This program improves each time someone who has led a training says what worked and what did not. Ask the participants and the instructors, correct what is out of date, and add what you have learned.
Vary the ways of teaching too, with practical work, discussions and online resources, or newer means such as games and virtual reality, and let the participants help each other. Then look at what they do with the training afterwards.

The page [Contribute](./contribute/index.md#improve-the-documentation) explains how to change this guide.
