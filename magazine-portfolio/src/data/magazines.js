const BASE = '/images/Magazine%20Issues'

function pages(issue, count, coverName = '1%20Cover%20Page') {
  const arr = [`${BASE}/${issue}/${coverName}.png`]
  for (let i = 2; i <= count; i++) arr.push(`${BASE}/${issue}/${i}.png`)
  return arr
}

// Issues kept in src/assets: Vite bundles every page and gives back its URL.
// Pages are sorted by the number in the file name (1.png, 2.png … 36.png).
function assetPages(files) {
  const num = path => parseInt(path.split('/').pop(), 10)
  return Object.keys(files).sort((a, b) => num(a) - num(b)).map(k => files[k])
}

const DEC_2026 = assetPages(import.meta.glob(
  '../assets/Magazine Issues/DECEMBER 2026 ISSUE/*.png',
  { eager: true, query: '?url', import: 'default' },
))

const magazines = [
  {
    id: 6,
    title: 'December 2026',
    issue: 'Issue 06',
    date: 'December 2026',
    cover_image: DEC_2026[0],
    pages: DEC_2026,
  },
  {
    id: 5,
    title: 'November 2026',
    issue: 'Issue 05',
    date: 'November 2026',
    cover_image: `${BASE}/NOVEMBER%202026%20ISSUE/1.png`,
    pages: pages('NOVEMBER%202026%20ISSUE', 36, '1'),
  },
  {
    id: 4,
    title: 'January 2026',
    issue: 'Issue 04',
    date: 'January 2026',
    cover_image: `${BASE}/JANUARY%202026%20ISSUE/1%20Cover%20Page.png`,
    pages: pages('JANUARY%202026%20ISSUE', 30),
  },
  {
    id: 3,
    title: 'September 2025',
    issue: 'Issue 03',
    date: 'September 2025',
    cover_image: `${BASE}/SEPTEMBER%202025%20ISSUE/1%20Cover%20Page.png`,
    pages: pages('SEPTEMBER%202025%20ISSUE', 28),
  },
  {
    id: 2,
    title: 'May 2025',
    issue: 'Issue 02',
    date: 'May 2025',
    cover_image: `${BASE}/MAY%202025%20ISSUE/1%20Cover%20Page.png`,
    pages: pages('MAY%202025%20ISSUE', 28),
  },
  {
    id: 1,
    title: 'December 2024',
    issue: 'Issue 01',
    date: 'December 2024',
    cover_image: `${BASE}/DECEMBER%202024%20ISSUE/1%20Cover%20Page.png`,
    pages: pages('DECEMBER%202024%20ISSUE', 32),
  },
]

export default magazines