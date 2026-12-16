import { createHash } from 'node:crypto';

/** Pages whose substance is identifiable people or private addresses. */
const PERSONAL = [
  /^\/city-government\/elections\/.*(candidates|results)/,
  /^\/city-government\/committees-boards-and-bias\/.+/,
  /about-the-fire-chiefs|trail-mix|culture-projects|\/murals\/|surplus-land|tax-sales/,
  /heritage-register|naming-and-renaming|relic-card|chief-wesley|ed-melanson|chief-for-a-day|local-senior|msdo-awards|sparkle-awards/,
  /cemeteries\/.*histor|trillium-awards|o-canada|national-anthem/,
];
export const isPersonalPage = (path: string) => PERSONAL.some((re) => re.test(path));

const pick = <T>(pool: readonly T[], key: string): T =>
  pool[createHash('md5').update(key.toLowerCase()).digest().readUInt32BE(0) % pool.length]!;

const GIVEN = ['Avery', 'Devon', 'Imani', 'Joss', 'Kiran', 'Lena', 'Marek', 'Noor', 'Odette', 'Priya', 'Quinn', 'Rowan', 'Soren', 'Tamsin', 'Yusuf', 'Wren'];
const FAMILY = ['Abernathy', 'Bellweather', 'Castellane', 'Dunmore', 'Eastwick', 'Farrowe', 'Greenhalgh', 'Hollis', 'Ingersoll', 'Kestrel', 'Lindgren', 'Marchetti', 'Okonjo', 'Pemberly', 'Rosedale', 'Thackeray'];
const STREETS = ['Alder', 'Basin', 'Cedar Ridge', 'Copperfield', 'Dunmore', 'Eastgate', 'Foundry', 'Harbour', 'Juniper', 'Larkspur', 'Lockkeeper', 'Maple', 'Mill', 'Millrace', 'Northgate', 'Orchard', 'Pumphouse', 'Quarry', 'Ridgeway', 'Rosedale', 'Sawmill', 'Spillway', 'Tannery', 'Weir', 'Willow'];
const MAYOR = 'Avery Lindgren';

const FIRST_NAMES =
  'Aaron|Adam|Alan|Alex|Alexander|Allan|Amanda|Amy|Andrea|Andrew|Angela|Angelo|Anna|Anthony|Arthur|Ashley|Barbara|Ben|Benjamin|Bill|Bob|Brandon|Brenda|Brian|Carla|Carol|Carolyn|Catherine|Charles|Chris|Christina|Christine|Christopher|Cynthia|Dale|Dan|Daniel|Daniela|Dave|David|Debbie|Deborah|Debra|Dennis|Derek|Diana|Donald|Donna|Doug|Ed|Edward|Elizabeth|Emily|Emma|Eric|Erik|Erin|Frank|Fred|Gary|George|Gord|Gordon|Greg|Gregory|Harold|Heather|Helen|Henry|Holly|Ian|Jack|Jacob|James|Janet|Janice|Jason|Jeff|Jeffrey|Jennifer|Jessica|Jim|Jo|Joe|John|Jonathan|Joseph|Julie|Justin|Karen|Kate|Katherine|Kathleen|Kathy|Ken|Kenneth|Kevin|Kim|Kimberly|Kira|Kristine|Larry|Laura|Laurie|Linda|Lisa|Lori|Margaret|Margo|Maria|Mark|Marianne|Mary|Mat|Matt|Matthew|Melissa|Michael|Michelle|Mike|Mona|Nancy|Nicholas|Nick|Nicole|Oliver|Pamela|Patricia|Patrick|Paul|Peter|Rachel|Ray|Raymond|Rebecca|Richard|Rick|Robert|Ron|Ronald|Ruth|Ryan|Sam|Samantha|Samuel|Sandra|Sarah|Scott|Sean|Serge|Sharon|Shawn|Shelley|Stephanie|Stephen|Steve|Steven|Susan|Tammy|Teresa|Thomas|Tiffany|Tim|Tom|Tony|Tyler|Valerie|Victor|Vince|Walter|Wayne|Wendy|William|Alejandra|Alexandre|Alicia|Andy|Ann|Avi|Ayse|Becky|Beth|Buck|Candace|Carey|Celia|Connie|Darryl|Dean|Dinesh|Fernanda|Godfrey|Juli|Juliette|Joyce|Kaylee|Lachlan|Leah|Lind|Maja|Marty|Mathew|Megan|Rob|Roger|Rusty|Sara|Sherman|Signe|Starla|Sue|Suzanne|Travis|Trevor|Wilma|Yagna|Zach';
