import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { SITE } from './site.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = readFileSync(path.join(ROOT, 'careers.html'), 'utf8');

const headStart = base.indexOf('<body');
const bodyTop = base.slice(headStart, base.indexOf('</header>') + '</header>'.length);
const footerTail = base.slice(base.indexOf('<footer class="ftr">'));

function grab(re, src = base) {
  const m = src.match(re);
  if (!m) throw new Error('missing block: ' + re);
  return m[0];
}
/* The catalogue is a shared, cacheable file rather than 9 KB inlined on every page. */
const catalogScript = '<script>document.documentElement.classList.add(\'js\');</script>\n<script src="./catalog.js" defer></script>';

const sectors = [
  {
    slug: 'banks',
    name: 'Banks & financial institutions',
    h1: 'Cash handling for banks that <span class="grad">cannot afford a miscount.</span>',
    lede: 'Teller lines, back offices and vaults across the UAE run on machines we specified, installed and keep maintained — with authentication evidence your auditors can stand behind.',
    meta: 'Banknote counters, discriminators and multi-pocket fitness sorters for banks and financial institutions in Dubai and the UAE — specified, installed and serviced since 2005.',
    short: 'Counters and fitness sorters for teller lines, back offices and vaults — with authentication evidence auditors can stand behind.',
    image: 'treasury-room.jpg',
    imageAlt: 'A treasury counter with a banknote counter ready for the teller line',
    flowTitle: 'What a branch cash desk actually does.',
    flowLede: 'Every one of these steps is a place where a machine either protects the number or quietly corrupts it.',
    steps: [
      ['Teller intake', 'Notes arrive mixed, in unknown condition. The first pass establishes count, denomination and authenticity before anything is credited.'],
      ['Verification', 'UV, magnetic, infrared and image sensors check each note. Suspects are rejected into a separate pocket — never quietly counted.'],
      ['Fitness sorting', 'Notes are sorted by denomination, series and orientation so unfit notes leave circulation and fit notes go back out.'],
      ['Consolidation', 'Batches are bound, strapped and recorded. The machine report, the bundle and the ledger have to agree.'],
    ],
    kitTitle: 'Equipment we specify for branches.',
    kit: [
      ['Teller-line counters & discriminators', 'Compact, fast and loud about counterfeits — for single-currency tellers and mixed-value back offices alike.', './products.html#cash-counting', ['Up to 1,500 notes per minute', 'UV, MG, IR and image sensing', 'Value counting for end-of-day balancing'], 'Cash counting'],
      ['Multi-pocket fitness sorters', 'For branch back offices and cash centres that must separate fit from unfit notes and report on both.', './products.html#cash-sorting', ['Two and three-pocket configurations', 'Sorting by denomination, series, orientation', 'Throughput sized to branch volume'], 'Cash sorting'],
      ['Note binding & strapping', 'Counted notes finish as uniform bundles that reconcile against the machine report.', './products.html#note-binding', ['Consistent strap tension', 'Bundle and batch counters', 'Duplex models available'], 'Note binding'],
    ],
    specs: [
      ['Specified, not sold', 'We map your daily volume, currency mix and reporting requirements before recommending a model. If a tabletop counter is the honest answer, that is what we quote.'],
      ['Serviced by the same team', 'Breakdown calls are attended within 24 hours and preventive visits keep sensors clean and calibration true. A dusty sensor is the most common cause of a false reject.'],
      ['Documented', 'Operators are trained on site and every service visit is recorded, so maintenance history is available when auditors or procurement ask for it.'],
    ],
    splitTitle: 'Authorised in writing by the manufacturers.',
    splitText: 'We hold manufacturer authorisation letters for the brands we represent in the UAE, including sole distributor rights for BCASH. That matters in a bank: it is the difference between a supplier and a channel.',
    splitBullets: ['Sole UAE distributor for BCASH', 'Agent for Tay-Chian and Kaixun', 'G+D, Hitachi and Cassida equipment supplied and supported'],
    faq: [
      ['Can one machine handle mixed currencies?', 'Yes — multi-currency discriminators count mixed stacks and identify each denomination. Tell us which currencies you handle: not every model supports every currency, and we confirm compatibility before quoting.'],
      ['Do you supply a single branch or a whole network?', 'Both. A single teller counter and a network rollout go through the same specification process, with installation scheduled around branch hours and reporting consolidated for head office.'],
      ['What happens when a machine goes down?', 'Call our Dubai office. Breakdown calls are attended within 24 hours, and we carry common parts for the brands we represent. Preventive contracts reduce the calls in the first place.'],
    ],
  },
  {
    slug: 'exchange-houses',
    name: 'Exchange houses',
    h1: 'Multi-currency counting for <span class="grad">exchange houses.</span>',
    lede: 'A remittance counter handles more currencies in a day than most banks handle in a month — and every one of them has to be counted, verified and reconciled before close.',
    meta: 'Multi-currency banknote counters and counterfeit detection for exchange houses and remittance centres in Dubai and the UAE.',
    short: 'Mixed-stack counting, counterfeit detection and coin equipment for counters that handle several currencies before lunch.',
    image: 'treasury-room.jpg',
    imageAlt: 'Counting and sorting equipment in a cash office',
    flowTitle: 'Where exchange counters lose time.',
    flowLede: 'Speed at the counter is the product. Anything that makes a teller stop counting costs customers.',
    steps: [
      ['Counter intake', 'A customer hands over a mixed stack of one, two or three currencies. The count has to be right the first time, in front of them.'],
      ['Currency identification', 'The machine identifies each note and currency, separating anything it cannot verify rather than guessing.'],
      ['Counterfeit check', 'UV, magnetic and infrared sensors flag suspect notes before they enter the drawer, protecting both the branch and the customer relationship.'],
      ['Close of day', 'Counters reconcile totals by currency and denomination, so the cashier closes a ledger instead of re-counting a drawer.'],
    ],
    kitTitle: 'Built for multi-currency, mixed-value work.',
    kit: [
      ['Multi-currency counters', 'Count up to ten currencies, including mixed stacks, with sorting by year of release and orientation.', './products.html#cash-counting', ['Mixed-stack counting', 'Sorting by series and orientation', 'Counterfeit detection on every pass'], 'Cash counting'],
      ['Coin counting & rolling', 'Small change is still cash. Counters, sorters and rollers keep the coin side of the counter honest.', './products.html#coin-counting', ['Counting at up to 300+ coins/min', 'Sorting by denomination', 'Rolling and bagging options'], 'Coin counting'],
      ['Counterfeit detectors', 'Standalone UV and magnetic detectors for spot checks at the counter.', './products.html#also', ['UV and MG inspection', 'Compact counter-top units', 'Simple one-button operation'], 'Detection'],
    ],
    specs: [
      ['Currency coverage confirmed first', 'We check the exact currencies and series you handle against the model before quoting. A machine that cannot read a currency is worse than no machine.'],
      ['Peak-hour speed', 'Throughput matters at 5pm on a Thursday, not in a brochure. We size the machine to your busiest hour, not your average day.'],
      ['Service that keeps the counter open', 'Breakdown attendance within 24 hours, with preventive visits scheduled outside your peak trading window.'],
    ],
    splitTitle: 'Two decades of cash desks in one city.',
    splitText: 'Since 2005 we have supplied exchange houses, banks and cash centres in Dubai and the wider UAE. We know the currencies that cause trouble and the models that read them cleanly.',
    splitBullets: ['Multi-currency and mixed-stack expertise', 'Coin and note handling from one supplier', 'Installation and operator training on site'],
    faq: [
      ['Which currencies are supported?', 'It depends on the model. Cassida and G+D machines cover a broad range of currencies and series, but coverage changes with series updates. Send us your currency list and we will confirm model by model.'],
      ['Can the machine sort by year of release?', 'Several models can sort by series or year and by note orientation — useful when you need to pull older series out of circulation.'],
      ['Do you supply coin equipment too?', 'Yes. Coin counters, sorters and rollers are part of the same range, so a branch can be equipped for both notes and coins from one supplier.'],
    ],
  },
  {
    slug: 'cash-centres',
    name: 'Cash centres & cash-in-transit',
    h1: 'Throughput for <span class="grad">cash centres and CIT.</span>',
    lede: 'Central cash operations are judged on two numbers: notes processed per shift, and discrepancies per million. Both come from the machine on the floor and the way it is maintained.',
    meta: 'High-throughput banknote processing, multi-pocket sorting and note binding for cash centres and cash-in-transit operators in the UAE.',
    short: 'Volume processing, multi-pocket fitness sorting and bundling for central cash operations and transit operators.',
    image: 'treasury-room.jpg',
    imageAlt: 'High-volume cash processing environment',
    flowTitle: 'A cash centre is an assembly line.',
    flowLede: 'Every stage must feed the next without re-handling. That is a layout problem as much as an equipment problem.',
    steps: [
      ['Bulk intake', 'Sealed deposits are opened, logged and fed into high-capacity processors that establish count and authenticity at speed.'],
      ['Multi-pocket sorting', 'Notes are routed by fitness, denomination and orientation into separate pockets, so unfit notes leave the cycle immediately.'],
      ['Bundling', 'Sorted notes are strapped and bundled to a consistent standard, with counts that reconcile to the machine report.'],
      ['Reporting', 'Shift totals by machine, operator and denomination give management a true picture of throughput and variance.'],
    ],
    kitTitle: 'Equipment for volume, not for a desk.',
    kit: [
      ['High-capacity processors', 'Two and three-pocket systems for continuous processing, with external display support for operators on the floor.', './products.html#cash-sorting', ['Three output pockets', 'Multiple sorting variants', 'Built for continuous shifts'], 'Cash sorting'],
      ['Multi-pocket fitness sorters', 'Separation of fit and unfit notes at a throughput that keeps a cash centre on schedule.', './products.html#cash-sorting', ['Fitness sorting', 'Denomination and series routing', 'Image-based verification'], 'Cash sorting'],
      ['Binding & bundling', 'Strapping machines that turn sorted stacks into sealed, labelled bundles ready for vault or transit.', './products.html#note-binding', ['Consistent bundles', 'Batch counting', 'Duplex options'], 'Note binding'],
    ],
    specs: [
      ['Layout and workflow review', 'We look at how cash moves through your floor — intake, processing, bundling, vault — before recommending equipment. The machine is one part of the line.'],
      ['Uptime is the product', 'Preventive maintenance on a fixed schedule, spare parts held locally, and breakdown attendance within 24 hours.'],
      ['Operator discipline', 'Machines are only as accurate as their operators. We train your team on calibration checks, cleaning and reject handling.'],
    ],
    splitTitle: 'One partner for the whole line.',
    splitText: 'Counters, sorters, coin equipment and binding machines from a single supplier — installed, commissioned and maintained by one technical team, so responsibility never bounces between vendors.',
    splitBullets: ['Notes, coins and binding from one source', 'Commissioning and operator training', 'Preventive maintenance with reporting'],
    faq: [
      ['How much volume can a single machine handle?', 'It depends on the model and the mix of notes. Rather than quote a brochure number, we measure your shift volumes and currency mix, then size the equipment with headroom for peak days.'],
      ['Do you support multi-shift operation?', 'Yes. Machines specified for cash centres are chosen for continuous duty, and we schedule preventive maintenance around your shift pattern.'],
      ['Can you integrate with our existing reporting?', 'Several models export counts and batch reports. Tell us what your operations team needs to see and we will confirm which models support it.'],
    ],
  },
  {
    slug: 'hotels',
    name: 'Hotels, resorts & casinos',
    h1: 'Cash desks that <span class="grad">never close.</span>',
    lede: 'Front desks, outlets, gaming floors and back offices reconcile around the clock, in several currencies, with staff who change every shift.',
    meta: 'Banknote counters, coin equipment and cash-handling support for hotels, resorts and casinos in Dubai and the UAE.',
    short: 'Front desks, outlets and gaming floors reconciling around the clock, in several currencies, across changing shifts.',
    image: 'treasury-room.jpg',
    imageAlt: 'A refined hotel cash desk with counting equipment',
    flowTitle: 'A 24-hour cash cycle has no quiet hour.',
    flowLede: 'When shifts hand over three times a day, the machine has to be simple enough that every operator gets the same answer.',
    steps: [
      ['Shift handover', 'Each cashier counts their float and takings at handover — often in more than one currency, often in a hurry.'],
      ['Outlet reconciliation', 'Restaurant, bar, spa and front-desk takings are counted separately so variances can be traced to a department, not a shift.'],
      ['Foreign currency', 'Guest payments in several currencies need a machine that identifies notes rather than assuming a single currency.'],
      ['Night audit', 'The nightly close depends on counts that were recorded correctly hours earlier. Clean data in, clean audit out.'],
    ],
    kitTitle: 'Simple enough for a changing team.',
    kit: [
      ['Compact tabletop counters', 'A premium, compact system for front offices and outlets where space is short and presentation matters.', './products.html#cash-counting', ['Counting, sorting and authentication', 'Compact footprint', 'Simple operator workflow'], 'Cash counting'],
      ['Multi-currency counters', 'Count mixed currency stacks from international guests without sorting by hand first.', './products.html#cash-counting', ['Mixed-stack counting', 'Counterfeit detection', 'Value counting by currency'], 'Cash counting'],
      ['Coin counting & rolling', 'Bar and outlet change counted and rolled without a queue forming at the back office.', './products.html#coin-counting', ['Fast coin counting', 'Sorting by denomination', 'Rolling options'], 'Coin counting'],
    ],
    specs: [
      ['Trained for shift work', 'We train multiple operators, not one cashier. Every shift should produce the same count from the same machine.'],
      ['Discreet and presentable', 'Equipment for a front desk has to look right in a lobby. We choose models that suit the space, not just the spec sheet.'],
      ['Service on your clock', 'Preventive visits scheduled in low season and around your operating hours, with breakdown attendance within 24 hours.'],
    ],
    splitTitle: 'Hospitality runs on repeatability.',
    splitText: 'Hotels and casinos do not buy one machine for one person — they buy a standard that every shift can follow. That is how we specify: consistent models, consistent training, consistent service.',
    splitBullets: ['Multi-currency handling for international guests', 'Compact models for front desks and outlets', 'Coin equipment for bars and retail outlets'],
    faq: [
      ['Can staff count several currencies at once?', 'Multi-currency models do exactly that: they identify each note in a mixed stack instead of forcing a pre-sort by hand.'],
      ['Is the equipment suitable for a front desk?', 'Yes. We supply compact tabletop systems designed for visible counters, and we can advise on placement so counting does not happen in front of guests.'],
      ['Do you provide consumables and spare parts?', 'Yes — straps, rollers, cleaning consumables and common spare parts for the brands we represent, delivered across the UAE.'],
    ],
  },
  {
    slug: 'retail',
    name: 'Retail & supermarkets',
    h1: 'Till floats and cash offices, <span class="grad">counted fast.</span>',
    lede: 'Supermarkets, hypermarkets and multi-branch retail groups count the same tills every day, at every store, and expect the same answer every time.',
    meta: 'Money counters, coin sorters and cash-office equipment for retail stores and supermarket groups in Dubai and the UAE.',
    short: 'Till floats, coin change and end-of-day banking counted the same way in every store, every night.',
    image: 'marble-navy.jpg',
    imageAlt: 'Polished stone surface representing a retail cash office',
    flowTitle: 'The daily cash cycle in a store.',
    flowLede: 'A store does not need a cash centre. It needs a repeatable twenty minutes at the end of the day.',
    steps: [
      ['Till collection', 'Bags arrive from the floor with mixed notes and coins, often in a hurry and often short of a full count.'],
      ['Note counting', 'Counters establish totals quickly and flag suspect notes before they are banked.'],
      ['Coin handling', 'Coin counters and sorters turn bags of change into rolled or bagged amounts ready for the bank or the next float.'],
      ['Float preparation', 'Counted cash is split back into floats for the next shift, with totals recorded against each till.'],
    ],
    kitTitle: 'Right-sized for a store, not a bank.',
    kit: [
      ['Everyday money counters', 'Designed for small retailers and store cash offices at a competitive level, with value counting for easy balancing.', './products.html#cash-counting', ['Up to 1,500 notes per minute', 'Value counting', 'Counterfeit detection'], 'Cash counting'],
      ['Coin counters & sorters', 'Fast, reliable coin counting that turns a bag of change into a reconciled figure.', './products.html#coin-counting', ['Sorting by denomination', 'Batch stops', 'Rolling options'], 'Coin counting'],
      ['Note binding', 'Optional strapping for groups that bank in standard bundles across many stores.', './products.html#note-binding', ['Uniform bundles', 'Batch counting', 'Low maintenance'], 'Note binding'],
    ],
    specs: [
      ['Multi-store consistency', 'Groups standardise on one or two models so training, spares and reporting are the same in every branch.'],
      ['Busy-season headroom', 'We size for Ramadan, DSF and weekend peaks rather than the quietest week of the year.'],
      ['Support across emirates', 'Service coverage for stores in Dubai, Abu Dhabi, Sharjah and the Northern Emirates, scheduled around trading hours.'],
    ],
    splitTitle: 'A cash office that closes on time.',
    splitText: 'The value of a counter in retail is not its speed in a demo — it is that the store manager gets home twenty minutes earlier, with a number they trust.',
    splitBullets: ['Models sized for store volumes', 'Coin and note handling together', 'Service scheduled around trading hours'],
    faq: [
      ['Which machine suits a single supermarket?', 'Usually a compact counter with counterfeit detection for notes and a coin sorter for change. Tell us your daily takings and we will size it precisely.'],
      ['Can we standardise across several branches?', 'Yes, and we recommend it. One or two models across a group keeps operator training and spare-parts logistics simple.'],
      ['Do you supply the consumables?', 'Straps, rolls, cleaning kits and common parts are supplied and delivered across the UAE.'],
    ],
  },
  {
    slug: 'corporate',
    name: 'Corporate offices',
    h1: 'Print, scan, shred — <span class="grad">and a cash office that reconciles.</span>',
    lede: 'Corporate offices run two kinds of paper: documents that must be produced securely, and cash that must be counted accurately. We supply both.',
    meta: 'Business printers, MICR cheque printing, scanners, shredders and cash-handling equipment for corporate offices in Dubai and the UAE.',
    short: 'Secure printers, MICR cheques, scanners and shredders — plus a cash office that reconciles.',
    image: 'marble-navy.jpg',
    imageAlt: 'A corporate office surface',
    flowTitle: 'The paperwork a head office actually runs on.',
    flowLede: 'Cheque runs, purchase orders, contracts and confidential waste — each has its own equipment requirement.',
    steps: [
      ['Cheque production', 'MICR cheque printing for finance teams that issue payments in-house, with the magnetic line read correctly by the bank.'],
      ['Document output', 'Multifunction laser printers for the everyday volume of a head office, with consumables that are actually available.'],
      ['Scanning & archiving', 'Document and cheque scanners turn paper into records that can be retrieved, not just stored.'],
      ['Secure disposal', 'Shredders for confidential waste, sized to the volume a department produces rather than a home office.'],
    ],
    kitTitle: 'Documents and cash, from one supplier.',
    kit: [
      ['Printers & MICR printing', 'Business multifunction laser printers and secure MICR cheque printing for finance departments.', './products.html#printers', ['Business laser volume', 'MICR cheque printing', 'Consumables supplied'], 'Printers'],
      ['Cash-office equipment', 'Petty cash, staff advances and collections still need a counter that gives a defensible number.', './products.html#cash-counting', ['Compact counters', 'Counterfeit detection', 'Value counting'], 'Cash counting'],
      ['Scanners, shredders & more', 'Scanners, shredders, cheque scanners, biometric attendance, POS and PABX systems on request.', './products.html#also', ['Document and cheque scanners', 'Office-grade shredders', 'Biometrics and PABX'], 'Also supplied'],
    ],
    specs: [
      ['One supplier, one invoice', 'Printers, consumables and cash equipment from one Dubai supplier, with one support number when something stops working.'],
      ['Consumables that arrive', 'Toner and parts held locally for the models we supply, so a printer does not idle for a week waiting on a cartridge.'],
      ['Installed and configured', 'Delivery, setup and network configuration by our own team, with operator training where the equipment warrants it.'],
    ],
    splitTitle: 'Built for administration, not for show.',
    splitText: 'Most corporate equipment failures are boring: a cartridge nobody stocks, a shredder used past its duty cycle, a cheque printer that was never configured for MICR. We specify for the second year of ownership, not the first week.',
    splitBullets: ['Printers, scanners and shredders', 'MICR cheque printing for finance', 'Cash counters for petty cash and collections'],
    faq: [
      ['Can you print cheques in-house?', 'Yes. MICR cheque printing is supplied for finance teams that issue payments directly, including the secure printing workflow and consumables.'],
      ['Do you support printers after installation?', 'Yes — installation, network configuration, consumables and breakdown support come from the same team that supplied the machine.'],
      ['Can you supply a single office or a group?', 'Both. Head-office fit-outs and multi-site rollouts are handled with scheduled installation and a single point of contact.'],
    ],
  },
  {
    slug: 'education',
    name: 'Education',
    h1: 'Fee counters, exam offices and <span class="grad">campus print rooms.</span>',
    lede: 'Schools and universities collect fees in cash, print on a term-cycle timetable, and answer to parents and auditors at the same time.',
    meta: 'Cash counters, coin equipment, printers and shredders for schools, colleges and universities in Dubai and the UAE.',
    short: 'Fee-office counting, canteen coin and term-cycle printing sized for peak weeks rather than quiet ones.',
    image: 'marble-navy.jpg',
    imageAlt: 'A study-like surface representing an education setting',
    flowTitle: 'The term-cycle cash problem.',
    flowLede: 'Fee season concentrates a year of cash handling into a few weeks, then the equipment sits idle for months.',
    steps: [
      ['Fee collection', 'Parents pay in cash and by card, often in a narrow window before term starts, with receipts issued at the counter.'],
      ['Counting & verification', 'Counters establish totals and detect counterfeits before the money leaves the campus for the bank.'],
      ['Reconciliation', 'Counts are reconciled against receipts, per class or per department where schools track it that way.'],
      ['Document output', 'Reports, certificates and exam papers are printed in bulk at predictable points in the year.'],
    ],
    kitTitle: 'Specified for peak weeks, not average ones.',
    kit: [
      ['Fee-office counters', 'Compact counters with counterfeit detection, sized for a bursar office rather than a bank vault.', './products.html#cash-counting', ['Counting and detection', 'Value counting', 'Simple operation for rotating staff'], 'Cash counting'],
      ['Coin counters', 'Canteen and event cash in coins, counted and rolled without a queue.', './products.html#coin-counting', ['Fast counting', 'Sorting and rolling', 'Batch stops'], 'Coin counting'],
      ['Printers & shredders', 'Term-cycle printing on business laser equipment, plus shredding for confidential records.', './products.html#printers', ['Business laser printers', 'Document shredders', 'Consumables supplied'], 'Printers'],
    ],
    specs: [
      ['Seasonal sizing', 'We size equipment for fee season and exam weeks, then advise on storage and calibration checks for the quiet months.'],
      ['Trained bursar teams', 'Training for the staff who actually use the machine, including a short handover note they can pass on when people change roles.'],
      ['Budget-friendly options', 'Not every campus needs a bank-grade sorter. Where a compact counter is the honest answer, that is what we recommend.'],
    ],
    splitTitle: 'Equipment that survives staff turnover.',
    splitText: 'In a school, the person who knew how to use the counter often leaves. We specify machines with simple operator workflows and leave written handover guidance so the next person is not starting from zero.',
    splitBullets: ['Simple operator workflows', 'Written handover guidance', 'Service visits scheduled around term dates'],
    faq: [
      ['Do we need a bank-grade machine?', 'Usually not. Schools typically need reliable counting and counterfeit detection rather than multi-pocket fitness sorting. We will tell you honestly which side of the line your volume falls on.'],
      ['Can you supply the whole campus?', 'Yes — fee office, print room and administration equipment from one supplier, installed and supported together.'],
      ['What about maintenance during holidays?', 'Preventive visits can be scheduled in the holidays so equipment is clean and calibrated before term starts.'],
    ],
  },
  {
    slug: 'real-estate',
    name: 'Real estate & property',
    h1: 'Rental cheques, deposits and <span class="grad">handover documents.</span>',
    lede: 'Property managers handle post-dated cheques, cash deposits and a constant flow of tenancy documents — much of it still on paper, all of it accountable.',
    meta: 'Cheque printing, scanners, shredders and cash counters for real estate and property management companies in Dubai and the UAE.',
    short: 'Post-dated cheques, cash deposits and tenancy documents handled in one small office.',
    image: 'marble-navy.jpg',
    imageAlt: 'An elegant desk surface representing property management',
    flowTitle: 'Where property cash and paper pile up.',
    flowLede: 'A tenancy file contains a cheque, an identity document, a contract and a receipt. Each one needs a different machine.',
    steps: [
      ['Rent collection', 'Post-dated cheques and cash deposits arrive at the office, and each payment needs a clear record against a unit and a tenant.'],
      ['Cheque handling', 'Cheques are printed or processed in-house where volume justifies it, with the magnetic line read correctly at the bank.'],
      ['Document capture', 'Contracts, Emirates IDs and handover sheets are scanned into the property file rather than filed in a cabinet.'],
      ['Secure disposal', 'Superseded documents and confidential waste are shredded, not binned.'],
    ],
    kitTitle: 'Cheque, cash and document equipment.',
    kit: [
      ['MICR cheque printing', 'For agencies issuing or reissuing payments in volume, printed on equipment the bank can read.', './products.html#printers', ['MICR cheque printing', 'Secure cheque stock', 'Consumables supplied'], 'Printers'],
      ['Cash counters', 'Deposits and cash payments counted and verified before they are receipted.', './products.html#cash-counting', ['Counterfeit detection', 'Value counting', 'Compact footprint'], 'Cash counting'],
      ['Scanners & shredders', 'Document and cheque scanners for the property file, and shredders for confidential waste.', './products.html#also', ['Document scanning', 'Office-grade shredding', 'Cheque scanning'], 'Also supplied'],
    ],
    specs: [
      ['Small-office friendly', 'Property managers rarely have a cash room. We specify compact equipment that fits a normal office and can be locked away at night.'],
      ['Consumables continuity', 'Cheque stock, toner, straps and shredder consumables supplied as a standing arrangement so a tenancy handover never waits on a delivery.'],
      ['Support that answers', 'One number for equipment support, with breakdown attendance within 24 hours.'],
    ],
    splitTitle: 'Paper still matters in property.',
    splitText: 'Digital portals did not remove cheques and signed contracts from Dubai property. They added a scanning step. We supply the equipment for both halves of that workflow.',
    splitBullets: ['Cheque printing and scanning', 'Cash counting for deposits', 'Shredding for confidential files'],
    faq: [
      ['Can we print our own cheques?', 'Yes, with MICR cheque printing equipment and secure cheque stock. Volumes and bank requirements determine which model fits.'],
      ['Do you supply scanners for tenancy documents?', 'Yes — document scanners for contracts and identity documents, and cheque scanners where payment volume justifies one.'],
      ['Is the equipment suitable for a small office?', 'Yes. Most property offices need compact, lockable units rather than bank-floor equipment, and we specify accordingly.'],
    ],
  },
  {
    slug: 'construction',
    name: 'Construction & contracting',
    h1: 'Site offices, payroll runs and <span class="grad">petty cash that adds up.</span>',
    lede: 'Contracting businesses move cash through site offices, labour payments and supplier settlements — often far from head office and often in a hurry.',
    meta: 'Money counters, counterfeit detection, printers and shredders for construction and contracting companies in Dubai and the UAE.',
    short: 'Site petty cash, wage runs and supplier settlements counted where the work actually happens.',
    image: 'marble-navy.jpg',
    imageAlt: 'A robust work surface representing a site office',
    flowTitle: 'Cash on a construction site.',
    flowLede: 'Site cash is small in volume and high in risk: wages, allowances, petty cash and supplier payments, counted by people who are not cashiers.',
    steps: [
      ['Site petty cash', 'Allowances and petty cash are counted at the site office, often by a site administrator rather than a finance officer.'],
      ['Wage runs', 'Where labour payments are made in cash, notes are counted and verified before they leave the office.'],
      ['Supplier settlements', 'Small supplier payments in cash or cheque need a receipt and a count that both sides agree on.'],
      ['Head-office reconciliation', 'Site totals are reconciled against head-office records, so discrepancies surface within days rather than at year end.'],
    ],
    kitTitle: 'Rugged enough for a site office.',
    kit: [
      ['Portable counters', 'Compact counters with counterfeit detection that can move between site offices and head office.', './products.html#cash-counting', ['Counterfeit detection', 'Compact and portable', 'Simple operation'], 'Cash counting'],
      ['Coin handling', 'Allowance change and canteen cash counted quickly where coin volume builds up.', './products.html#coin-counting', ['Fast counting', 'Sorting options', 'Low maintenance'], 'Coin counting'],
      ['Printers & shredders', 'Site-office printing for delivery notes and payroll paperwork, plus shredding for confidential records.', './products.html#printers', ['Business laser printing', 'Document shredding', 'Consumables supplied'], 'Printers'],
    ],
    specs: [
      ['Built for dusty environments', 'Site offices are hard on equipment. We recommend models that tolerate dust and specify a cleaning routine that keeps sensors accurate.'],
      ['Simple for non-finance staff', 'A site administrator should not need a manual. We train the operator and leave a one-page guide.'],
      ['Support across the emirates', 'Breakdown attendance within 24 hours at site offices in Dubai, Abu Dhabi, Sharjah and the Northern Emirates.'],
    ],
    splitTitle: 'Control where the cash actually is.',
    splitText: 'Head office cannot reconcile what a site office never recorded. A counter at each site, with a standard count sheet, closes that gap without building a finance department on site.',
    splitBullets: ['Portable counters for site-to-site use', 'Standard count sheets for head office', 'Service coverage across the emirates'],
    faq: [
      ['Can a counter be moved between sites?', 'Yes. Compact models are designed to be carried and stored, and we can advise on protective cases for site use.'],
      ['Is counterfeit detection necessary on site?', 'It is advisable wherever cash changes hands away from head office, which is precisely where notes get less scrutiny.'],
      ['Do you supply payroll printing equipment?', 'Yes — business laser printers and consumables for site offices that print payroll and delivery documentation.'],
    ],
  },
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function head({ title, desc, url, jsonld }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#050b1a">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:image" content="${SITE}/assets/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="Bin Suhail Office Equipment Trading LLC">
<meta property="og:locale" content="en_AE">
<meta name="geo.region" content="AE-DU">
<meta name="geo.placename" content="Dubai">
<link rel="alternate" hreflang="en-ae" href="${url}">
<link rel="alternate" hreflang="x-default" href="${url}">
<link rel="icon" href="./assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://api.fontshare.com" crossorigin>
<link href="https://api.fontshare.com/v2/css?f[]=clash-display@500,600&f[]=satoshi@400,500,700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="./style.css">
<link rel="stylesheet" href="./assets/modern.css">
${catalogScript}
<script src="./effects.js" defer></script>
<script src="./app.js" defer></script>
${[].concat(jsonld).map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}
<script src="./assets/modern.js" defer></script>
</head>
`;
}

const bodyOpen = (page) => bodyTop
  .replace(/<body data-page="[^"]*"/, `<body data-page="${page}"`)
  .replace(/<nav class="nav"[\s\S]*?<\/nav>/, (nav) => nav.replace('<a href="./industries.html">', '<a href="./industries.html" aria-current=page>'));

function sectorPage(s, i) {
  const url = `${SITE}/${s.slug}.html`;
  const nm = s.name.replace(/&/g, '&amp;');
  const jsonld = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `${s.name} — cash handling and office equipment`,
    serviceType: s.name,
    provider: {
      '@type': 'LocalBusiness',
      name: 'Bin Suhail Office Equipment Trading LLC',
      telephone: '+971 4 2727 105',
      email: 'info@binsuhail.ae',
      url: SITE,
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Blue Titan Elite Business Building, Office A-63, 1st Floor, Next to Al Sindagha City Centre',
        addressLocality: 'Dubai',
        addressCountry: 'AE',
      },
    },
    areaServed: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain'],
    url,
    description: s.meta,
  };
  const crumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Industries', item: `${SITE}/industries.html` },
      { '@type': 'ListItem', position: 3, name: s.name, item: url },
    ],
  };
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: s.faq.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };

  const steps = s.steps.map(([h, p], n) => `      <li data-reveal data-delay="${n * 70}"><span class="steps__n">0${n + 1}</span><h3>${h}</h3><p>${p}</p></li>`).join('\n');
  const kit = s.kit.map(([h, p, href, bullets, eyebrow], n) => `      <article class="port__card glass spotlight" data-reveal data-delay="${n * 80}">
        <span class="port__n">0${n + 1}</span>
        <h3>${h}</h3>
        <p>${p}</p>
        <ul class="port__list">${bullets.map((b) => `<li>${b}</li>`).join('')}</ul>
        <a class="link" href="${href}">${eyebrow} <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
      </article>`).join('\n');
  const specs = s.specs.map(([h, p], n) => `      <div class="mv spotlight" data-reveal data-delay="${n * 80}"><p class="eyebrow">0${n + 1}</p><h2>${h}</h2><p>${p}</p></div>`).join('\n');
  const faqs = s.faq.map(([q, a]) => `<details class="faq"><summary>${q}<span class="faq__plus" aria-hidden="true"></span></summary><p>${a}</p></details>`).join('');
  const bullets = s.splitBullets.map((b) => `<li>${b}</li>`).join('');

  return `${head({ title: `${nm} | Bin Suhail Office Equipment Trading LLC, Dubai`, desc: esc(s.meta), url, jsonld: [jsonld, faqLd, crumbLd] })}
${bodyOpen('industries')}
<main id="main">
<section class="phero">
  <canvas class="phero__shader" data-shader aria-hidden="true"></canvas>
  <div class="phero__stone" aria-hidden="true"></div>
  <div class="wrap phero__in">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="./index.html">Home</a><span>/</span><a href="./industries.html">Industries</a><span>/</span><span>${nm}</span></nav>
    <p class="eyebrow" data-reveal>Industry · ${nm}</p>
    <h1 class="phero__title" data-split>${s.h1}</h1>
    <p class="phero__lede" data-reveal data-delay="150">${s.lede}</p>
    <div class="hero__actions" data-reveal data-delay="250">
      <a class="btn btn--maroon btn--lg" href="./contact.html?type=quote&industry=${encodeURIComponent(s.name)}" data-magnetic>Request a quote <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
      <a class="btn btn--glass btn--lg" href="tel:+97142727105">Call +971 4 2727 105</a>
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sec__head">
      <div><p class="eyebrow">The workflow</p><h2 class="sec__title" data-split>${s.flowTitle}</h2></div>
      <p class="sec__lede" data-reveal>${s.flowLede}</p>
    </div>
    <ol class="steps">
${steps}
    </ol>
  </div>
</section>

<section class="sec sec--panel">
  <div class="wrap">
    <div class="sec__head">
      <div><p class="eyebrow">Recommended equipment</p><h2 class="sec__title" data-split>${s.kitTitle}</h2></div>
      <p class="sec__lede" data-reveal>Every model below is supplied, installed and serviced by our own Dubai team. Ask us for a shortlist based on your volumes.</p>
    </div>
    <div class="port">
${kit}
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap mvs">
${specs}
  </div>
</section>

<section class="sec sec--stone">
  <div class="wrap split">
    <div class="split__media" data-reveal data-tilt><img src="./assets/${s.image}" alt="${esc(s.imageAlt)}" loading="lazy" width="1600" height="900" decoding="async"></div>
    <div class="split__copy">
      <p class="eyebrow">Why Bin Suhail</p>
      <h2 class="sec__title" data-split>${s.splitTitle}</h2>
      <p data-reveal>${s.splitText}</p>
      <ul class="ticks">${bullets}</ul>
      <p><a class="btn btn--glass" href="./about.html">Company profile <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></p>
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap faqwrap">
    <div><p class="eyebrow">Questions</p><h2 class="sec__title" data-split>${nm} — asked and answered.</h2>
      <p class="sec__lede">Something missing? Call <a class="link" href="tel:+97142727105">+971 4 2727 105</a>, message us on WhatsApp, or <button class="link" type="button" data-chat-open>ask our AI assistant</button>.</p></div>
    <div class="faqs" data-reveal>${faqs}</div>
  </div>
</section>

<section class="sec sec--panel">
  <div class="wrap">
    <div class="ftr__cta glass">
      <div><p class="eyebrow">Next step</p><h2 class="ftr__title">Tell us your volume. <span class="grad">We will tell you the machine.</span></h2></div>
      <div class="ftr__cta-actions">
        <a class="btn btn--maroon btn--lg" href="./contact.html?type=quote&industry=${encodeURIComponent(s.name)}" data-magnetic>Request a quote <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
        <a class="btn btn--glass btn--lg" href="https://wa.me/971555791175" target="_blank" rel="noopener">WhatsApp our team</a>
      </div>
    </div>
  </div>
</section>
</main>
${footerTail}`;
}

/* ---------- hub page ---------- */

const hubCards = sectors.map((s, n) => `      <a class="ind spotlight" href="./${s.slug}.html" data-reveal data-delay="${(n % 3) * 70}">
        <span class="ind__ic"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V9l8-5 8 5v11M9 20v-6h6v6"/></svg></span>
        <h3>${esc(s.name)}</h3>
        <p>${s.short}</p>
      </a>`).join('\n');

const hubLd = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'Industry solutions — Bin Suhail Office Equipment Trading LLC',
  url: `${SITE}/industries.html`,
  about: sectors.map((s) => ({ '@type': 'Thing', name: s.name, url: `${SITE}/${s.slug}.html` })),
};

const hubCrumbLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
    { '@type': 'ListItem', position: 2, name: 'Industries', item: `${SITE}/industries.html` },
  ],
};

const hub = `${head({
  title: 'Industry solutions | Bin Suhail Office Equipment Trading LLC, Dubai',
  desc: 'Cash-handling and document equipment specified for banks, exchange houses, cash centres, hotels, retail, corporate offices, education, real estate and construction in the UAE.',
  url: `${SITE}/industries.html`,
  jsonld: [hubLd, hubCrumbLd],
})}
${bodyOpen('industries')}
<main id="main">
<section class="phero">
  <canvas class="phero__shader" data-shader aria-hidden="true"></canvas>
  <div class="phero__stone" aria-hidden="true"></div>
  <div class="wrap phero__in">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="./index.html">Home</a><span>/</span><span>Industries</span></nav>
    <p class="eyebrow" data-reveal>Industries</p>
    <h1 class="phero__title" data-split>Nine sectors. <span class="grad">One standard of cash handling.</span></h1>
    <p class="phero__lede" data-reveal data-delay="150">A bank teller, a hotel front desk and a supermarket cash office handle the same notes under very different pressure. Each page below sets out the workflow, the equipment that suits it and the questions worth asking before you buy.</p>
    <div class="hero__actions" data-reveal data-delay="250">
      <a class="btn btn--maroon btn--lg" href="./contact.html?type=quote" data-magnetic>Request a quote <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
      <button class="btn btn--glass btn--lg" type="button" data-chat-open>Ask which fits</button>
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sec__head">
      <div><p class="eyebrow">Choose your sector</p><h2 class="sec__title" data-split>Built for how your team actually works.</h2></div>
      <p class="sec__lede" data-reveal>Each sector page covers the daily workflow, the machines we specify for it, and the service commitments behind them.</p>
    </div>
    <div class="inds">
${hubCards}
    </div>
  </div>
</section>

<section class="sec sec--stone">
  <div class="wrap split">
    <div class="split__media" data-reveal data-tilt><img src="./assets/treasury-room.jpg" alt="Cash-handling equipment on a treasury counter" loading="lazy" width="1600" height="900" decoding="async"></div>
    <div class="split__copy">
      <p class="eyebrow">Not on the list?</p>
      <h2 class="sec__title" data-split>Tell us the workflow and we will specify the machine.</h2>
      <p data-reveal>Nine sectors cover most of our work, but the catalogue is wider than the pages: shredders, scanners, cheque scanners, biometrics, point of sale and PABX systems are supplied on request. If your cash desk does something none of these pages describe, that is a conversation rather than a problem.</p>
      <ul class="ticks"><li>Specification based on your volumes, not a brochure</li><li>Installation and operator training by our own team</li><li>Breakdown attendance within 24 hours</li></ul>
      <p><a class="btn btn--maroon" href="./contact.html?type=quote" data-magnetic>Describe your requirement</a></p>
    </div>
  </div>
</section>

<section class="sec sec--panel">
  <div class="wrap">
    <div class="ftr__cta glass">
      <div><p class="eyebrow">Next step</p><h2 class="ftr__title">One partner for cash, documents <span class="grad">and everything after the sale.</span></h2></div>
      <div class="ftr__cta-actions">
        <a class="btn btn--maroon btn--lg" href="./contact.html" data-magnetic>Request a quote <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
        <a class="btn btn--glass btn--lg" href="./services.html">Services &amp; AMC</a>
      </div>
    </div>
  </div>
</section>
</main>
${footerTail}`;

let written = 0;
for (const [i, s] of sectors.entries()) {
  writeFileSync(`${ROOT}/${s.slug}.html`, sectorPage(s, i));
  written++;
}
writeFileSync(`${ROOT}/industries.html`, hub);
written++;
console.log('wrote', written, 'pages');
console.log(sectors.map((s) => s.slug).join(', '));