/** A second word that makes "<First name> X" a place or a phrase instead of a person. */
const NOT_SURNAME =
  '(?!(?:Street|St|Avenue|Ave|Road|Park|Drive|Hill|House|Hall|Centre|Center|Arena|Field|Ambulance|Catholic|Location|Information|Calculator|Payment|Any|Bar|Duo|Society|Reprint|Statement|Notes|Also|Several|Mission|Schein|Tools|Ukrainian|Residence|Secondary|Elementary|School|Church)\\b)';
const SURNAME = `${NOT_SURNAME}(?:(?:Van|De|Di|Mac|Mc|St\\.)\\s?)?[A-Z][\\p{L}'’-]+`;
const PERSON = new RegExp(`\\b(?:${FIRST_NAMES}) (?:[A-Z]\\.? )?(${SURNAME})`, 'gu');
const ATTRIBUTED = new RegExp(
  `(?<=\\b(?:said|says|stated|adds|added|Councillor|Chief|Mr\\.|Ms\\.|Mrs\\.|Dr\\.) )(?!The |City |Our |We |This |Fire |Building |Admin|Execut|Librar|Financ|Oper|Northgate |Niagara )[A-Z][a-z]+ (${SURNAME})\\b(?! (?:Department|Services|Centre|Office|Division))`,
  'gu',
);
/** Surnames that are also ordinary words are not replaced on their own. */
const COMMON_WORD = /^(Young|Green|Brown|Long|Park|Miller|Baker|House|Wright|Race|Name|City|Lee|Graham|Johnson|Murray|May|Todd|Falls|Su|Strange|Moody)$/;

const person = (name: string) => `${pick(GIVEN, name)} ${pick(FAMILY, name.split(' ').at(-1)!)}`;

function replacePeople(text: string): string {
  const surnames = new Map<string, string>();
  const swap = (match: string, surname: string) => {
    const replacement = person(match);
    if (surname.length > 3 && !COMMON_WORD.test(surname)) {
      surnames.set(surname, replacement.split(' ')[1]!);
    }
    return replacement;
  };
  let out = text
    .replace(/\bMayor (?:Jim )?(?:Diodati|Didoati)\b/g, `Mayor ${MAYOR}`)
    .replace(/\bJim Diodati\b/g, MAYOR)
    .replace(/\b(Minister|Justice|Realtor) (?:Sarkaria|O[’']Connor|Ying)\b/g, (_, role: string) => `${role} ${pick(FAMILY, role)}`)
    .replace(PERSON, swap)
    .replace(ATTRIBUTED, swap);
  for (const [from, to] of surnames) {
    out = out.replace(new RegExp(`(?<![\\p{L}/-])${from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}/-])`, 'gu'), to);
  }
  return out;
}

const STREET_TYPE = 'Street|Avenue|Road|Drive|Lane|Parkway|Boulevard|Crescent|Court|Ave|Blvd|St|Rd|Dr';
const STREET = new RegExp(
  `(\\b\\d{2,5} )?((?:St\\. )?(?:[A-Z][\\w'’]+(?: |-)){1,3})(${STREET_TYPE})\\b(?!['’])`,
  'g',
);
/** Leading words swallowed by the pattern that are not part of a street name. */
const LEADING = /^(?:(?:The|On|At|Along|From|And|Of|To|In|Between|City|Hall|Local|Private|Public|Main|Arterial|Collector|Closed|Centre) )+/;

const PHONE = /(?:\+?1[-. ])?\(?\b\d{3}\)?[-. ]\d{3}[-. ]\d{4}\b/g;
const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
const GENERIC_MAILBOX = /^(info|service|clerk|building|planning|parks|recreation|licensing|bylaw|tax|water|finance|museum|culture|events|fire|hr|jobs|careers|mwrequests|pbd)/i;

const NAMED_PLACES: [RegExp, string][] = [
  [/\b4310 Queen (?:Street|St\.?)/g, '100 Civic Square'],
  [/\bMacBain Community Centre\b/g, 'Eastgate Community Centre'],
  [/\bMacBain\b/g, 'Eastgate'],
  [/\bGale Centre\b/g, 'Millrace Arena'],
  [/\bClifton Hill\b/g, 'Basin Hill'],
  [/\bLundy[’']?s Lane\b/g, 'Foundry Lane'],
  [/\bChippawa\b/g, 'Millrace'],
  [/\bStamford\b/g, 'Cedar Ridge'],
  [/\bWilloughby\b/g, 'Alderbrook'],
  [/\bFiremen[’']?s Park\b/g, 'Fairgrounds Park'],
  [/\bCoronation\b/g, 'Larkspur'],
  [/\bNiagara-on-the-Lake\b/g, 'Northgate-on-the-Lake'],
];

const matchCase = (source: string) =>
  source === source.toUpperCase() ? 'NORTHGATE' : source[0] === 'n' ? 'northgate' : 'Northgate';

function anonymizeProse(text: string): string {
  let out = replacePeople(text.replace(/\u00a0/g, ' '));
  for (const [from, to] of NAMED_PLACES) out = out.replace(from, to);
  return out
    .replace(EMAIL, (m) => {
      const mailbox = m.split('@')[0]!;
      return `${GENERIC_MAILBOX.test(mailbox) ? mailbox.toLowerCase() : 'service'}@northgatefalls.example`;
    })
    .replace(PHONE, (m) => `555-555-01${String(parseInt(createHash('md5').update(m.replace(/\D/g, '').slice(-10)).digest('hex').slice(0, 6), 16) % 100).padStart(2, '0')}`)
    .replace(/\b[A-Z]\d[A-Z] ?\d[A-Z]\d\b/g, 'X0X 0X0')
    .replace(STREET, (match, number: string | undefined, name: string, type: string) => {
      const lead = name.match(LEADING)?.[0] ?? '';
      const street = name.slice(lead.length).trim();
      if (!street || /Civic|Foundry|Street|Road|Avenue/.test(street)) return match;
      const n = number ? `${100 + (parseInt(number, 10) % 900)} ` : '';
      return `${n}${lead}${pick(STREETS, street)} ${type}`;
    })
    .replace(/(?:https?:\/\/)?(?:[\w-]+\.)*[\w-]*niagara[\w-]*(?:\.[\w-]+)+(?:\/[\w./?=&%-]*)?/gi, 'northgatefalls.example')
    .replace(/\bCNF\b/g, 'CNGF')
    .replace(/niagara/gi, matchCase);
}

/** Rewrites prose but leaves Markdown link targets untouched. */
export function anonymizeText(markdown: string): string {
  const targets: string[] = [];
  const masked = markdown.replace(/\]\(([^)\s]*)\)/g, (_, href: string) => `](\u0001${targets.push(href) - 1}\u0001)`);
  return anonymizeProse(masked).replace(/\u0001(\d+)\u0001/g, (_, i: string) => targets[Number(i)]!);
}

export const anonymizePath = (path: string) =>
  path.replace(/niagara/g, 'northgate').replace(/clifton-hill/g, 'basin-hill').replace(/chippawa/g, 'millrace')
    .replace(/macbain/g, 'eastgate').replace(/firemen-?s-park/g, 'fairgrounds-park').replace(/willoughby/g, 'alderbrook');
